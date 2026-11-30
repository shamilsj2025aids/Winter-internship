process.env.CORS_ORIGIN = 'http://allowed.example';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const app = require('../app');
const Task = require('../models/Task');
const User = require('../models/User');

test('Task and User APIs enforce CORS, sanitize input, and handle CRUD requests', async () => {
  const originalMethods = {
    task: {
      find: Task.find,
      findById: Task.findById,
      create: Task.create,
      findByIdAndUpdate: Task.findByIdAndUpdate,
      findByIdAndDelete: Task.findByIdAndDelete,
    },
    user: {
      find: User.find,
      findById: User.findById,
      create: User.create,
      findByIdAndUpdate: User.findByIdAndUpdate,
      findByIdAndDelete: User.findByIdAndDelete,
    },
  };
  let createdTask;
  let createdUser;

  Task.find = () => ({ sort: async () => [{ _id: 'task-id' }] });
  User.find = () => ({ sort: async () => [{ _id: 'user-id' }] });
  Task.findById = async (id) => (id === 'missing' ? null : { _id: id });
  User.findById = async (id) => (id === 'missing' ? null : { _id: id });
  Task.create = async (record) => {
    if (record.title === 'duplicate') {
      const error = new Error('Duplicate');
      error.code = 11000;
      throw error;
    }
    createdTask = record;
    return { _id: 'task-id', ...record };
  };
  User.create = async (record) => {
    createdUser = record;
    return { _id: 'user-id', ...record };
  };
  Task.findByIdAndUpdate = async (id, updates) => ({ _id: id, ...updates });
  User.findByIdAndUpdate = async (id, updates) => ({ _id: id, ...updates });
  Task.findByIdAndDelete = async () => ({ _id: 'task-id' });
  User.findByIdAndDelete = async () => ({ _id: 'user-id' });

  const server = app.listen(0);
  try {
    const baseUrl = `http://127.0.0.1:${server.address().port}`;
    const health = await fetch(`${baseUrl}/api`, {
      headers: { Origin: 'http://allowed.example' },
    });
    assert.equal(health.status, 200);
    assert.equal(health.headers.get('access-control-allow-origin'), 'http://allowed.example');
    assert.ok(health.headers.get('x-content-type-options'));

    const blockedOrigin = await fetch(`${baseUrl}/api`, {
      headers: { Origin: 'http://blocked.example' },
    });
    assert.equal(blockedOrigin.status, 403);

    for (const resource of ['tasks', 'users']) {
      assert.equal((await fetch(`${baseUrl}/api/${resource}`)).status, 200);
      assert.equal((await fetch(`${baseUrl}/api/${resource}/item-id`)).status, 200);
      assert.equal((await fetch(`${baseUrl}/api/${resource}/missing`)).status, 404);
      assert.equal((await fetch(`${baseUrl}/api/${resource}/item-id`, {
        method: 'DELETE',
      })).status, 200);
    }

    const taskCreate = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Task', _id: 'forged' }),
    });
    assert.equal(taskCreate.status, 201);
    assert.deepEqual(Object.keys(createdTask), ['title']);

    const taskUpdate = await fetch(`${baseUrl}/api/tasks/item-id`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Updated', _id: 'forged' }),
    });
    assert.equal(taskUpdate.status, 200);

    const duplicateTask = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'duplicate' }),
    });
    assert.equal(duplicateTask.status, 409);

    const userCreate = await fetch(`${baseUrl}/api/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Ada',
        username: 'ada',
        email: 'ada@example.com',
        isAdmin: true,
      }),
    });
    assert.equal(userCreate.status, 201);
    assert.deepEqual(Object.keys(createdUser), ['name', 'username', 'email']);

    const userUpdate = await fetch(`${baseUrl}/api/users/item-id`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Grace' }),
    });
    assert.equal(userUpdate.status, 200);

    const missingRoute = await fetch(`${baseUrl}/api/not-found`);
    assert.equal(missingRoute.status, 404);

    const malformedJson = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{',
    });
    assert.equal(malformedJson.status, 400);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    Object.assign(Task, originalMethods.task);
    Object.assign(User, originalMethods.user);
  }
});
