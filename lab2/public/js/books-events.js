(function () {
  const list = document.getElementById('books-live-list');
  if (!list || typeof EventSource === 'undefined') return;

  const source = new EventSource('/books/events');

  const actionLabel = {
    created: 'создана',
    updated: 'обновлена',
    deleted: 'удалена',
  };

  source.addEventListener('books-updated', function (event) {
    try {
      const payload = JSON.parse(event.data);
      const item = document.createElement('li');
      const label = actionLabel[payload.action] || payload.action;
      item.textContent =
        'Книга "' +
        payload.title +
        '" ' +
        label +
        ' (' +
        new Date(payload.at).toLocaleTimeString() +
        ')';
      list.prepend(item);
    } catch {
      const item = document.createElement('li');
      item.textContent = 'Получено обновление книги';
      list.prepend(item);
    }
  });

  source.onerror = function () {
    const item = document.createElement('li');
    item.textContent = 'Соединение с каналом обновлений временно недоступно';
    list.prepend(item);
  };
})();
