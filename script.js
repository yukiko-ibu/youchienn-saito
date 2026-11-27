
/* =========================
   スマホ用メニュー
========================= */

const menu = document.querySelector('.menu');
const navigation = document.querySelector('#nav');
const mobile = window.matchMedia('(max-width: 760px)');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle(
    'is-collapsed',
    mobile.matches && !open
  );
}

function syncMenu() {
  menu.hidden = !mobile.matches;
  setMenu(false);
}

menu.addEventListener('click', () => {
  setMenu(menu.getAttribute('aria-expanded') !== 'true');
});

navigation.addEventListener('click', (event) => {
  const link = event.target.closest('a');

  if (!link || !mobile.matches) return;

  setMenu(false);

  const section = document.querySelector(link.hash);

  if (section) {
    section.setAttribute('tabindex', '-1');
    section.focus({ preventScroll: true });
  }
});

document.addEventListener('keydown', (event) => {
  if (
    event.key === 'Escape' &&
    menu.getAttribute('aria-expanded') === 'true'
  ) {
    setMenu(false);
    menu.focus();
  }
});

mobile.addEventListener('change', syncMenu);
syncMenu();


/* =========================
   園見学フォーム
========================= */

const form = document.querySelector('#visit-form');
const checkButton = document.querySelector('#check-form');
const status = document.querySelector('#form-status');

const guardian = document.querySelector('#guardian');
const email = document.querySelector('#email');
const date = document.querySelector('#date');
const classroom = document.querySelector('#classroom');


/* 今日の日付を取得 */

function localDateString() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}


/* フォームの入力確認 */

function checkForm() {
  date.min = localDateString();

  guardian.setCustomValidity(
    guardian.value.trim() ? '' : 'お名前を入力してください。'
  );

  return form.reportValidity();
}


/* GASに送信 */

async function sendForm() {

  if (!checkForm()) return;

  if (
    typeof GAS_WEB_APP_URL === 'undefined' ||
    !GAS_WEB_APP_URL
  ) {
    status.hidden = false;
    status.textContent = 'GASのURLが設定されていません。';
    return;
  }

  const data = {
    guardian: guardian.value.trim(),
    email: email.value.trim(),
    date: date.value,
    classroom: classroom.value
  };

  checkButton.disabled = true;
  checkButton.textContent = '送信中...';

  status.hidden = false;
  status.textContent = '送信しています...';

  try {

    await fetch(GAS_WEB_APP_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(data)
    });

    status.textContent =
      '送信リクエストを送りました。スプレッドシートに保存されたか確認してください。';

  } catch (error) {

    console.error(error);

    status.textContent =
      '送信中にエラーが発生しました。';

  } finally {

    checkButton.disabled = false;
    checkButton.textContent = '入力内容を送信する →';

  }
}


/* ボタンの設定 */

date.min = localDateString();

checkButton.disabled = false;
checkButton.textContent = '入力内容を送信する →';

checkButton.addEventListener('click', sendForm);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  sendForm();
});

form.addEventListener('input', () => {
  guardian.setCustomValidity('');
  status.hidden = true;
  status.textContent = '';
});
