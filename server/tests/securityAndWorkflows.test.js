const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'test_audit_secret_key_for_unit_tests_only';

const { getJwtSecret, signAuthToken, verifyAuthToken } = require('../utils/jwt');
const {
  securityHeaders,
  createRateLimiter,
  escapeRegex,
  isValidObjectId,
} = require('../middleware/security');
const { protect } = require('../middleware/auth');
const { socketAuth, authorizeRoomAccess } = require('../middleware/socketAuth');
const { register, login } = require('../controllers/authController');
const {
  approveJoinRequest,
  rejectJoinRequest,
  leaveProject,
} = require('../controllers/projectController');
const { githubLogin, githubCallback, getFiles, updateFile } = require('../controllers/githubController');
const { calculateMatchScore, calculateProjectScore } = require('../services/matchService');
const Project = require('../models/Project');
const User = require('../models/User');

function createMockRes() {
  const res = {
    statusCode: 200,
    headers: {},
    body: null,
    redirectUrl: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    },
    send(data) {
      this.body = data;
      return this;
    },
    redirect(url) {
      this.redirectUrl = url;
      return this;
    },
    setHeader(k, v) {
      this.headers[k.toLowerCase()] = v;
    },
    removeHeader(k) {
      delete this.headers[k.toLowerCase()];
    },
  };
  return res;
}

test('JWT utils enforce secret presence and verify valid/tampered tokens', () => {
  const prev = process.env.JWT_SECRET;
  delete process.env.JWT_SECRET;
  assert.throws(() => getJwtSecret(), /JWT_SECRET/);

  process.env.JWT_SECRET = prev;
  const uid = new mongoose.Types.ObjectId().toString();
  const token = signAuthToken(uid);
  const decoded = verifyAuthToken(token);
  assert.equal(decoded.id, uid);
  assert.throws(() => verifyAuthToken(`${token}tamper`));
});

test('Security helpers: escapeRegex, isValidObjectId, securityHeaders, rateLimiter', () => {
  assert.equal(escapeRegex('a+b(c)*?[d]'), 'a\\+b\\(c\\)\\*\\?\\[d\\]');
  assert.equal(isValidObjectId('not-an-id'), false);
  assert.equal(isValidObjectId(new mongoose.Types.ObjectId().toString()), true);

  const req = { ip: '127.0.0.1' };
  const res = createMockRes();
  let nextCalled = false;
  securityHeaders(req, res, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
  assert.equal(res.headers['x-content-type-options'], 'nosniff');
  assert.equal(res.headers['x-frame-options'], 'DENY');

  const limiter = createRateLimiter({ windowMs: 60000, max: 2 });
  let hits = 0;
  limiter(req, createMockRes(), () => hits++);
  limiter(req, createMockRes(), () => hits++);
  const blockedRes = createMockRes();
  limiter(req, blockedRes, () => hits++);
  assert.equal(hits, 2);
  assert.equal(blockedRes.statusCode, 429);
});

test('Auth controller rejects NoSQL operator objects and invalid inputs', async () => {
  const reqNoSql = { body: { email: { $ne: null }, password: 'password123' } };
  const resNoSql = createMockRes();
  await login(reqNoSql, resNoSql);
  assert.equal(resNoSql.statusCode, 400);

  const reqBadEmail = { body: { name: 'Alice', email: 'not-an-email', password: 'password123' } };
  const resBadEmail = createMockRes();
  await register(reqBadEmail, resBadEmail);
  assert.equal(resBadEmail.statusCode, 400);

  const reqShortPw = { body: { name: 'Alice', email: 'alice@example.com', password: '123' } };
  const resShortPw = createMockRes();
  await register(reqShortPw, resShortPw);
  assert.equal(resShortPw.statusCode, 400);
});

test('Protect middleware rejects missing or invalid Bearer tokens', async () => {
  const resNoToken = createMockRes();
  await protect({ headers: {} }, resNoToken, () => {});
  assert.equal(resNoToken.statusCode, 401);

  const resBadToken = createMockRes();
  await protect({ headers: { authorization: 'Bearer invalid.jwt.token' } }, resBadToken, () => {});
  assert.equal(resBadToken.statusCode, 401);
});

test('Project authorization prevents non-creators from approving/rejecting and blocks invalid ObjectIds', async () => {
  const creatorId = new mongoose.Types.ObjectId();
  const attackerId = new mongoose.Types.ObjectId();
  const applicantId = new mongoose.Types.ObjectId();
  const projectId = new mongoose.Types.ObjectId();

  // Invalid ObjectId returns 400
  const badIdRes = createMockRes();
  await approveJoinRequest(
    { params: { id: 'bad-id', userId: applicantId.toString() }, user: { _id: attackerId } },
    badIdRes
  );
  assert.equal(badIdRes.statusCode, 400);

  // Stub Project.findById
  const origFindById = Project.findById;
  Project.findById = async () => ({
    _id: projectId,
    createdBy: creatorId,
    teamMembers: [creatorId],
    pendingRequests: [{ user: applicantId }],
    maxTeamSize: 5,
  });

  try {
    const resApprove = createMockRes();
    await approveJoinRequest(
      { params: { id: projectId.toString(), userId: applicantId.toString() }, user: { _id: attackerId } },
      resApprove
    );
    assert.equal(resApprove.statusCode, 403);

    const resReject = createMockRes();
    await rejectJoinRequest(
      { params: { id: projectId.toString(), userId: applicantId.toString() }, user: { _id: attackerId } },
      resReject
    );
    assert.equal(resReject.statusCode, 403);

    const resLeaveCreator = createMockRes();
    await leaveProject(
      { params: { id: projectId.toString() }, user: { _id: creatorId } },
      resLeaveCreator
    );
    assert.equal(resLeaveCreator.statusCode, 400);
  } finally {
    Project.findById = origFindById;
  }
});

test('GitHub OAuth & repo routes prevent IDOR state forging and unauthorized repo access', async () => {
  // Unauthenticated githubLogin rejected
  const resNoAuth = createMockRes();
  githubLogin({ query: {} }, resNoAuth);
  assert.equal(resNoAuth.statusCode, 401);

  // Valid token produces signed JWT state
  const uid = new mongoose.Types.ObjectId().toString();
  const validToken = signAuthToken(uid);
  const resRedirect = createMockRes();
  githubLogin({ query: { token: validToken } }, resRedirect);
  assert.ok(resRedirect.redirectUrl.includes('state='));
  const stateParam = decodeURIComponent(resRedirect.redirectUrl.split('state=')[1]);
  const decodedState = jwt.verify(stateParam, getJwtSecret());
  assert.equal(decodedState.userId, uid);
  assert.equal(decodedState.purpose, 'github_oauth');

  // Forged raw userId state rejected in githubCallback
  const resForgedState = createMockRes();
  await githubCallback({ query: { code: 'abc', state: uid } }, resForgedState);
  assert.equal(resForgedState.statusCode, 500);

  // Non-member blocked from reading/updating project repo files (403)
  const creatorId = new mongoose.Types.ObjectId();
  const outsiderId = new mongoose.Types.ObjectId();
  const projectId = new mongoose.Types.ObjectId();
  const origFindById = Project.findById;
  Project.findById = async () => ({
    _id: projectId,
    createdBy: creatorId,
    teamMembers: [creatorId],
    githubRepoName: 'secret-repo',
    githubRepoOwner: 'owner',
  });

  try {
    const resFiles = createMockRes();
    await getFiles({ params: { projectId: projectId.toString() }, query: {}, user: { _id: outsiderId } }, resFiles);
    assert.equal(resFiles.statusCode, 403);

    const resUpdate = createMockRes();
    await updateFile(
      { body: { projectId: projectId.toString(), path: 'index.js', content: 'hack' }, user: { _id: outsiderId } },
      resUpdate
    );
    assert.equal(resUpdate.statusCode, 403);
  } finally {
    Project.findById = origFindById;
  }
});

test('Socket.IO auth & room authorization enforce JWT and membership boundaries', async () => {
  // Missing token rejected
  await new Promise((resolve) => {
    socketAuth({ handshake: { headers: {}, auth: {} } }, (err) => {
      assert.ok(err instanceof Error);
      resolve();
    });
  });

  // Private room authorization
  const u1 = new mongoose.Types.ObjectId().toString();
  const u2 = new mongoose.Types.ObjectId().toString();
  const u3 = new mongoose.Types.ObjectId().toString();
  const privateRoom = [u1, u2].sort().join('_');

  assert.equal(await authorizeRoomAccess(u1, privateRoom), true);
  assert.equal(await authorizeRoomAccess(u2, privateRoom), true);
  assert.equal(await authorizeRoomAccess(u3, privateRoom), false);

  // Project room authorization
  const projId = new mongoose.Types.ObjectId().toString();
  const origFindById = Project.findById;
  Project.findById = () => ({
    select: async () => ({
      createdBy: u1,
      teamMembers: [u1, u2],
    }),
  });

  try {
    assert.equal(await authorizeRoomAccess(u1, projId), true);
    assert.equal(await authorizeRoomAccess(u2, projId), true);
    assert.equal(await authorizeRoomAccess(u3, projId), false);
  } finally {
    Project.findById = origFindById;
  }
});

test('MatchService calculates deterministic user and project compatibility scores', () => {
  const userA = { skills: ['React', 'TypeScript'], interests: ['AI'], role: 'Frontend' };
  const userB = { skills: ['React', 'Rust'], interests: ['AI'], role: 'Backend' };
  const userMatch = calculateMatchScore(userA, userB);
  assert.ok(userMatch.score > 0 && userMatch.score <= 100);
  assert.deepEqual(userMatch.sharedSkills, ['React']);
  assert.deepEqual(userMatch.sharedInterests, ['AI']);

  const project = { requiredSkills: ['React', 'Node.js'], interests: ['AI'] };
  const projMatch = calculateProjectScore(userA, project);
  assert.ok(projMatch.score > 0 && projMatch.score <= 100);
  assert.deepEqual(projMatch.matchedSkills, ['React']);
});

