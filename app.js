const get = selector => document.querySelector(selector);
const timeFormat = new Intl.DateTimeFormat('en-US', {timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'});
function showTime() {
  get('#time').textContent = timeFormat.format(new Date()) + ' IST';
}
showTime();
setInterval(showTime, 10000);
get('#year').textContent = new Date().getFullYear();

const menu = get('#menu'), toggle = get('#menu-toggle');
function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target) && !toggle.contains(event.target)) setMenu(false);
});
matchMedia('(max-width:880px)').addEventListener('change', () => setMenu(false));
const header = get('header');
const sections = [...menu.querySelectorAll('a')].map(link => [link, get(link.hash)]);
const tracker=get('.tracker');
const progress=get('.progress');
const desktop=matchMedia('(min-width:881px)');
let active, hovered, focused;
function track() {
  const link=hovered || focused || active;
  if (!link || !desktop.matches) {
    tracker.classList.remove('on');
    return;
  }
  const x=link.offsetLeft-13, width=link.offsetWidth+26;
  tracker.style.transform='translateX('+x+'px)';
  tracker.style.width=width+'px';
  tracker.classList.add('on');
}
for (const [link] of sections) {
  link.addEventListener('pointerenter', e=>{
    if (e.pointerType==='mouse') {hovered=link;track()}
  });
  link.addEventListener('focus', ()=>{
    if (link.matches(':focus-visible')) {focused=link;track()}
  });
  link.addEventListener('blur', ()=>{focused=null;track()});
}
menu.addEventListener('pointerleave',()=>{hovered=null;track()});
function updateNavigation() {
  const extent=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  const read=Math.min(1,Math.max(0,scrollY/extent));
  const line=header.offsetHeight+Math.min(145,innerHeight*.18);
  let next=null;
  if (read<.999) {
    for (const [link,section] of sections) {
      const box=section.getBoundingClientRect();
      if (box.top<=line && box.bottom>line) {next=link;break}
    }
  }
  progress.style.transform='translateX('+((read-1)*100)+'%)';
  header.classList.toggle('raised',scrollY>4);
  if (next!==active) {
    active?.removeAttribute('aria-current');
    active=next;
    active?.setAttribute('aria-current','location');
    track();
  }
}
function measureNavigation(){hovered=null;updateNavigation();track()}
addEventListener('scroll', updateNavigation, {passive:true});
addEventListener('resize', measureNavigation);
document.fonts.ready.then(measureNavigation);
updateNavigation();
if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal');
        reveal.unobserve(entry.target);
      }
    }
  }, {threshold:0.025});
  document.querySelectorAll('.section-head, .caption-art, .trace, article[data-reveal], .split h2, .about-text, .skills-list>div, .history a, .outro, footer').forEach(el => reveal.observe(el));
  // Stagger only elements entering together. Text stays visible without JS.
  const pop = new IntersectionObserver(entries=>{
    let index=0;
    for (const {isIntersecting,target} of entries) {
      if (!isIntersecting) continue;
      pop.unobserve(target);
      target.style.setProperty('--lag',Math.min(index++,5)*42+'ms');
      target.classList.add('pop');
    }
  },{threshold:0});
  document.querySelectorAll('.skill,.tags li,.history .icon,.outro .pill').forEach(item=>pop.observe(item));
}

// Load full-size repository images only when a visitor opens the viewer.
const galleries = {
  insurance: ['Vehicle insurance prediction form', 'Prediction result'],
  'ai-lad': ['Monitoring dashboard', 'Live log stream and threat summary', 'LLM forensic analysis of a flagged event'],
  genie: ['YouTube title generator', 'Title suggestions for a video description']
};
const gallery = get('#gallery');
const detail = get('#detail');
const thumbs = get('.thumbs');
let galleryKey, currentImage;
const stage = get('.stage');
const zoom = get('.zoom');
function changeZoom(on) {
  stage.classList.toggle('enlarged',on);
  zoom.setAttribute('aria-label',on?'Zoom out':'Zoom in');
  if(on) {
    stage.scrollLeft=(stage.scrollWidth-stage.clientWidth)/2;
    stage.scrollTop=(stage.scrollHeight-stage.clientHeight)/2;
  }
}
zoom.addEventListener('click',()=>changeZoom(!stage.classList.contains('enlarged')));
function showImage(index) {
  changeZoom(false);
  const items = galleries[galleryKey];
  currentImage = (index + items.length) % items.length;
  detail.src = 'assets/' + galleryKey + (currentImage+1) + '.webp';
  detail.alt = items[currentImage];
  get('#caption').textContent = detail.alt;
  [...thumbs.children].forEach((button,i)=>button.setAttribute('aria-pressed',i===currentImage));
}
for (const button of document.querySelectorAll('[data-gallery]')) {
  button.addEventListener('click', () => {
    galleryKey=button.dataset.gallery;
    get('#gallery-title').textContent=button.closest('article').querySelector('h3').textContent;
    thumbs.replaceChildren();
    galleries[galleryKey].forEach((label,index) => {
      const thumb=document.createElement('button');
      const img=document.createElement('img');
      img.src='assets/'+galleryKey+(index+1)+'.webp';
      img.alt='';
      thumb.type='button';
      thumb.setAttribute('aria-label', label);
      thumb.addEventListener('click',()=>showImage(index));
      thumb.append(img);
      thumbs.append(thumb);
    });
    showImage(0);
    gallery.showModal();
  });
}
get('.dismiss').addEventListener('click',()=>gallery.close());
gallery.addEventListener('click',event=>{
  if (event.target===gallery) gallery.close();
});
gallery.addEventListener('keydown',event=>{
  if (event.key==='ArrowLeft' || event.key==='ArrowRight') {
    event.preventDefault();
    showImage(currentImage+(event.key==='ArrowLeft'?-1:1));
    if (thumbs.contains(document.activeElement)) thumbs.children[currentImage].focus();
  }
});
