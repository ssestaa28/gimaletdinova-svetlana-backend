import React, { useState, useEffect } from 'https://esm.sh/react@18';
import { createRoot } from 'https://esm.sh/react-dom@18/client';

const STORAGE_KEY = 'libra_feedback_react_v1';

function FeedbackApp() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        setItems(JSON.parse(raw));
      } catch (e) {
        setItems([]);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  function addFeedback(e) {
    e.preventDefault();

    const n = name.trim();
    const m = message.trim();
    const em = email.trim();

    if (n.length < 2 || m.length < 5) {
      alert('Проверь данные');
      return;
    }

    setItems([
      ...items,
      {
        id: Date.now(),
        name: n,
        email: em,
        message: m
      }
    ]);

    setName('');
    setEmail('');
    setMessage('');
  }

  function deleteItem(id) {
    setItems(items.filter(i => i.id !== id));
  }

  function editItem(id) {
    const item = items.find(i => i.id === id);
    if (!item) return;

    const newMessage = prompt('Изменить отзыв:', item.message);
    if (newMessage === null) return;

    const nm = newMessage.trim();
    if (nm.length < 5) {
      alert('Слишком короткий текст');
      return;
    }

    setItems(items.map(i => (
      i.id === id ? { ...i, message: nm } : i
    )));
  }

  return React.createElement(
    'div',
    null,

    React.createElement(
      'form',
      { onSubmit: addFeedback, className: 'feedback-form' },

      React.createElement('input', {
        placeholder: 'Имя',
        value: name,
        onChange: e => setName(e.target.value),
        className: 'feedback-input'
      }),

      React.createElement('input', {
        placeholder: 'Email',
        value: email,
        onChange: e => setEmail(e.target.value),
        className: 'feedback-input'
      }),

      React.createElement('textarea', {
        placeholder: 'Сообщение',
        value: message,
        onChange: e => setMessage(e.target.value),
        className: 'feedback-textarea'
      }),

      React.createElement(
        'button',
        { type: 'submit', className: 'feedback-submit' },
        'Добавить'
      )
    ),

    React.createElement('hr'),

    items.map(item =>
      React.createElement(
        'article',
        { key: item.id, className: 'feedback-item' },

        React.createElement('h3', null, item.name),
        React.createElement('p', null, item.email),
        React.createElement('p', null, item.message),

        React.createElement(
          'button',
          { onClick: () => editItem(item.id), type: 'button' },
          'Редактировать'
        ),
        React.createElement('span', null, ' '),
        React.createElement(
          'button',
          { onClick: () => deleteItem(item.id), type: 'button' },
          'Удалить'
        )
      )
    )
  );
}

const rootEl = document.getElementById('feedback-react-root');
if (rootEl) {
  const root = createRoot(rootEl);
  root.render(React.createElement(FeedbackApp));
}
