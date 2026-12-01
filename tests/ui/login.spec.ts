import { test, expect } from '../fixtures';
import { VALID_USER } from '../pages/LoginPage';

// Tags (@smoke / @regression) let the pipeline pick a subset of tests:
//   npx playwright test --grep @smoke
test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('user can log in with valid credentials', { tag: '@smoke' }, async ({ loginPage, todoPage }) => {
    await loginPage.login(VALID_USER.username, VALID_USER.password);

    await expect(todoPage.section).toBeVisible();
    await expect(todoPage.welcomeName).toHaveText(VALID_USER.username);
    await expect(loginPage.error).toBeHidden();
  });

  test('shows an error for a wrong password', { tag: '@regression' }, async ({ loginPage, todoPage }) => {
    await loginPage.login(VALID_USER.username, 'wrong-password');

    await expect(loginPage.error).toHaveText('Invalid username or password');
    await expect(todoPage.section).toBeHidden();
  });

  test('shows an error when fields are empty', { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.loginButton.click();

    await expect(loginPage.error).toHaveText('Username and password are required');
  });

  test('user can log out', { tag: '@regression' }, async ({ loginPage, todoPage }) => {
    await loginPage.login(VALID_USER.username, VALID_USER.password);
    await todoPage.logoutButton.click();

    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.username).toHaveValue('');
  });

  test('page shows build information', { tag: '@smoke' }, async ({ page }) => {
    // Locally this prints "local"; in CI the build job stamps version + commit SHA.
    await expect(page.getByTestId('build-info')).toContainText('Build:');
  });
});
