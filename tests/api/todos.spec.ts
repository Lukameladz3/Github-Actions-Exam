import { test, expect } from '@playwright/test';

// API tests use Playwright's `request` fixture: no browser is launched,
// so they are fast and run in their own "api" project.
test.describe('Todos API', () => {
  test('health endpoint returns ok', { tag: '@smoke' }, async ({ request }) => {
    const response = await request.get('/api/health');

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.status).toBe('ok');
    expect(body.version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  test('can create a todo', { tag: '@smoke' }, async ({ request }) => {
    const response = await request.post('/api/todos', { data: { text: 'API created todo' } });

    expect(response.status()).toBe(201);
    const todo = await response.json();
    expect(todo).toMatchObject({ text: 'API created todo', done: false });
    expect(typeof todo.id).toBe('number');
  });

  test('created todo appears in the list', { tag: '@regression' }, async ({ request }) => {
    const created = await (await request.post('/api/todos', { data: { text: 'Listed todo' } })).json();

    const list = await (await request.get('/api/todos')).json();
    expect(list).toEqual(expect.arrayContaining([expect.objectContaining({ id: created.id })]));
  });

  test('rejects a todo without text', { tag: '@regression' }, async ({ request }) => {
    const response = await request.post('/api/todos', { data: { text: '   ' } });

    expect(response.status()).toBe(400);
    expect((await response.json()).error).toContain('text');
  });

  test('can delete a todo', { tag: '@regression' }, async ({ request }) => {
    const created = await (await request.post('/api/todos', { data: { text: 'To delete' } })).json();

    const del = await request.delete(`/api/todos/${created.id}`);
    expect(del.status()).toBe(204);

    const again = await request.delete(`/api/todos/${created.id}`);
    expect(again.status()).toBe(404);
  });
});
