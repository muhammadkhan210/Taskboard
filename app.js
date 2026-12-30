const express = require('express');
const path = require('path');

// Data is held in memory: it resets whenever the app restarts.
function createApp() {
  const app = express();
  const members = [], tasks = [];
  let id = 0;
  app.use(express.json());
  app.use(express.static(path.join(__dirname, 'public')));
  app.use((req, _res, next) => { console.log(req.method, req.url); next(); });

  app.get('/health', (_req, res) => res.json({ status: 'ok', version: process.env.APP_VERSION || 'local' }));

  app.get('/api/members', (_req, res) => res.json(members));
  app.post('/api/members', (req, res) => {
    const name = String(req.body?.name || '').trim();
    if (!name) return res.status(400).json({ error: 'Name is required' });
    const member = { id: ++id, name };
    members.push(member);
    res.status(201).json(member);
  });

  app.get('/api/tasks', (_req, res) => res.json(tasks));
  app.post('/api/tasks', (req, res) => {
    const title = String(req.body?.title || '').trim();
    if (!title) return res.status(400).json({ error: 'Title is required' });
    const task = { id: ++id, title, owner: String(req.body.owner || ''), done: false };
    tasks.push(task);
    res.status(201).json(task);
  });
  app.patch('/api/tasks/:id', (req, res) => {
    const task = tasks.find(t => t.id === Number(req.params.id));
    if (!task) return res.status(404).json({ error: 'Task not found' });
    task.done = !task.done;
    res.json(task);
  });

  app.get('/api/summary', (_req, res) => {
    const done = tasks.filter(t => t.done).length;
    res.json({ members: members.length, total: tasks.length, done, open: tasks.length - done });
  });
  return app;
}
module.exports = createApp;
