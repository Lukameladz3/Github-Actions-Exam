import { test as base, expect } from '@playwright/test';
import { LoginPage, VALID_USER } from './pages/LoginPage';
import { TodoPage } from './pages/TodoPage';

// Custom fixtures: every test can ask for `loginPage`, `todoPage`
// or `loggedInTodoPage` (already logged in) instead of creating them by hand.
type Fixtures = {
  loginPage: LoginPage;
  todoPage: TodoPage;
  loggedInTodoPage: TodoPage;
};

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  todoPage: async ({ page }, use) => {
    await use(new TodoPage(page));
  },
  loggedInTodoPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(VALID_USER.username, VALID_USER.password);
    const todoPage = new TodoPage(page);
    await expect(todoPage.section).toBeVisible();
    await use(todoPage);
  },
});

export { expect };
