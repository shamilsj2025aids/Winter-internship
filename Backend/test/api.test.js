process.env.CORS_ORIGIN = 'http://allowed.example';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const app = require('../app');
const cloudinary = require('../config/cloudinary');
const openrouter = require('../config/openrouter');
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

test('Image upload route requires an allowed image and returns its Cloudinary URL', async () => {
  const originalUploadStream = cloudinary.uploader.upload_stream;
  cloudinary.uploader.upload_stream = (options, callback) => ({
    end(buffer) {
      assert.deepEqual(options, { resource_type: 'image' });
      assert.deepEqual(buffer, Buffer.from('image bytes'));
      callback(null, {
        public_id: 'test-image',
        secure_url: 'https://images.example/test-image.png',
      });
    },
  });

  const server = app.listen(0);
  try {
    const baseUrl = `http://127.0.0.1:${server.address().port}/api/upload`;
    const missingImage = await fetch(baseUrl, { method: 'POST' });
    assert.equal(missingImage.status, 400);

    const form = new FormData();
    form.append('image', new Blob(['image bytes'], { type: 'image/png' }), 'image.png');
    const response = await fetch(baseUrl, { method: 'POST', body: form });

    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), {
      data: {
        publicId: 'test-image',
        url: 'https://images.example/test-image.png',
      },
    });
  } finally {
    await new Promise((resolve) => server.close(resolve));
    cloudinary.uploader.upload_stream = originalUploadStream;
  }
});

test('AI ask route validates prompts and returns the OpenRouter answer', async () => {
  const originalCreate = openrouter.chat.completions.create;
  const prompts = [];
  openrouter.chat.completions.create = async (options) => {
    prompts.push(options.messages[0].content);
    return { choices: [{ message: { content: 'Love is care.' } }] };
  };

  const server = app.listen(0);
  try {
    const url = `http://127.0.0.1:${server.address().port}/api/ai/ask`;
    const missingPrompt = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: '   ' }),
    });
    assert.equal(missingPrompt.status, 400);

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: '  What is love?  ' }),
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { answer: 'Love is care.' });
    assert.deepEqual(prompts, ['What is love?']);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    openrouter.chat.completions.create = originalCreate;
  }
});
