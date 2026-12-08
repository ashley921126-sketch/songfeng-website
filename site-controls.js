const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
document.querySelector('#contact-dialog').addEventListener('close', () => {
  const focused = document.activeElement;
  if (menuButton.getClientRects().length && (focused === document.body || !focused.getClientRects().length)) menuButton.focus();
});
function closeMenu() { navigation.classList.remove('is-open'); menuButton.setAttribute('aria-expanded', 'false'); }
menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('is-open', open);
});
navigation.addEventListener('click', (event) => { if (event.target.closest('a,button')) closeMenu(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });
document.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => {
  const dialog = document.getElementById(button.dataset.open);
  dialog.showModal();
  if (dialog.id === 'inquiry-dialog' || dialog.id === 'travel-dialog') dialog.scrollTop = 0;
  document.body.classList.add('dialog-open');
}));
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => document.body.classList.toggle('dialog-open', Boolean(document.querySelector('dialog[open]'))));
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
});
const checkin = document.querySelector('#checkin');
const checkout = document.querySelector('#checkout');
const form = document.querySelector('#inquiry-form');
const result = document.querySelector('#inquiry-result');
const message = document.querySelector('#message');
const error = document.querySelector('#form-error');
const roomSelect = document.querySelector('#room');
const guests = document.querySelector('#guests');
const workshopInterest = form.elements.namedItem('workshop-interest');
const workshopOptions = document.querySelector('#inquiry-workshop-options');
const xinyuanInterest = form.elements.namedItem('xinyuan-interest');
const xinyuanOptions = document.querySelector('#inquiry-xinyuan-options');
for (const toggle of form.querySelectorAll('[data-inquiry-disclosure]')) {
  const options = document.getElementById(toggle.getAttribute('aria-controls'));
  function syncOptions() {
    options.hidden = !toggle.checked;
    options.disabled = !toggle.checked;
  }
  toggle.addEventListener('change', syncOptions);
  window.addEventListener('pageshow', syncOptions);
  syncOptions();
}
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
function nextDay(value) {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + 1));
  return date.toISOString().slice(0, 10);
}
checkin.min = today;
checkout.min = nextDay(today);
function invalidateMessage() { result.hidden = true; error.textContent = ''; document.querySelector('#copy-status').textContent = ''; }
form.addEventListener('input', invalidateMessage);
form.addEventListener('change', invalidateMessage);
checkin.addEventListener('change', () => { checkout.min = nextDay(checkin.value || today); });
document.querySelectorAll('[data-room]').forEach(link => link.addEventListener('click', () => {
  roomSelect.value = link.dataset.room;
  invalidateMessage();
}));
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!checkin.value || !checkout.value || checkin.value < today || checkout.value <= checkin.value) {
    error.textContent = '請選擇有效的入住日期，退房日期須晚於入住日期。';
    result.hidden = true;
    return;
  }
  const nights = Math.round((Date.parse(checkout.value) - Date.parse(checkin.value)) / 86400000);
  const notes = document.querySelector('#notes').value.trim();
  let partnerProducts = '';
  if (xinyuanInterest.checked) {
    const products = Array.from(xinyuanOptions.querySelectorAll('input:checked'), input => input.value);
    const details = form.elements.namedItem('xinyuan-products').value.trim();
    partnerProducts = products.join('、') || details || '想了解目前有哪些商品可選購。';
    if (products.length && details) partnerProducts += '（數量或款式：' + details + '）';
  }
  let workshopInquiry = '';
  if (workshopInterest.checked) {
    const experiences = Array.from(workshopOptions.querySelectorAll('input:checked'), input => input.value);
    let request = '想了解入住期間有哪些工作坊，以及費用和參加方式。';
    if (experiences.length > 0) {
      request = experiences.join('、') + '。想請問入住期間是否有場次，以及費用和參加方式。';
    }
    workshopInquiry = '\n工作坊詢問：' + request;
  }
  const occupancy = `入住人數：${guests.value} 位`;
  message.value = `您好，我想詢問松風民宿的空房：\n入住日期：${checkin.value}\n退房日期：${checkout.value}（${nights} 晚）\n${occupancy}\n房型：${roomSelect.value}${workshopInquiry}${partnerProducts ? '\n忻願商品：' + partnerProducts : ''}${notes ? '\n其他需求：' + notes : ''}\n再麻煩您協助確認空房與住宿費用，謝謝！`;
  error.textContent = '';
  result.hidden = false;
  document.querySelector('#copy-status').textContent = '詢問文字已產生，尚未送出。';
  message.focus();
});
document.querySelector('#copy-message').addEventListener('click', async () => {
  const status = document.querySelector('#copy-status');
  try {
    await navigator.clipboard.writeText(message.value);
    status.textContent = '已複製。您可以貼到與松風的對話中；本頁未送出訊息。';
  } catch {
    message.focus(); message.select();
    status.textContent = '請長按選取文字，或按 Ctrl+C（Mac：⌘C）複製。';
  }
});

// Open the existing inquiry form when arriving from a presentation or shared link.
function openInquiryFromLink() {
  if (window.location.hash !== '#inquiry-dialog') return;
  const dialog = document.getElementById('inquiry-dialog');
  if (!dialog || dialog.open) return;
  dialog.showModal();
  dialog.scrollTop = 0;
  document.body.classList.add('dialog-open');
}
window.addEventListener('hashchange', openInquiryFromLink);
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', openInquiryFromLink, {once: true});
} else {
  openInquiryFromLink();
}
document.getElementById('inquiry-dialog').addEventListener('close', () => {
  if (window.location.hash === '#inquiry-dialog') {
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  }
});
