(function () {
  'use strict';

  function onPageLoaded() {
    // ЛР-4
    updatePageLoadTime();
    highlightActiveMenuItem();

    // ЛР-5
    const form = document.getElementById('feedback-form');
    const list = document.getElementById('feedback-list');
    const template = document.getElementById('feedback-item-template');

    if (!form || !list || !template) {
      return;
    }

    const STORAGE_KEY = 'libra_feedback_v1';

    function loadFeedback() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
      } catch (e) {
        return [];
      }
    }

    function saveFeedback(items) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }

    function renderFeedbackItem(item) {
      const clone = template.content.cloneNode(true);

      const root = clone.querySelector('.feedback-item');
      root.dataset.id = item.id;

      const nameEl = clone.querySelector('.feedback-name');
      const emailEl = clone.querySelector('.feedback-email');
      const messageEl = clone.querySelector('.feedback-message');
      const editBtn = clone.querySelector('.edit-feedback');
      const deleteBtn = clone.querySelector('.delete-feedback');


      nameEl.textContent = item.name;
      emailEl.textContent = item.email;
      messageEl.textContent = item.message;

      // РЕДАКТИРОВАНИЕ
      editBtn.addEventListener('click', function () {
        const newMessage = prompt('Изменить отзыв:', item.message);
        if (newMessage === null) return;
        if (newMessage.trim().length < 5) {
          alert('Слишком короткий текст');
          return;
        }

        item.message = newMessage.trim();
        saveFeedback(feedbackItems);
        renderAll(feedbackItems);
      });
      
      deleteBtn.addEventListener('click', function () {
        if (!confirm('Удалить отзыв?')) return;

        feedbackItems = feedbackItems.filter(f => f.id !== item.id);
        saveFeedback(feedbackItems);
        renderAll(feedbackItems);
      });


      

      list.appendChild(clone);
    }

    function renderAll(items) {
      list.innerHTML = '';
      items.forEach(renderFeedbackItem);
    }

    let feedbackItems = loadFeedback();
    renderAll(feedbackItems);

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      const nameInput = form.querySelector('[name="name"]');
      const emailInput = form.querySelector('[name="email"]');
      const messageInput = form.querySelector('[name="message"]');

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const message = messageInput.value.trim();

      // JS-валидация + HTML-валидация
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      if (name.length < 2 || message.length < 5) {
        alert('Проверьте корректность данных');
        return;
      }

      const newItem = {
        id: String(Date.now()),
        name,
        email,
        message
      };

      feedbackItems.push(newItem);
      saveFeedback(feedbackItems);
      renderAll(feedbackItems);

      form.reset();
    });
  }

  if (document.readyState === 'complete') {
    onPageLoaded();
  } else {
    window.addEventListener('load', onPageLoaded);
  }

  function updatePageLoadTime() {
    const loadTimeSeconds = performance.now() / 1000;
    const formatted = loadTimeSeconds.toFixed(3);

    const span = document.getElementById('page-load-time-value');
    if (span) {
      span.textContent = formatted;
    }
  }

  function highlightActiveMenuItem() {
    const currentPath = window.location.pathname.replace(/\/+$/, '');
    const links = document.querySelectorAll('nav a');

    links.forEach(link => {
      const linkPath = link.pathname.replace(/\/+$/, '');
      if (linkPath === currentPath) {
        link.classList.add('active');
      }
    });
  }
})();