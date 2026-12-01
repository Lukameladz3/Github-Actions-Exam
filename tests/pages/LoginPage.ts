import { type Locator, type Page, expect } from '@playwright/test';

// Page Object Model: keeps selectors and actions in one place,
// so tests read like user stories and selector changes are a one-line fix.
export class LoginPage {
  readonly page: Page;
  readonly username: Locator;
  readonly password: Locator;
  readonly loginButton: Locator;
  readonly error: Locator;

  constructor(page: Page) {
    this.page = page;
    this.username = page.getByTestId('username');
    this.password = page.getByTestId('password');
    this.loginButton = page.getByTestId('login-button');
    this.error = page.getByTestId('login-error');
  }

  async goto() {
    await this.page.goto('/');
    await expect(this.page.getByTestId('app-title')).toHaveText('QA Todo App');
  }

  async login(username: string, password: string) {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.loginButton.click();
  }
}

export const VALID_USER = { username: 'qa_user', password: 'secret123' };
