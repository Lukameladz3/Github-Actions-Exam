import { type Locator, type Page } from '@playwright/test';

export class TodoPage {
  readonly page: Page;
  readonly section: Locator;
  readonly welcomeName: Locator;
  readonly input: Locator;
  readonly addButton: Locator;
  readonly items: Locator;
  readonly counter: Locator;
  readonly error: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.section = page.getByTestId('todo-section');
    this.welcomeName = page.getByTestId('welcome-name');
    this.input = page.getByTestId('todo-input');
    this.addButton = page.getByTestId('add-todo');
    this.items = page.getByTestId('todo-item');
    this.counter = page.getByTestId('todo-counter');
    this.error = page.getByTestId('todo-error');
    this.logoutButton = page.getByTestId('logout-button');
  }

  async addTodo(text: string) {
    await this.input.fill(text);
    await this.addButton.click();
  }

  item(text: string) {
    return this.items.filter({ hasText: text });
  }

  async toggle(text: string) {
    await this.item(text).getByTestId('todo-toggle').check();
  }

  async remove(text: string) {
    await this.item(text).getByTestId('todo-delete').click();
  }
}
