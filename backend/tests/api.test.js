process.env.JWT_SECRET = 'test-secret';

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../server');
const User = require('../models/User');
const Task = require('../models/Task');

jest.setTimeout(30000);

let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await User.init();
  await Task.init();
});

afterEach(async () => {
  await User.deleteMany({});
  await Task.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

const PASSWORD = 'secret123';

const registerAndLogin = async (email) => {
  const reg = await request(app)
    .post('/api/auth/register')
    .send({ name: email.split('@')[0], email, password: PASSWORD });
  const login = await request(app)
    .post('/api/auth/login')
    .send({ email, password: PASSWORD });
  return { id: reg.body.user.id, token: login.body.token };
};

const auth = (user) => ({ Authorization: `Bearer ${user.token}` });

const createTask = (user, body) =>
  request(app)
    .post('/api/tasks')
    .set(auth(user))
    .send({ title: 'Task', ...body });

describe('auth', () => {
  test('register creates a user and returns 201', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Ann', email: 'ann@example.com', password: PASSWORD });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.user.email).toBe('ann@example.com');
    expect(res.body.user.password).toBeUndefined();
  });

  test('register rejects a duplicate email with 409', async () => {
    await registerAndLogin('dup@example.com');
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Dup', email: 'dup@example.com', password: PASSWORD });
    expect(res.status).toBe(409);
  });

  test('register rejects a short password with 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Short', email: 'short@example.com', password: '123' });
    expect(res.status).toBe(400);
  });

  test('login returns a token for correct credentials', async () => {
    await registerAndLogin('login@example.com');
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@example.com', password: PASSWORD });
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
  });

  test('login returns 401 for a wrong password', async () => {
    await registerAndLogin('wrong@example.com');
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'wrong@example.com', password: 'nope-nope' });
    expect(res.status).toBe(401);
    expect(res.body.token).toBeUndefined();
  });
});

describe('tasks CRUD', () => {
  test('create, list, get, update and delete a task', async () => {
    const user = await registerAndLogin('crud@example.com');

    const created = await createTask(user, {
      title: 'Write docs',
      priority: 'Low',
    });
    expect(created.status).toBe(201);
    const id = created.body.task._id;

    const list = await request(app).get('/api/tasks').set(auth(user));
    expect(list.status).toBe(200);
    expect(list.body.tasks.map((t) => t._id)).toContain(id);

    const one = await request(app).get(`/api/tasks/${id}`).set(auth(user));
    expect(one.status).toBe(200);
    expect(one.body.task.title).toBe('Write docs');

    const updated = await request(app)
      .put(`/api/tasks/${id}`)
      .set(auth(user))
      .send({
        title: 'Write more docs',
        status: 'In Progress',
        priority: 'High',
      });
    expect(updated.status).toBe(200);
    expect(updated.body.task.title).toBe('Write more docs');
    expect(updated.body.task.status).toBe('In Progress');
    expect(updated.body.task.priority).toBe('High');

    const deleted = await request(app)
      .delete(`/api/tasks/${id}`)
      .set(auth(user));
    expect(deleted.status).toBe(200);

    const after = await request(app).get(`/api/tasks/${id}`).set(auth(user));
    expect(after.status).toBe(404);
  });
});

describe('access between users', () => {
  test("one user cannot read, edit or delete another user's task", async () => {
    const alice = await registerAndLogin('alice@example.com');
    const bob = await registerAndLogin('bob@example.com');
    const created = await createTask(alice, { title: 'Alice private' });
    const id = created.body.task._id;

    const read = await request(app).get(`/api/tasks/${id}`).set(auth(bob));
    expect(read.status).toBe(404);

    const edit = await request(app)
      .put(`/api/tasks/${id}`)
      .set(auth(bob))
      .send({ title: 'Hacked' });
    expect(edit.status).toBe(404);

    const remove = await request(app).delete(`/api/tasks/${id}`).set(auth(bob));
    expect(remove.status).toBe(404);

    const still = await request(app).get(`/api/tasks/${id}`).set(auth(alice));
    expect(still.status).toBe(200);
    expect(still.body.task.title).toBe('Alice private');
  });

  test('the user field cannot be changed on update', async () => {
    const alice = await registerAndLogin('owner@example.com');
    const bob = await registerAndLogin('newowner@example.com');
    const created = await createTask(alice, { title: 'Mine' });
    const id = created.body.task._id;

    const res = await request(app)
      .put(`/api/tasks/${id}`)
      .set(auth(alice))
      .send({ title: 'Renamed', user: bob.id });
    expect(res.status).toBe(200);
    expect(res.body.task.title).toBe('Renamed');
    expect(res.body.task.user).toBe(alice.id);

    const stored = await Task.findById(id);
    expect(stored.user.toString()).toBe(alice.id);
  });
});

describe('search', () => {
  test("searching for '(' returns 200 and matches literally", async () => {
    const user = await registerAndLogin('search@example.com');
    await createTask(user, { title: 'Fix (login)' });
    await createTask(user, { title: 'Unrelated' });

    const res = await request(app)
      .get('/api/tasks')
      .query({ search: '(' })
      .set(auth(user));
    expect(res.status).toBe(200);
    expect(res.body.tasks).toHaveLength(1);
    expect(res.body.tasks[0].title).toBe('Fix (login)');
  });

  test('a search with no matches returns 200 and an empty list', async () => {
    const user = await registerAndLogin('nomatch@example.com');
    await createTask(user, { title: 'Something' });

    const res = await request(app)
      .get('/api/tasks')
      .query({ search: 'zzz-no-match' })
      .set(auth(user));
    expect(res.status).toBe(200);
    expect(res.body.tasks).toEqual([]);
  });
});
