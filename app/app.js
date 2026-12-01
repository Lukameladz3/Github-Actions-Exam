// Tiny front-end for the QA Todo App. No frameworks on purpose:
// the point of this project is the CI pipeline, not the app.
(function () {
  const VALID_USER = 'qa_user';
  const VALID_PASS = 'secret123';

  const $ = (id) => document.getElementById(id);
  const todos = [];

  // Show the build version produced by `npm run build` (dist/build-info.json).
  fetch('build-info.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((info) => { if (info) $('build-version').textContent = `${info.version} (${info.commit})`; })
    .catch(() => {});

  $('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const user = $('username').value.trim();
    const pass = $('password').value;
    const error = $('login-error');

    if (!user || !pass) {
      error.textContent = 'Username and password are required';
      error.hidden = false;
      return;
    }
    if (user !== VALID_USER || pass !== VALID_PASS) {
      error.textContent = 'Invalid username or password';
      error.hidden = false;
      return;
    }
    error.hidden = true;
    $('welcome-name').textContent = user;
    $('login-section').hidden = true;
    $('todo-section').hidden = false;
  });

  $('logout-button').addEventListener('click', () => {
    $('todo-section').hidden = true;
    $('login-section').hidden = false;
    $('login-form').reset();
  });

  $('todo-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('todo-input');
    const text = input.value.trim();
    const error = $('todo-error');
    if (!text) {
      error.textContent = 'Todo text cannot be empty';
      error.hidden = false;
      return;
    }
    error.hidden = true;
    todos.push({ text, done: false });
    input.value = '';
    render();
  });

  function render() {
    const list = $('todo-list');
    list.innerHTML = '';
    todos.forEach((todo, index) => {
      const li = document.createElement('li');
      li.dataset.testid = 'todo-item';
      if (todo.done) li.classList.add('done');

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.style.width = 'auto';
      checkbox.checked = todo.done;
      checkbox.dataset.testid = 'todo-toggle';
      checkbox.addEventListener('change', () => { todo.done = checkbox.checked; render(); });

      const span = document.createElement('span');
      span.textContent = todo.text;
      span.dataset.testid = 'todo-text';

      const del = document.createElement('button');
      del.textContent = 'Delete';
      del.dataset.testid = 'todo-delete';
      del.addEventListener('click', () => { todos.splice(index, 1); render(); });

      li.append(checkbox, span, del);
      list.appendChild(li);
    });
    $('todo-count').textContent = String(todos.filter((t) => !t.done).length);
  }
})();
