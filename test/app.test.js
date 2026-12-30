const test = require('node:test');
const assert = require('node:assert');
const createApp = require('../app');

test('health, members, tasks and summary work together', async () => {
  const server = createApp().listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  const send = (url, method, body) => fetch(base + url, {
    method, headers: { 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
  try {
    assert.equal((await send('/health', 'GET')).status, 200);
    assert.equal((await send('/api/members', 'POST', { name: '' })).status, 400);
    await send('/api/members', 'POST', { name: 'Ali' });
    const task = await (await send('/api/tasks', 'POST', { title: 'Write report' })).json();
    await send(`/api/tasks/${task.id}`, 'PATCH');
    const summary = await (await send('/api/summary', 'GET')).json();
    assert.deepEqual(summary, { members: 1, total: 1, done: 1, open: 0 });
  } finally { server.close(); }
});
