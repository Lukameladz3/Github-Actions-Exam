import { test, expect } from '../fixtures';

test.describe('Todo list', () => {
  test('user can add a todo', { tag: '@smoke' }, async ({ loggedInTodoPage: todo }) => {
    await todo.addTodo('Write Playwright tests');

    await expect(todo.items).toHaveCount(1);
    await expect(todo.item('Write Playwright tests')).toBeVisible();
    await expect(todo.counter).toHaveText('1 item(s) left');
  });

  test('user can complete a todo', { tag: '@regression' }, async ({ loggedInTodoPage: todo }) => {
    await todo.addTodo('Configure CI pipeline');
    await todo.addTodo('Upload artifacts');
    await todo.toggle('Configure CI pipeline');

    await expect(todo.item('Configure CI pipeline')).toHaveClass(/done/);
    await expect(todo.counter).toHaveText('1 item(s) left');
  });

  test('user can delete a todo', { tag: '@regression' }, async ({ loggedInTodoPage: todo }) => {
    await todo.addTodo('Temporary item');
    await todo.remove('Temporary item');

    await expect(todo.items).toHaveCount(0);
    await expect(todo.counter).toHaveText('0 item(s) left');
  });

  test('empty todo is rejected', { tag: '@regression' }, async ({ loggedInTodoPage: todo }) => {
    await todo.addButton.click();

    await expect(todo.error).toHaveText('Todo text cannot be empty');
    await expect(todo.items).toHaveCount(0);
  });

  // Data-driven test: one test generated per value.
  for (const text of ['Smoke test', 'Regression test', 'API test']) {
    test(`can add todo "${text}"`, { tag: '@regression' }, async ({ loggedInTodoPage: todo }) => {
      await todo.addTodo(text);
      await expect(todo.item(text)).toBeVisible();
    });
  }
});
