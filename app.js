;(() => {
  const panel=document.getElementById('arrival');
  if(!panel)return;
  let raf=0,origin,draw,limit,leaving=false;
  const media=matchMedia('(prefers-reduced-motion:reduce)');
  const events=['pointerdown','touchstart','wheel','keydown','pagehide'];
  function reveal(){
    if(leaving)return;
    leaving=true;panel.classList.add('handoff');
    panel.dispatchEvent(new Event('handoff'));
  }
  function end(){
    cancelAnimationFrame(raf);
    clearTimeout(limit);
    events.forEach(event=>removeEventListener(event,end,true));
    removeEventListener('resize',resize);
    media.removeEventListener?.('change',end);
    panel.remove();draw=null;panel.width=panel.height=1;
    reveal();
  }
  function resize(){draw=null}
  function tick(now){
    try{
      if(origin===undefined)origin=now;
      const t=(now-origin)/1000;
      if(t>=2.4){end();return}
      if(!draw){
        const b=document.querySelector('.brand img').getBoundingClientRect();
        const a=document.querySelector('.art').getBoundingClientRect();
        const x=a.left+a.width/2,y=a.top+a.height/2;
        draw=entrancePainter(panel,()=>document.createElement('canvas'),
          {x:b.left+b.width/2,y:b.top+b.height/2,w:b.width},
          {x,y:y>0&&y<innerHeight?y:innerHeight*.62,r:a.width*.35});
        panel.style.background='transparent';
      }
      if(t>=1.84)reveal();
      draw(t);raf=requestAnimationFrame(tick)
    }catch(error){end();console.warn('Intro skipped',error)}
  }
  if(media.matches || performance.getEntriesByType?.('navigation')[0]?.type==='back_forward'){
    panel.remove();return
  }
  events.forEach(event=>addEventListener(event,end,{capture:true,passive:true}));
  addEventListener('resize',resize,{passive:true});
  media.addEventListener?.('change',end);
  panel.classList.add('playing');
  limit=setTimeout(end,3300);
  raf=requestAnimationFrame(tick)
})();

// One-shot title sequence. The outlines are from the site's bundled Geist font.
function entrancePainter(canvas,makeCanvas,brand,art){
  const c=canvas.getContext('2d');
  const {sin,cos,min,max,sqrt,PI}=Math,tau=PI*2;
  const clamp=x=>max(0,min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
  const mix=(a,b,k)=>a+(b-a)*k;
  let seed=137;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const type={"name":[400,2709,[[0,"M34 140V-144H126Q193 -144 229 -107Q266 -70 266 -2Q266 66 230 103Q194 140 128 140ZM80 99H126Q172 99 195 74Q218 49 218 -2Q218 -53 195 -78Q172 -103 126 -103H80Z"],[260,"M29 140V-144H75V-25L69 -25Q73 -43 82 -55Q92 -67 106 -72Q120 -78 137 -78Q160 -78 176 -68Q192 -57 200 -39Q208 -21 208 3V140H163V15Q163 -13 153 -27Q144 -40 124 -40Q102 -40 88 -26Q75 -12 75 16V140Z"],[476,"M90 145Q57 145 36 129Q16 114 16 87Q16 59 33 44Q50 28 85 21L157 7Q157 -17 146 -29Q135 -41 113 -41Q93 -41 82 -32Q71 -23 67 -6L20 -9Q26 -41 50 -59Q74 -78 113 -78Q157 -78 180 -55Q203 -32 203 10V91Q203 99 206 102Q208 105 214 105H222V140Q220 141 215 141Q210 141 205 141Q191 141 181 137Q171 133 166 122Q161 112 161 94L166 97Q162 111 152 122Q141 133 125 139Q109 145 90 145ZM98 110Q116 110 129 103Q143 96 150 83Q157 70 157 53V40L97 52Q79 56 71 63Q63 71 63 82Q63 96 73 103Q82 110 98 110Z"],[682,"M29 140V-73H71L72 -15L67 -18Q70 -39 80 -52Q90 -65 105 -72Q119 -78 136 -78Q160 -78 176 -67Q192 -57 200 -39Q208 -21 208 3V140H163V17Q163 -1 159 -14Q155 -27 146 -34Q138 -40 123 -40Q101 -40 88 -25Q75 -11 75 17V140Z"],[898,"M99 145Q67 145 48 123Q29 102 29 64V-73H75V53Q75 81 84 94Q94 107 114 107Q136 107 148 93Q161 78 161 51V-73H206V140H164L164 83L170 86Q164 114 146 130Q128 145 99 145Z"],[1112,"M113 145Q82 145 61 136Q40 126 29 110Q18 94 16 73L63 71Q66 88 77 98Q89 108 113 108Q132 108 143 102Q153 96 153 82Q153 74 149 69Q146 64 136 61Q125 57 105 53Q74 47 56 39Q38 31 31 19Q24 6 24 -11Q24 -41 46 -59Q69 -78 111 -78Q141 -78 160 -68Q179 -58 189 -42Q199 -26 201 -7L154 -5Q154 -15 149 -23Q144 -31 135 -36Q126 -41 110 -41Q91 -41 81 -33Q71 -26 71 -13Q71 -4 75 2Q79 8 88 12Q98 15 115 18Q147 23 166 31Q185 39 192 52Q200 64 200 82Q200 112 176 128Q152 145 113 145Z"],[1306,"M29 140V-144H75V-25L69 -25Q73 -43 82 -55Q92 -67 106 -72Q120 -78 137 -78Q160 -78 176 -68Q192 -57 200 -39Q208 -21 208 3V140H163V15Q163 -13 153 -27Q144 -40 124 -40Q102 -40 88 -26Q75 -12 75 16V140Z"],[1624,"M34 140V-144H141Q190 -144 218 -120Q245 -97 245 -55Q245 -27 233 -7Q220 14 197 24Q174 35 141 35H80V140ZM80 -6H139Q168 -6 182 -19Q197 -31 197 -55Q197 -78 182 -91Q168 -103 139 -103H80Z"],[1853,"M90 145Q57 145 36 129Q16 114 16 87Q16 59 33 44Q50 28 85 21L157 7Q157 -17 146 -29Q135 -41 113 -41Q93 -41 82 -32Q71 -23 67 -6L20 -9Q26 -41 50 -59Q74 -78 113 -78Q157 -78 180 -55Q203 -32 203 10V91Q203 99 206 102Q208 105 214 105H222V140Q220 141 215 141Q210 141 205 141Q191 141 181 137Q171 133 166 122Q161 112 161 94L166 97Q162 111 152 122Q141 133 125 139Q109 145 90 145ZM98 110Q116 110 129 103Q143 96 150 83Q157 70 157 53V40L97 52Q79 56 71 63Q63 71 63 82Q63 96 73 103Q82 110 98 110Z"],[2059,"M86 140 9 -73H57L114 94L170 -73H219L141 140Z"],[2265,"M90 145Q57 145 36 129Q16 114 16 87Q16 59 33 44Q50 28 85 21L157 7Q157 -17 146 -29Q135 -41 113 -41Q93 -41 82 -32Q71 -23 67 -6L20 -9Q26 -41 50 -59Q74 -78 113 -78Q157 -78 180 -55Q203 -32 203 10V91Q203 99 206 102Q208 105 214 105H222V140Q220 141 215 141Q210 141 205 141Q191 141 181 137Q171 133 166 122Q161 112 161 94L166 97Q162 111 152 122Q141 133 125 139Q109 145 90 145ZM98 110Q116 110 129 103Q143 96 150 83Q157 70 157 53V40L97 52Q79 56 71 63Q63 71 63 82Q63 96 73 103Q82 110 98 110Z"],[2471,"M29 140V-73H71L72 -15L67 -18Q70 -39 80 -52Q90 -65 105 -72Q119 -78 136 -78Q160 -78 176 -67Q192 -57 200 -39Q208 -21 208 3V140H163V17Q163 -1 159 -14Q155 -27 146 -34Q138 -40 123 -40Q101 -40 88 -25Q75 -11 75 17V140Z"]]],"role":[220,3473,[[0,"M4 77 61 -79H92L149 77H122L108 38H45L31 77ZM53 15H100L77 -54Z"],[185,"M18 77V-79H44V77Z"],[280,"M8 101 73 -88H97L32 101Z"],[422,"M18 77V-79H53L98 47L144 -79H178V77H153V-35L112 77H85L44 -35V77Z"],[651,"M18 77V-79H44V68L30 54H119V77Z"],[915,"M9 25V-4H39V25Z"],[1098,"M18 77V-79H53L98 47L144 -79H178V77H153V-35L112 77H85L44 -35V77Z"],[1327,"M18 77V-79H44V68L30 54H119V77Z"],[1488,"M83 81Q60 81 44 71Q27 61 18 43Q10 24 10 -1Q10 -26 18 -44Q27 -63 44 -73Q60 -83 83 -83Q106 -83 123 -73Q139 -63 148 -44Q157 -26 157 -1Q157 24 148 43Q139 61 123 71Q106 81 83 81ZM83 58Q98 58 108 51Q119 44 125 31Q130 18 130 -1Q130 -19 125 -33Q119 -46 108 -53Q98 -60 83 -60Q68 -60 58 -53Q47 -46 42 -33Q36 -19 36 -1Q36 18 42 31Q47 44 58 51Q68 58 83 58Z"],[1687,"M18 77V-79H77Q105 -79 120 -66Q135 -53 135 -30Q135 -15 128 -4Q121 7 108 13Q95 19 77 19H44V77ZM44 -4H77Q92 -4 100 -10Q108 -17 108 -30Q108 -43 100 -50Q92 -56 77 -56H44Z"],[1864,"M76 81Q57 81 43 74Q29 67 21 55Q13 43 12 26L38 25Q39 35 44 43Q49 50 57 54Q65 58 76 58Q86 58 93 55Q100 53 103 48Q107 43 107 36Q107 30 104 25Q101 20 92 16Q84 12 67 8Q48 3 37 -3Q25 -8 20 -16Q15 -25 15 -37Q15 -51 22 -61Q28 -71 40 -77Q53 -83 70 -83Q88 -83 101 -76Q114 -69 121 -58Q128 -46 130 -32L104 -30Q103 -39 99 -46Q95 -52 87 -56Q80 -60 69 -60Q56 -60 49 -54Q41 -48 41 -38Q41 -31 44 -27Q47 -23 55 -20Q63 -16 78 -13Q99 -8 111 -1Q123 5 128 14Q133 23 133 35Q133 49 126 59Q119 69 106 75Q93 81 76 81Z"],[2144,"M18 77V-79H121V-56H44V-13H119V10H44V54H123V77Z"],[2311,"M18 77V-79H50L120 45V-79H146V77H113L44 -44V77Z"],[2508,"M80 81Q58 81 42 70Q26 60 18 41Q10 23 10 -1Q10 -24 18 -43Q27 -61 43 -72Q59 -83 82 -83Q101 -83 114 -76Q128 -69 136 -57Q144 -45 147 -30L120 -28Q118 -43 109 -51Q100 -60 82 -60Q66 -60 56 -52Q46 -44 41 -30Q36 -17 36 -1Q36 16 41 29Q46 42 56 50Q66 58 82 58Q94 58 103 52Q112 47 117 38Q122 29 123 18H82V-3H147V77H130L128 42L132 45Q129 55 122 63Q114 71 104 76Q93 81 80 81Z"],[2698,"M18 77V-79H44V77Z"],[2792,"M18 77V-79H50L120 45V-79H146V77H113L44 -44V77Z"],[2989,"M18 77V-79H121V-56H44V-13H119V10H44V54H123V77Z"],[3156,"M18 77V-79H121V-56H44V-13H119V10H44V54H123V77Z"],[3322,"M18 77V-79H82Q99 -79 111 -73Q123 -68 130 -57Q136 -47 136 -32Q136 -22 132 -13Q127 -5 119 0Q111 5 102 6L101 4Q116 4 124 11Q132 17 134 32L138 77H112L108 35Q108 26 102 21Q97 17 84 17H44V77ZM44 -6H81Q95 -6 102 -13Q110 -19 110 -31Q110 -43 102 -50Q94 -56 80 -56H44Z"]]]};
  for(const entry of Object.values(type))for(const letter of entry[2])letter[1]=new Path2D(letter[1]);
  const logo=[new Path2D('M8 8.5h7a10.5 10.5 0 010 21H3.5L9.3 15'),new Path2D('M24 35L34.5 8.5H39a7.5 7.5 0 010 15h-7')];
  const w=canvas.clientWidth,h=canvas.clientHeight,small=w<710,d=min(devicePixelRatio,2,2220/max(w,h));
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
  c.scale(d,d);
  const X=w/2,Y=h*.49,span=min(w*(small?.886:.715),h*1.51,1030),font=span*400/type.name[1];
  const scale=span/type.name[1],mark=min(max(51,w*.053),h*.166,82),top=Y-font*.54-mark*.93-min(22,h*.025);
  const labelY=Y+font*.51+min(42,h*.058),labelSize=min(14,max(10,w*.011),h*.039);
  const titleX=X-span/2;
  const grad=c.createRadialGradient(X,Y,0,X,Y,max(w*.59,h*.62));
  grad.addColorStop(0,'#211739');grad.addColorStop(.5,'#110e20');grad.addColorStop(1,'#08080d');
  const colors=['#8363ed','#b196ff','#eee6ff'];
  const haze=c.createRadialGradient(X,Y,0,X,Y,max(w*.2,150));haze.addColorStop(0,'#ac80ff4a');haze.addColorStop(1,'#6335db00');
  const stars=Array.from({length:small?138:325},()=>[rnd()*w,rnd()*h,rnd(),rnd()*tau]);
  const mask=makeCanvas();mask.width=800;mask.height=134;
  const m=mask.getContext('2d',{willReadFrequently:true});
  m.translate(0,67);m.scale(800/type.name[1],800/type.name[1]);
  for(const [x,g] of type.name[2]){m.save();m.translate(x,0);m.fill(g);m.restore()}
  const pixels=m.getImageData(0,0,800,134).data;
  const particles=[];
  for(let j=0;j<134;j+=2)for(let i=j%4?1:0;i<800;i+=2){
    if(pixels[(j*800+i)*4+3]<128 || rnd()>(small?.32:.65))continue;
    const u=i/800,a=rnd()*tau,k=rnd();
    const radius=(.14+.66*rnd())*max(span,h*.65);
    const x=titleX+span*u,y=Y+span*(j-67)/800;
    particles.push([x,y,u,a,k,radius,(rnd()-.5)*h*.24,rnd()]);
  }
  const endX=art.x,endY=art.y;
  function pulse(x,y,r,alpha){
    for(let j=0;j<3;j++){
      c.fillStyle=colors[j];c.globalAlpha=alpha*[.10,.25,1][j];
      c.beginPath();c.arc(x,y,r*[5,2.2,1][j],0,tau);c.fill();
    }
  }
  function sky(t,op){
    c.globalAlpha=op;c.fillStyle=grad;c.fillRect(0,0,w,h);
    c.fillStyle=haze;c.globalAlpha=op*(1-ease((t-.3)/.8));c.fillRect(0,0,w,h);
    c.fillStyle='#d3c6ff';
    for(const [x,y,s,a] of stars){
      c.globalAlpha=op*(.19+.38*s)*(.8+.2*cos(t*3+a));
      c.fillRect(x+cos(a)*8*t,y-s*16*t,.5+1.35*s,.5+1.35*s)
    }
    // A standing wave resolves into fine moving filaments under the name.
    const lanes=small?18:28,cols=small?134:290;
    const rise=ease(t/.85),height=h*(.58+.21*rise);
    for(let j=0;j<lanes;j++){
      const a=j/(lanes-1);
      c.fillStyle=colors[j%3?0:1];c.globalAlpha=op*(.21+.4*a)*rise;
      for(let i=0;i<cols;i++){
        const u=(i+(j%2)*.5)/cols;
        const y=height+h*(.085*sin(6.4*u-2.1*t+2.85*a)+.047*cos(10*u+t+1.8*a)+.09*(a-.5));
        const sz=.95+.66*a;
        c.fillRect(w*u,y,sz,sz)
      }
    }
  }
  function stream(t){
    if(t>1.14&&t<1.54)return;
    const out=t>=1.54;
    c.globalAlpha=1;
    for(const [x,y,u,a,k,r,z,s] of particles){
      const f=out?clamp((t-1.54-u*.30-s*.08)/.49):clamp((t-.27*u+.05-.19*s)/.56);
      if(f===1||(out&&f===0))continue;
      const p=out?f*f*(3-2*f):(1-f)**2;
      const angle=a+(out?f*1.65:-p*1.2);
      const px=out?mix(x,endX+p*cos(angle)*art.r*(.5+.48*k),p):x+p*r*cos(angle);
      const py=out?mix(y,endY+sin(angle)*art.r*.78,p)+sin(f*PI)*(z-h*.12):y+p*r*sin(angle)*.58;
      const size=(small?.72:1.02)+k*1.57;
      c.globalAlpha=(out?min(1,f*9)*(1-ease((f-.55)/.45)):(1-ease((f-.7)/.30))*ease(t/.18))*(.48+.52*s);
      c.fillStyle=colors[k>.77?2:k>.39?1:0];
      c.fillRect(px,py,size,size)
    }
  }
  function word(t){
    c.save();c.translate(titleX,Y);c.scale(scale,scale);
    const light=c.createLinearGradient(0,-150,0,170);
    light.addColorStop(0,'#ffffff');light.addColorStop(1,'#e5ddff');
    const purple=c.createLinearGradient(1450,-150,2600,140);
    purple.addColorStop(0,'#d6c4ff');purple.addColorStop(1,'#a37bff');
    for(const [x,g] of type.name[2]){
      const u=x/type.name[1],f=ease((t-.28-.27*u)/.38),leave=ease((t-1.54-u*.30)/.19);
      c.save();c.translate(x,47*(1-f)-26*leave);
      c.globalAlpha=f*(1-leave);c.fillStyle=u<.55?light:purple;c.fill(g);c.restore()
    }
    c.restore();
    const r=labelSize/type.role[0],half=type.role[1]*r*.5,op=ease((t-.64)/.33)*(1-ease((t-1.48)/.3));
    c.save();c.translate(X-half,labelY+6*(1-op));c.scale(r,r);
    c.fillStyle='#d4c8f5';c.globalAlpha=op;
    for(const [x,g] of type.role[2]){c.save();c.translate(x,0);c.fill(g);c.restore()}
    c.restore();
    const len=min(w*.095,105)*ease((t-.7)/.75);
    for(const dir of [-1,1]){
      const start=X+dir*(half+14),end=start+dir*len;
      const ray=c.createLinearGradient(start,0,end,0);
      ray.addColorStop(0,'#9571fe12');ray.addColorStop(1,'#c8abffcf');
      c.globalAlpha=op;c.fillStyle=ray;c.fillRect(start,labelY,dir*len,1);
      pulse(end,labelY,1.6,op)
    }
  }
  return function render(t){
    c.clearRect(0,0,w,h);
    const fade=1-ease((t-1.84)/.56);
    if(fade>0)sky(t,fade);
    stream(t);word(t);
    const flight=ease((t-1.79)/.61);
    const size=mix(mark,brand.w,flight);
    c.save();c.translate(mix(X,brand.x,flight),mix(top,brand.y,flight)-h*.04*sin(flight*PI));
    c.scale(size/50,size/50);c.translate(-25,-19);
    c.lineWidth=6.4;c.setLineDash([100,100]);c.globalAlpha=1;
    logo.forEach((g,i)=>{c.lineDashOffset=100*(1-ease((t-i*.07)/.48));c.strokeStyle=i?'#bda1ff':'#faf9ff';c.stroke(g)});
    c.restore();c.globalAlpha=1
  }
}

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
