export function initLab6() {
  'use strict';

  const API_BASE = 'https://jsonplaceholder.typicode.com';
  const USERS_URL = API_BASE + '/users/';

  const btn = document.getElementById('load-users-btn');
  const loader = document.getElementById('loader');
  const errorBox = document.getElementById('error');
  const retryBtn = document.getElementById('retry-btn');

  const content = document.getElementById('content');
  const template = document.getElementById('user-template');
  const requestedInfo = document.getElementById('requested-info');

  if (!btn || !loader || !errorBox || !content || !template || !retryBtn) return;

  btn.addEventListener('click', loadUsers);
  retryBtn.addEventListener('click', loadUsers);

  loadUsers();

  async function loadUsers() {
    showLoader(true);
    showError('');
    retryBtn.hidden = true;

    content.innerHTML = '';

    try {
      const url = buildFilteredUrl();
      if (requestedInfo) {
        requestedInfo.textContent = 'Запрос: ' + url;
      }

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error('HTTP_' + response.status);
      }

      const user = await response.json();

      // если вдруг пришёл пустой объект
      if (!user || !user.id) {
        throw new Error('NOT_FOUND');
      }

      renderUsers([user]);
    } catch (err) {
      content.innerHTML = '';
      renderError(err);
      retryBtn.hidden = false;

    } finally {
      showLoader(false);
    }
  }

  // серверная фильтрация: каждый раз другой ресурс /users/{id}
  function buildFilteredUrl() {
    const id = 1 + Math.floor(Math.random() * 12); // 11-12 дадут NOT_FOUND/404 в зависимости от API
    return USERS_URL + id;
  }

  function renderUsers(users) {
    content.innerHTML = '';

    users.forEach(u => {
      const clone = template.content.cloneNode(true);
      clone.querySelector('.user-name').textContent = u.name;
      clone.querySelector('.user-email').textContent = 'Email: ' + u.email;
      clone.querySelector('.user-company').textContent = 'Компания: ' + (u.company?.name || '—');
      content.appendChild(clone);
    });
  }

  function showLoader(isShown) {
    loader.hidden = !isShown;
    btn.disabled = isShown;
  }

  function showError(message) {
    if (!message) {
      errorBox.hidden = true;
      errorBox.textContent = '';
      return;
    }
    errorBox.hidden = false;
    errorBox.textContent = message;
  }

  function renderError(err) {
    if (err && err.message === 'NOT_FOUND') {
      showError('Пользователь не найден (ресурс отсутствует).');
      return;
    }

    if (err instanceof TypeError) {
      showError('Ошибка сети/доступа: API недоступно. Если используешь JSONPlaceholder — включи VPN. Также проверь интернет.');
      return;
    }

    if (typeof err.message === 'string' && err.message.startsWith('HTTP_')) {
      const code = err.message.replace('HTTP_', '');
      if (code === '404') {
        showError('Ошибка 404: ресурс не найден.');
      } else if (code === '500') {
        showError('Ошибка 500: ошибка сервера.');
      } else {
        showError('Ошибка HTTP: ' + code);
      }
      return;
    }

    showError('Неизвестная ошибка: ' + String(err));
  }
}
