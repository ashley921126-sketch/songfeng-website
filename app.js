function openXinyuanBookmark() {
  if (location.hash === '#stay-partner') location.replace('xinyuan.html');
}
openXinyuanBookmark();
window.addEventListener('hashchange', openXinyuanBookmark);

// Each room category has its own photos, bathroom details and inquiry choices.
const roomGalleries = {
  'double-private': {
    title:'雙人房－附私人衛浴',floor:'2F · 二樓',bathroom:'私人衛浴',bed:'1 張雙人床',
    description:'這間雙人房設有空調與暖氣，配有 1 張雙人床，並附私人衛浴。適合情侶或好友，享受安靜自在的兩人時光。',
    bathroomTitle:'私人衛浴與用品',
    bathroomItems:['私人衛浴','淋浴間','廁所','廁所衛生紙','吹風機','室內拖鞋','盥洗用品（不提供牙刷、牙膏）','洗髮精','沐浴露','不提供毛巾與浴巾'],
    access:'',
    note:'如有同行長輩或行動需求，歡迎於預訂前與松風確認入住動線。',
    rates:[{mode:'整間入住',price:'NT$2,000',unit:'／間／晚',room:'雙人房－附私人衛浴',action:'詢問空房'}],
    photos:[
      {src:'assets/rooms/2f-double-private-bed-front.webp',alt:'雙人床與木質床頭的正面',caption:'二樓雙人房・床鋪正面'},
      {src:'assets/rooms/2f-double-private-room.webp',alt:'室內的雙人床、空調與木框房門',caption:'二樓雙人房・室內空間'},
      {src:'assets/rooms/2f-double-private-bathroom.webp',alt:'房內私人衛浴的洗手台與馬桶',caption:'私人衛浴・洗手台與廁所'}
    ]
  },
  'bunk-shared': {
    title:'四人房－附共用衛浴',floor:'2F · 二樓',bathroom:'共用衛浴',bed:'2 組上下舖・4 個床位',
    description:'上下舖床位，讓簡單的旅行有一處歇息。房內設有空調與暖氣，共用衛浴位於房門外，客房以整間為單位預訂。',
    bathroomTitle:'共用衛浴與用品',
    bathroomItems:['共用衛浴','廁所衛生紙','吹風機','室內拖鞋','盥洗用品（不提供牙刷、牙膏）','洗髮精','沐浴露','不提供毛巾與浴巾'],
    access:'',
    note:'四人房以整間為單位預訂。',
    rates:[{mode:'每晚房價',price:'NT$2,800',unit:'／間／晚',room:'四人房－附共用衛浴',action:'詢問整間空房'}],
    photos:[
      {src:'assets/rooms/2f-bunk-room.webp',alt:'兩組白色小屋造型上下舖與窗邊空間',caption:'四人房・房間全景'},
      {src:'assets/rooms/2f-bunk-window.webp',alt:'從房門方向看向上下舖與落地窗',caption:'四人房・窗邊採光'},
      {src:'assets/rooms/2f-bunk-beds.webp',alt:'白色上下舖床位與爬梯',caption:'四人房・床位配置'},
      {src:'assets/rooms/2f-bunk-shared-bathroom.webp',alt:'房門外共用衛浴的淋浴間、洗手台與馬桶',caption:'共用衛浴・淋浴間與廁所'},
      {src:'assets/rooms/bunk-10.jpg',alt:'上下舖旁的木質牆面與床邊小桌',caption:'四人房・床邊空間'},
      {src:'assets/rooms/bunk-08.jpg',alt:'床邊小桌上的黑色提燈',caption:'四人房・提燈細節'}
    ]
  },
  'double-shared': {
    title:'雙人房－附共用衛浴',floor:'3F · 三樓',balcony:true,bathroom:'共用衛浴',bed:'1 張雙人床',
    description:'三樓雙人房配有 1 張雙人床、空調與暖氣，並附陽台。共用衛浴位於房門外。',
    bathroomTitle:'共用衛浴與用品',
    bathroomItems:['共用衛浴','廁所衛生紙','吹風機','室內拖鞋','盥洗用品（不提供牙刷、牙膏）','洗髮精','沐浴露','不提供毛巾與浴巾'],
    access:'',
    note:'共用衛浴位於房門外。使用安排請於預訂前與松風確認。',
    rates:[{mode:'整間入住',price:'NT$2,000',unit:'／間／晚',room:'雙人房－附共用衛浴',action:'詢問空房'}],
    photos:[
      {src:'assets/rooms/3f-double-balcony.webp',alt:'雙人床與通向陽台的落地窗',caption:'三樓雙人房・窗邊與陽台'},
      {src:'assets/rooms/3f-double-bed.webp',alt:'雙人床與木質床邊桌',caption:'三樓雙人房・床邊細節'},
      {src:'assets/rooms/3f-double-bathroom-entrance.webp',alt:'木質收納空間與衛浴入口',caption:'衛浴入口・木質收納空間'},
      {src:'assets/rooms/3f-double-shared-bathroom.webp',alt:'房門外共用衛浴的馬桶與洗手台',caption:'共用衛浴・廁所與洗手台'},
      {src:'assets/rooms/3f-double-shared-shower.webp',alt:'共用衛浴的淋浴設備與洗手台',caption:'共用衛浴・淋浴區'}
    ]
  }
};
const roomFacilityIcons={
  climate:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M8 4l4 3 4-3M8 20l4-3 4 3"/>',
  bath:'<path d="M4 13h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Zm1 0V5a3 3 0 0 1 6 0M7 20v2m10-2v2"/>',
  wifi:'<path d="M3 8a15 15 0 0 1 18 0M6 12a10 10 0 0 1 12 0M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="20" r="1"/>',
  bed:'<path d="M3 20V7m18 13V7M3 16h18M3 11h18v5H3Zm2-7h6v7H5Zm8 0h6v7h-6Z"/>'
};
function roomIcon(key){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.innerHTML=roomFacilityIcons[key];return svg;
}
const galleryDialog=document.querySelector('#room-gallery');
const galleryPhoto=document.querySelector('#gallery-photo');
const galleryThumbnails=galleryDialog.querySelector('.gallery-thumbnails');
const galleryMedia=galleryDialog.querySelector('.gallery-media');
let activeGallery='double-private',activePhoto=0;
function showGalleryPhoto(index){
  const group=roomGalleries[activeGallery];
  if (!group.photos.length) return;
  activePhoto=(index+group.photos.length)%group.photos.length;const photo=group.photos[activePhoto];
  galleryPhoto.src=photo.src;galleryPhoto.alt=photo.alt;
  document.querySelector('#gallery-caption').textContent=photo.caption;
  document.querySelector('#gallery-counter').textContent=(activePhoto+1)+' / '+group.photos.length;
  galleryThumbnails.querySelectorAll('button').forEach((thumb,i)=>thumb.setAttribute('aria-pressed',String(i===activePhoto)));
  if(galleryDialog.open){
    const thumb=galleryThumbnails.children[activePhoto];
    if(thumb.offsetLeft<galleryThumbnails.scrollLeft)galleryThumbnails.scrollLeft=thumb.offsetLeft;
    else if(thumb.offsetLeft+thumb.offsetWidth>galleryThumbnails.scrollLeft+galleryThumbnails.clientWidth)galleryThumbnails.scrollLeft=thumb.offsetLeft+thumb.offsetWidth-galleryThumbnails.clientWidth;
  }
  const next=new Image();next.src=group.photos[(activePhoto+1)%group.photos.length].src;
}
function fillFacilityList(selector,items){
  const list=document.querySelector(selector);
  list.replaceChildren(...items.map(text => {
    const item = document.createElement('li');
    item.textContent = text;
    item.classList.toggle('is-unavailable', text === '不提供毛巾與浴巾');
    return item;
  }));
}
function inquireFromGallery(room){
  galleryDialog.close();
  roomSelect.value=room;invalidateMessage();
  const dialog=document.querySelector('#inquiry-dialog');
  dialog.showModal();dialog.scrollTop=0;document.body.classList.add('dialog-open');
}
function renderGalleryDetails(group){
  galleryDialog.querySelectorAll('.gallery-facility-fold[open]').forEach(detail=>{detail.open=false;});
  document.querySelector('#gallery-title').textContent=group.title;
  document.querySelector('#gallery-floor').textContent=group.floor;
  document.querySelector('#gallery-description').textContent=group.description;
  document.querySelector('#gallery-note').textContent=group.note;
  document.querySelector('#gallery-bathroom-title').textContent=group.bathroomTitle;
  const tags=document.querySelector('#gallery-tags');
  tags.replaceChildren(...[['climate','空調暖氣'],['bath',group.bathroom],['wifi','免費 Wi-Fi']].map(([icon,text])=>{
    const span=document.createElement('span');span.append(roomIcon(icon),document.createTextNode(text));return span;
  }));
  document.querySelector('#gallery-bed').replaceChildren(roomIcon('bed'),document.createTextNode(group.bed));
  fillFacilityList('#gallery-bathroom-list',group.bathroomItems);
  fillFacilityList('#gallery-facility-list',['空調','暖氣','免費 Wi-Fi','寢具用品',...(group.balcony?['陽台']:[])]);
  const access=document.querySelector('#gallery-access');access.hidden=!group.access;access.textContent=group.access;
  const booking=document.querySelector('#gallery-booking');booking.replaceChildren();
  group.rates.forEach(rate=>{
    const row=document.createElement('div');row.className='gallery-rate-row';
    const copy=document.createElement('div');copy.className='gallery-rate-copy';
    const mode=document.createElement('span');mode.className='gallery-rate-mode';mode.textContent=rate.mode;
    const price=document.createElement('span');price.className='price';price.append(document.createTextNode(rate.price));
    const unit=document.createElement('small');unit.textContent=rate.unit;price.append(unit);copy.append(mode,price);
    const button=document.createElement('button');button.type='button';button.className='button dark gallery-inquiry';button.dataset.room=rate.room;
    button.setAttribute('aria-label',rate.action+'，'+group.title+'，'+rate.price+rate.unit);
    button.append(document.createTextNode(rate.action+' '));const arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');arrow.textContent='→';button.append(arrow);
    button.addEventListener('click',()=>inquireFromGallery(rate.room));
    row.append(copy,button);booking.append(row);
  });
}
document.querySelectorAll('[data-gallery]').forEach(button=>button.addEventListener('click',()=>{
  const key=button.dataset.gallery;if(!Object.hasOwn(roomGalleries,key))return;
  activeGallery=key;
  const group=roomGalleries[key];
  const hasPhotos=group.photos.length>0;
  galleryMedia.hidden=!hasPhotos;
  galleryDialog.classList.toggle('room-gallery--text',!hasPhotos);
  if (!hasPhotos) galleryPhoto.removeAttribute('src');
  renderGalleryDetails(group);galleryThumbnails.replaceChildren();
  group.photos.forEach((photo,i)=>{
    const thumb=document.createElement('button');thumb.type='button';thumb.className='gallery-thumb';
    thumb.setAttribute('aria-label','查看第 '+(i+1)+' 張：'+photo.caption);thumb.setAttribute('aria-pressed',String(i===0));
    const image=document.createElement('img');image.src=photo.src;image.alt='';image.width=88;image.height=66;thumb.append(image);
    thumb.addEventListener('click',()=>showGalleryPhoto(i));galleryThumbnails.append(thumb);
  });
  showGalleryPhoto(0);showCabinetInRoomGallery();galleryDialog.showModal();galleryDialog.scrollTop=0;galleryThumbnails.scrollLeft=0;document.body.classList.add('dialog-open');
}));
galleryDialog.querySelector('.gallery-prev').addEventListener('click',()=>showGalleryPhoto(activePhoto-1));
galleryDialog.querySelector('.gallery-next').addEventListener('click',()=>showGalleryPhoto(activePhoto+1));
galleryDialog.addEventListener('keydown',event=>{
  if(!galleryMedia.hidden&&(event.key==='ArrowLeft'||event.key==='ArrowRight')){event.preventDefault();showGalleryPhoto(activePhoto+(event.key==='ArrowRight'?1:-1));}
});
let galleryTouchStart=null;
const galleryViewport=galleryDialog.querySelector('.gallery-viewport');
galleryViewport.addEventListener('touchstart',event=>{galleryTouchStart=event.touches.length===1&&!event.target.closest('button')?{x:event.touches[0].clientX,y:event.touches[0].clientY}:null;},{passive:true});
galleryViewport.addEventListener('touchend',event=>{
  if(!galleryTouchStart||!event.changedTouches.length)return;
  const touch=event.changedTouches[0],dx=touch.clientX-galleryTouchStart.x,dy=touch.clientY-galleryTouchStart.y;galleryTouchStart=null;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3)showGalleryPhoto(activePhoto+(dx<0?1:-1));
},{passive:true});
galleryViewport.addEventListener('touchcancel',()=>{galleryTouchStart=null;},{passive:true});
galleryDialog.addEventListener('close',()=>{galleryTouchStart=null;});

// Match the drawing to the floor whose native disclosure is open.
const floorItems = [...document.querySelectorAll('.floor-item')];
const floorShapes = [...document.querySelectorAll('[data-floor-shape]')];
function updateFloorDrawing() {
  const openFloor = floorItems.find(item => item.open)?.dataset.floor;
  floorShapes.forEach(shape => {
    const active = shape.dataset.floorShape === openFloor;
    shape.classList.toggle('is-active', active);
    shape.setAttribute('aria-expanded', String(active));
  });
}
floorItems.forEach(item => item.addEventListener('toggle', () => {
  if (item.open) floorItems.forEach(other => { if (other !== item) other.open = false; });
  updateFloorDrawing();
}));
updateFloorDrawing();
function selectDrawingFloor(shape) {
  const item = floorItems.find(item => item.dataset.floor === shape.dataset.floorShape);
  if (!item) return;
  floorItems.forEach(other => { other.open = other === item; });
  updateFloorDrawing();
  if (window.matchMedia('(max-width: 900px)').matches) {
    requestAnimationFrame(() => item.scrollIntoView({
      block: 'nearest',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    }));
  }
}
floorShapes.forEach(shape => {
  shape.addEventListener('click', () => selectDrawingFloor(shape));
  shape.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      selectDrawingFloor(shape);
    }
  });
});
