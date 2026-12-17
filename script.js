'use strict';

const menu = document.getElementById('menu');
const nav = document.getElementById('nav');
const closeMenu = () => menu.setAttribute('aria-expanded', 'false');

menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
nav.addEventListener('focusout', event => {
  if (!nav.contains(event.relatedTarget) && event.relatedTarget !== menu) closeMenu();
});

const form = document.querySelector('form');
const result = document.getElementById('result');
const service = document.getElementById('service');
const date = document.getElementById('date');
const fields = [...form.querySelectorAll('input, select')];

// Местная календарная дата без сдвига часового пояса.
function updateMinDate() {
  const now = new Date();
  const pad = number => String(number).padStart(2, '0');
  date.min = [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('-');
}
updateMinDate();
date.addEventListener('focus', updateMinDate);

document.querySelectorAll('.service').forEach(card => {
  const title = card.querySelector('h3').textContent.trim();
  service.add(new Option(title, title));
  card.addEventListener('click', () => {
    service.value = title;
    service.dispatchEvent(new Event('input', { bubbles: true }));
  });
});

function errorFor(field) {
  const value = field.value.trim();
  switch (field.id) {
    case 'client':
      if (!value) return 'Введите имя.';
      if (!/^\p{L}+(?:[ ’ʼ\x27-]\p{L}+)*$/u.test(value))
        return 'Введите имя буквами, например Анна или Анна-Мария.';
      break;
    case 'phone': {
      const digits = value.replace(/\D/g, '');
      if (!value) return 'Введите номер телефона.';
      if (!/^\+?[\d\s()-]+$/.test(value) ||
          !(value.startsWith('+') ? /^7\d{10}$/ : /^(?:[78])?\d{10}$/).test(digits))
        return 'Укажите 10 цифр номера или 11 цифр с +7 или 8.';
      break;
    }
    case 'service':
      if (!value) return 'Выберите услугу из списка.';
      break;
    case 'date':
      if (field.validity.badInput || !value) return 'Укажите дату визита.';
      if (field.validity.rangeUnderflow) return 'Выберите сегодня или более позднюю дату.';
      break;
    case 'consent':
      if (!field.checked) return 'Для проверки заявки отметьте согласие.';
  }
  return '';
}

function validate(field) {
  const message = errorFor(field);
  field.setAttribute('aria-invalid', String(Boolean(message)));
  document.getElementById(field.id + '-error').textContent = message;
  return !message;
}

form.addEventListener('input', event => {
  result.textContent = '';
  if (event.target.getAttribute('aria-invalid') === 'true') validate(event.target);
});

form.addEventListener('submit', event => {
  event.preventDefault();
  updateMinDate();
  const invalid = fields.filter(field => !validate(field));
  if (invalid.length) {
    invalid[0].focus();
    return;
  }
  form.reset();
  result.textContent = 'Это демо, заявка не отправлена';
  result.scrollIntoView({ block: 'nearest' });
});

// Без обработчика кнопка остаётся отключённой. У полей нет атрибутов name.
form.querySelector('[type=submit]').disabled = false;
window.addEventListener('pageshow', () => {
  form.reset();
  for (const field of fields) {
    field.removeAttribute('aria-invalid');
    document.getElementById(field.id + '-error').textContent = '';
  }
  result.textContent = '';
});
