// A twisted torus sampled along winding paths, with additive light at each point.
(() => {
  const canvas = document.querySelector('canvas');
  const control = document.querySelector('.motion');
  const gl = canvas.getContext('webgl',{alpha:false, antialias:false, depth:false, powerPreference:'low-power'});
  const fallback = () => {
    control.hidden = true;
    canvas.style.visibility = 'hidden';
    document.querySelector('.art').style.background = 'center / contain no-repeat url(assets/form.webp)';
  };
  if (!gl) return fallback();
  const vertex = `
  attribute vec4 a;
  uniform float time, scale;
  uniform vec2 turn;
  varying vec3 col;
  mat2 rot(float r) {return mat2(cos(r),sin(r),-sin(r),cos(r));}
  void main() {
    float u = a.x + time*.036;
    float t = u*1.5 + .16*sin(time*.3);
    float v = a.y + t + time*.055;
    float dust = a.z;
    float f = .036*sin(4.*u+v*3.+time*.4)+.029*cos(5.*v-3.*u);
    vec2 section = rot(t)*vec2((.71+f+dust)*cos(v),(.37+f+dust)*sin(v));
    float r = 1. + section.x;
    vec3 p = vec3(r*cos(u),r*sin(u),section.y+.32*sin(3.*u+time*.17));
    p.yz = rot(1.04+.19*sin(time*.23)+turn.y)*p.yz;
    p.xz = rot(.12+.24*sin(time*.2)+turn.x)*p.xz;
    p.xy = rot(-.54+.075*sin(time*.21))*p.xy;
    float light = .74+.24*cos(6.*a.y+4.*u)+.12*sin(v*11.+time*.6);
    float top = smoothstep(-1.3,1.1,p.z);
    float hue = smoothstep(-1.2,1.45,p.y-.5*p.x+.42*sin(2.*u));
    vec3 color = mix(vec3(.38,.14,1.),vec3(.18,.32,1.),hue);
    color = mix(color,vec3(.87,.68,1.), top*.45+.14*sin(u*3.+v*2.+time*.4));
    float energy = light*(.32+.79*top)*(.66+.64*a.w);
    if (dust > 0.) energy *= .85;
    col = color*energy*(1.-smoothstep(1.06,1.44,length(p.xy*vec2(.50,.55))));
    gl_PointSize = max(1.,scale*(.84+top*.44+.52*a.w+step(.01,dust)*a.w*1.1));
    gl_Position=vec4(p.x*.50,-p.y*.55,0.,1.);
  }`;
  const fragment = `
  precision mediump float;
  varying vec3 col;
  void main() {
    vec2 q=gl_PointCoord*2.-1.;
    gl_FragColor=vec4(col*(1.-smoothstep(.05,1.,dot(q,q))),1.);
  }`;
  // A single sheet of particles winds through the page. Its path follows
  // scroll position, so reversing direction retraces the same transition.
  const river = `
    attribute vec4 a;
    uniform vec4 shape;
    uniform vec4 scene;
    uniform vec2 turn;
    uniform float time, scale;
    varying vec3 col;
    void main(){
      float wide=shape.x, reach=shape.y, home=shape.z, finish=shape.w;
      float spine=scene.x, narrow=scene.y, scroll=scene.z, power=scene.w;
      float t=time*.37;
      float u=a.x*1.52-.26;
      float v=a.y;
      float drift=scroll*.0012;
      float th=u*7.4-t+drift+2.8*spine*wide;
      float s=sin(th+1.7*v+.45*sin(t*.7+v*2.4));
      float b=cos(th*1.48+v*3.6+t*.23);
      float f=a.z;
      float fold=(.6*s+.24*b+.25*sin(th*2.14-v*2.+t*1.5))*(.75+.25*cos(v*3.+t));
      float scatter=f*f*(a.w-.5);
      float amp=mix(.106,.15,finish);
      vec2 across=vec2(u,home+amp*(fold+v*.51+scatter*2.15)+.075*cos(6.28*u+.65*t));
      across.y+=finish*(.105-.205*abs(2.*u-1.));
      float wave=.135*sin(4.4*u+drift-.33*t)+.165*fold+.068*v+.28*scatter;
      vec2 upright=vec2(spine+wave*(1.-narrow*.25),u);
      upright.y+=v*.062*sin(th);
      vec2 p=mix(across,upright,wide);
      p+=turn*vec2(.045,.04)*(.4+.6*v);
      float band=.6+.4*cos(15.7*v+1.4*sin(th*.31));
      float pulse=pow(.5+.5*sin(10.*u-t*2.+v*.6),5.);
      float alpha=(.42+.70*band+.37*pulse)*(.65+.5*a.w);
      float left=1.-smoothstep(.21,.46,spine>.5 ? 1.-p.x : p.x);
      float visible=mix(1.,mix(.12,1.,left),wide*(1.-narrow));
      visible*=mix(1.,.19+.81*smoothstep(.31,.5,abs(p.x-.50)),narrow*wide);
      visible*=mix(1.,.13+.87*smoothstep(.14,.36,abs(p.x-.5)),finish);
      visible*=mix(1.,smoothstep(.19,.62,p.x)+.38,reach*(1.-wide));
      vec3 hue=mix(vec3(.23,.23,.95),vec3(.72,.40,1.),.52+.47*sin(v*3.+th*.55));
      col=hue*alpha*power*visible*(1.-.45*f);
      float radius=(1.03+.62*a.w+f*.65);
      if(a.z<0.){
        p=vec2(a.x,fract(.5+v*.5-time*.007*(.35+a.w)-scroll*.00009));
        p.x+=.018*sin(t+a.w*50.)+turn.x*.075;
        col=step(spine,.5)*vec3(.61,.54,.98)*(.24+.19*sin(t*2.+a.x*40.+a.y*18.))*(.33+a.w);
        radius=1.+a.w*1.68;
      }
      gl_PointSize=max(1.,scale*radius);
      gl_Position=vec4(p*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
    }`;
  function make(source, data) {
    const p=gl.createProgram();
    for(const [type,code] of [[gl.VERTEX_SHADER,source],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,code);gl.compileShader(shader);
      gl.attachShader(p,shader);gl.deleteShader(shader);
    }
    gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))return null;
    const buf=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
    const loc=name=>gl.getUniformLocation(p,name);
    return {p,buf,count:data.length/4,time:loc('time'),turn:loc('turn'),scale:loc('scale'),shape:loc('shape'),scene:loc('scene')};
  }
  const compact=matchMedia('(max-width:700px)').matches;
  const rand=Math.random,tau=Math.PI*2;
  function buildHero(){
    const points=[], rows=compact?428:584, strands=compact?84:110;
    for(let i=0;i<rows;i++)for(let j=0;j<strands;j++){
      const u=tau*(i+rand()*.19)/rows;
      points.push(u,tau*(j+rand()*.12)/strands+2*u,0,rand());
    }
    for(let i=0;i<(compact?4200:9400);i++)points.push(tau*rand(),tau*rand(),.008+rand()**3*.65,rand()**2);
    return make(vertex,points);
  }
  function buildField(){
    const points=[], rows=compact?324:592, strands=compact?35:48;
    for(let j=0;j<strands;j++)for(let i=0;i<rows;i++){
      points.push((i+rand()*.24)/rows,j*2/strands-1,rand()*.11,rand());
    }
    for(let i=0;i<(compact?2450:5400);i++)points.push(rand(),rand()*2-1,rand()**.7,rand());
    for(let i=0;i<(compact?155:450);i++)points.push(rand(),rand()*2-1,-1,rand());
    return make(river,points);
  }
  const hero=buildHero(), field=buildField();
  if(!hero)return fallback();
  gl.clearColor(9/255,9/255,13/255,1);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  gl.enableVertexAttribArray(0);
  const el=s=>document.querySelector(s), art=el('.art'), dialog=el('dialog');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let paused=reduced.matches, frozenY=scrollY, frame=0, clock=0, last=0, lastY=-1, surge=0;
  let x=0,y=0,dx=0,dy=0,width,height,dpr,box,work,about,contact,bottom;
  const clamp=n=>Math.min(1,Math.max(0,n));
  const ease=n=>{const k=clamp(n);return k*k*(3-2*k)};
  function layout(){
    width=canvas.clientWidth;height=canvas.clientHeight;
    dpr=Math.min(devicePixelRatio,1.7,1720/Math.max(width,height));
    const w=Math.round(width*dpr),h=Math.round(height*dpr);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    const rect=art.getBoundingClientRect();
    box={left:rect.left,top:rect.top+scrollY,width:rect.width,height:rect.height};
    work=el('#projects').offsetTop;about=el('#about').offsetTop;
    contact=el('#contact').offsetTop;bottom=document.documentElement.scrollHeight-height;
    draw();
  }
  function bind(obj,size){
    gl.useProgram(obj.p);gl.bindBuffer(gl.ARRAY_BUFFER,obj.buf);
    gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);
    gl.uniform1f(obj.time,clock);gl.uniform1f(obj.scale,size);
    gl.uniform2f(obj.turn,x,y);
  }
  function draw(){
    const pageY=scrollY, top=paused?frozenY:pageY, center=top+height*.52;
    // Let the strands brighten with a swipe and settle as the page slows.
    const speed=lastY<0 || paused ? 0 : clamp(Math.abs(pageY-lastY)/34);
    surge=paused ? 0 : surge+(speed-surge)*(speed>surge ? .28 : .095);
    lastY=pageY;
    const mobile=width<=880?1:0;
    const intro=ease(top/Math.max(work*.89,1));
    const vertical=ease((center-work+height*.06)/(.89*height));
    const middle=ease((center-about+height*.47)/(.66*height));
    const outroStart=Math.max(0,Math.min(contact-height*.87,bottom-410));
    const ending=ease((top-outroStart)/Math.max(1,bottom-outroStart));
    const axis=vertical*(1-ending);
    const pathY=(1-intro)*Math.min(.92,(work-63)/height)+intro*(.56+.21*ending);
    const spine=.068+middle*(mobile ? .03:.118);
    const energy=(mobile ? .46:.51)+axis*(mobile ? .04:.24)+ending*.18+surge*.29;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.viewport(0,0,canvas.width,canvas.height);
    if(field){
      bind(field,dpr*(mobile?1.05:1.23));
      gl.uniform4f(field.shape,axis,1-intro,pathY,ending);
      gl.uniform4f(field.scene,spine,mobile,top,energy);
      gl.drawArrays(gl.POINTS,0,field.count);
      // Echo the field along the opposite edge of the project grid.
      const echo=ease((axis-.48)/.52)*(1-middle);
      if(echo>0){
        gl.uniform4f(field.scene,.93,mobile,top,energy*echo*.77);
        gl.drawArrays(gl.POINTS,0,field.count);
      }
    }
    if(pageY<box.top+box.height && pageY+height>box.top){
      gl.viewport(Math.round(box.left*dpr),Math.round((height-box.top-box.height+pageY)*dpr),Math.round(box.width*dpr),Math.round(box.height*dpr));
      bind(hero,box.width*dpr/(compact?535:670));
      gl.uniform2f(hero.turn,x+intro*.52,y-intro*.28);
      gl.drawArrays(gl.POINTS,0,hero.count);
    }
  }
  function tick(now){
    if(now-last>=(compact?32:30)||scrollY!==lastY){
      clock+=Math.min(.055,(now-last)/1000);last=now;
      x+=(dx-x)*.1;y+=(dy-y)*.1;draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);frame=0;
    if(!document.hidden&&!dialog.open&&!paused){last=performance.now();frame=requestAnimationFrame(tick)}
    control.title=paused?'Play animation':'Pause animation';
    control.setAttribute('aria-label',control.title);control.classList.toggle('still',paused);
  }
  control.hidden=false;
  control.addEventListener('click',()=>{frozenY=scrollY;paused=!paused;sync()});
  reduced.addEventListener('change',()=>{frozenY=scrollY;paused=reduced.matches;sync()});
  document.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'&&!paused){dx=(e.clientX/width-.5)*.58;dy=(e.clientY/height-.5)*.44}
  },{passive:true});
  document.addEventListener('pointerleave',()=>{dx=dy=0});
  document.addEventListener('visibilitychange',sync);
  new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']});
  addEventListener('scroll',()=>{if(paused&&!document.hidden&&!dialog.open&&lastY!==scrollY&&Math.min(lastY,scrollY)<box.top+box.height)draw()},{passive:true});
  addEventListener('resize',layout);
  new ResizeObserver(layout).observe(document.body);
  canvas.addEventListener('webglcontextlost',()=>{paused=true;sync();fallback()});
  layout();sync();
})();
