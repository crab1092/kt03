const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

let temp, server, prisma, base;
before(async () => {
  const filename = 'qa-' + require('node:crypto').randomUUID() + '.db';
    temp = path.resolve('prisma', filename);
    process.env.DATABASE_URL = 'file:./' + filename;
  const cli = path.join(path.dirname(require.resolve('prisma/package.json')), 'build/index.js');
  execFileSync(process.execPath, ['scripts/migrate.js'], { stdio: 'inherit' });
  prisma = require('../src/config').prisma;
  server = require('../src/app').listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
});
after(async () => {
  if (server) await new Promise(resolve => server.close(resolve));
  if (prisma) await prisma.$disconnect();
  if (temp) fs.rmSync(temp, { force: true });
});
const send = (route, method='GET', body) => fetch(base + route, {
  method, headers: body ? { 'content-type': 'application/json' } : undefined,
  body: body ? JSON.stringify(body) : undefined,
});
test('users and posts CRUD with tag reuse and filters', async () => {
  const userData = { name: 'Автор', email: 'writer@example.com' };
  const created = await send('/api/users', 'POST', userData);
  assert.equal(created.status, 201);
  const { id } = await created.json();
  assert.equal((await send('/api/users', 'POST', userData)).status, 409);
  assert.equal((await send('/api/users/' + id, 'PATCH', { name: 'Редактор' })).status, 200);
  assert.equal((await send('/api/users')).status, 200);
  const post = { authorId: id, title: 'Привет от Node', published: true, tags: ['node'] };
  const first = await send('/api/posts', 'POST', post);
  assert.equal(first.status, 201);
  const result = await first.json();
  const second = await send('/api/posts', 'POST', { ...post, title: 'Другой текст', published: false });
  assert.equal((await second.json()).tags[0].id, result.tags[0].id);
  const query = new URLSearchParams({ search: 'ПРИВЕТ', published: 'true', authorId: id, page: 1, limit: 1 });
  const list = await (await send('/api/posts?' + query)).json();
  assert.equal(list.data[0].id, result.id);
  assert.deepEqual(list.meta, { total: 1, page: 1, limit: 1, pages: 1 });
  const url = '/api/posts/' + result.id;
  assert.equal((await send(url)).status, 200);
  const updated = await send(url, 'PATCH', { tags: ['express'] });
  assert.equal((await updated.json()).tags[0].name, 'express');
  const author = await send('/api/users/' + id);
  assert.equal((await author.json()).posts[1].id, result.id);
  assert.equal((await send(url, 'DELETE')).status, 204);
  assert.equal((await send('/api/users/' + id, 'DELETE')).status, 204);
});
