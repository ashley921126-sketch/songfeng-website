const cabinet = document.querySelector('#amenity-cabinet');
const cabinetHome = document.querySelector('#room-cabinet-home');
const galleryCabinet = document.querySelector('#gallery-cabinet');
const cabinetGallery = galleryCabinet.closest('dialog');
const cabinetHash = '#' + cabinet.id;
const photo = cabinet.querySelector('#cabinet-image');
const status = cabinet.querySelector('#cabinet-status');
const buttons = [...cabinet.querySelectorAll('[data-drawer]')];
const names = new Map([...cabinet.querySelectorAll('.cabinet-controls [data-drawer]')].map(button =>
  [button.dataset.drawer, button.textContent]
));

cabinet.addEventListener('click', event => {
  const button = event.target.closest('[data-drawer]');
  if (!button) return;
  const drawer = button.dataset.drawer;
  const label = drawer === 'closed' ? '備品櫃全覽' : names.get(drawer) + '抽屜已開啟';
  photo.src = 'assets/amenity-cabinet/' + drawer + '.webp';
  photo.alt = drawer === 'closed' ? '松風備品櫃，六個抽屜皆關閉' : label;
  status.textContent = label;
  buttons.forEach(choice => choice.setAttribute('aria-pressed', String(choice.dataset.drawer === drawer)));
});

function openLinkedCabinet() {
  if (location.hash !== cabinetHash) return;
  cabinetHome.append(cabinet);
  cabinetHome.hidden = false;
  cabinet.scrollIntoView({ block: 'start', behavior: 'instant' });
}

function showCabinetInRoomGallery() {
  galleryCabinet.closest('details').open = false;
  galleryCabinet.append(cabinet);
  cabinetHome.hidden = true;
}

cabinetGallery.addEventListener('close', () => {
  if (cabinetGallery.open) return;
  cabinetHome.append(cabinet);
  cabinetHome.hidden = location.hash !== cabinetHash;
});

openLinkedCabinet();
addEventListener('hashchange', openLinkedCabinet);

const link = document.querySelector('#guide-dialog .cabinet-link');
link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const dialog = link.closest('dialog');
  dialog.addEventListener('close', () => {
    if (location.hash !== cabinetHash) history.pushState(null, '', cabinetHash);
    openLinkedCabinet();
    cabinet.querySelector('h3').focus({ preventScroll: true });
  }, { once: true });
  dialog.close();
});
