// A twisted torus sampled along winding paths, with additive light at each point.
(() => {
  const canvas = document.querySelector('#flow');
  const renderDiagrams=mountDiagrams();
  const control = document.querySelector('.motion');
  const gl = canvas.getContext('webgl',{alpha:false, antialias:false, depth:false, powerPreference:'low-power'});
  const fallback = () => {
    control.hidden = false;
    canvas.style.visibility = 'hidden';
    document.querySelector('.art').style.background = 'center / contain no-repeat url(assets/form.webp)';
  };
  let gpu=!!gl;
  if(!gpu)fallback();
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
  const hero=gpu&&buildHero(), field=gpu&&buildField();
  if(gpu&&!hero){gpu=false;fallback()}
  if(gpu){
  gl.clearColor(9/255,9/255,13/255,1);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  gl.enableVertexAttribArray(0);
  }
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
    renderDiagrams(clock,top);
    if(!gpu)return;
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
  const arrival=document.getElementById('arrival');
  arrival?.addEventListener('handoff',sync,{once:true});
  function sync(){
    cancelAnimationFrame(frame);frame=0;
    if(!document.hidden&&!dialog.open&&!paused&&!(arrival?.isConnected&&!arrival.classList.contains('handoff'))){last=performance.now();frame=requestAnimationFrame(tick)}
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
  canvas.addEventListener('webglcontextlost',()=>{gpu=false;fallback()});
  layout();sync();
})();

// Small section illustrations. All positions use a local coordinate system.
// The WebGL renderer supplies time and scroll, including pause and tab state.
function diagrams(){
  const {sin,cos,PI,abs,pow,floor,min,max}=Math, tau=2*PI;
  const clamp=n=>min(1,max(0,n));
  const smooth=n=>clamp(n)**2*(3-2*clamp(n));
  let c;
  function line(points,color,width=1,fill){
    c.beginPath();c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
    if(fill){c.closePath();c.fillStyle=fill;c.fill()}
    if(color){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  }
  function dot(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
  }
  function spark(x,y,r=1.8){
    dot(x,y,r*4.7,'#9454ff18');dot(x,y,r*2.4,'#a483ff44');dot(x,y,r,'#f3eaff')
  }
  function box(x,y,w,h,r,fill,stroke){
    c.beginPath();c.roundRect(x,y,w,h,r);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}
  }
  function gradient(x,y,X,Y,a,b){
    const g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g
  }
  // Pulses on the two banks of traces converge on the monogram.
  const mark=typeof Path2D==='function'?[
    new Path2D('M8 8.5h7a10.5 10.5 0 010 21H3.5L9.3 15'),
    new Path2D('M24 35L34.5 8.5H39a7.5 7.5 0 010 15h-7')]:[];
  function chip(t,scroll){
    c.translate(180,85);
    for(let side=0;side<2;side++){
      c.save();if(side)c.scale(-1,1);
      for(let j=-3;j<=3;j++){
        const y=j*10,Y=j*22,first=65+11*(3-abs(j)),second=first+abs(Y-y),end=158+10*cos(j*8);
        line([[39,y],[first,y],[second,Y],[end,Y]],'#b89ef651',1.15);
        dot(end,Y,2.4,'#9577df90');
        const pct=(t*.39+side*.41+scroll*.00065+(j+4)*.382)%1;
        const x=42+(end-42)*(side?pct:1-pct);
        const at=v=>y+(Y-y)*clamp((v-first)/max(1,second-first));
        const dir=side?-1:1;
        const len=min(25,side?x-42:end-x);
        for(let k=0;k<5;k++){
          const a=x+dir*len*k/5,b=x+dir*len*(k+1)/5;
          line([[a,at(a)],[b,at(b)]],['#e6d5ff','#c2a5ff','#a18cf5ac','#9967ef72','#974feb35'][k],1.6)
        }
        spark(x,at(x),j%2?1.4:1.75);
        box(40,y-1.5,8,3,1,'#a58dde')
      }
      c.restore()
    }
    for(const sign of [-1,1])for(let i=-3;i<=3;i++){
      box(i*10-1.5,sign*44-4,3,8,1,'#9378d9');
      line([[i*10,sign*48],[i*10,sign*(55+4*cos(i*4))]],'#9f7feb73')
    }
    const k=(t*.48)%1;
    c.globalAlpha=1-k;box(-43-17*k,-43-17*k,86+34*k,86+34*k,12+9*k,null,'#b197ff77');c.globalAlpha=1;
    box(-41,-41,82,82,11,gradient(0,-41,0,41,'#564082','#201638'),'#ae96fb');
    box(-36,-36,72,72,8,'#120f22','#8060b3');
    box(-30,-30,60,60,6,gradient(0,-30,0,30,'#433368','#271c49'),'#9473e0');
    c.translate(-25,-19);c.lineWidth=6.4;c.lineCap='butt';
    mark.forEach((path,i)=>{c.strokeStyle=i?'#ba9aff':'#fff';c.stroke(path)})
  }

  // Each cross-section has the same point count, so changing category
  // interpolates individual points instead of cross-fading whole pictures.
  const bands=32, samples=48, forms=[];
  const square=n=>Math.sign(n)*pow(abs(n),.35);
  function form(kind){
    if(forms[kind])return forms[kind];
    const a=new Float32Array(bands*samples*3);
    let k=0;
    for(let j=0;j<bands;j++)for(let i=0;i<samples;i++){
      const v=j/(bands-1),a0=i*tau/samples,b=(v-.5)*PI;
      let x,y,z;
      if(kind===0){
        x=cos(a0)*cos(b);y=sin(b);z=sin(a0)*cos(b)
      }else if(kind===1){
        const u=v*tau*1.5;
        const h=cos(a0)*.71;
        x=h*cos(u);z=h*sin(u);y=2.32*v-1.16+.056*sin(a0)
      }else if(kind===2){
        const s=.31+.081*(j%8);
        x=s*square(cos(a0));z=s*square(sin(a0));y=(floor(j/8)-1.5)*.48
      }else if(kind===3){
        const h=j%8,r=.85-.014*(h-3.5)**2;
        x=r*cos(a0);z=r*sin(a0);y=.48*(floor(j/8)-1.5)+(h-3.5)*.047
      }else if(kind===4){
        const u=a0*2, w=3*a0+v*tau*.22, r=.73+.31*cos(w)+.13*cos(v*tau);
        x=r*cos(u);z=r*sin(u);y=.45*sin(w)+.15*sin(tau*v)
      }else{
        const s=1.05*(1-abs(v*2-1)),d=abs(cos(a0))+abs(sin(a0));
        x=s*cos(a0)/d;z=s*sin(a0)/d;y=2.45*v-1.225
      }
      a[k++]=x;a[k++]=y;a[k++]=z
    }
    return forms[kind]=a
  }
  const projected=new Float32Array(bands*samples*3);
  function model(t,scroll,stage,small){
    const kind=floor(stage),mix=stage-kind;
    const start=form(kind),end=form(min(5,kind+1));
    const yaw=t*.39+scroll*.00265, tilt=.32+.17*sin(t*.47+stage*1.6);
    const cy=cos(yaw),sy=sin(yaw),ct=cos(tilt),st=sin(tilt);
    c.translate(150,147);
    const r=small?108:89;
    if(!small){
      for(let i=0;i<72;i++){
        const a=i*tau/72+scroll*.00046;
        const len=i%6?3:8;
        line([[130*cos(a),130*sin(a)],[(130-len)*cos(a),(130-len)*sin(a)]],i%6?'#b69dfe45':'#c4aeffa8',1.1)
      }
      c.strokeStyle='#b99aff2e';c.lineWidth=1;c.beginPath();c.arc(0,0,119,0,tau);c.stroke();
      const angle=t*.56+scroll*.003;
      c.strokeStyle='#b299ff9a';c.beginPath();c.arc(0,0,119,angle-.55,angle);c.stroke();
      spark(119*cos(angle),119*sin(angle),2.65);
      for(let j=0;j<6;j++){
        const intensity=clamp(1-abs(j-stage));
        c.globalAlpha=.26+.74*intensity;
        box(-42+15*j,144,10,2.6,1.25,'#c8aaff')
      }
      c.globalAlpha=1
    }
    c.rotate(.09*sin(t*.32)-.11);
    const breathe=1+.032*sin(1.7*t);
    for(let i=0;i<start.length;i+=3){
      const x=start[i]+mix*(end[i]-start[i]);
      const y=start[i+1]+mix*(end[i+1]-start[i+1]);
      const z=start[i+2]+mix*(end[i+2]-start[i+2]);
      const d=z*cy-x*sy;
      const depth=d*ct+y*st;
      const mag=r*breathe/(1-depth*.14);
      projected[i]=(x*cy+z*sy)*mag;
      projected[i+1]=(y*ct-d*st)*mag;
      projected[i+2]=depth;
    }
    const current=(kind+Math.round(mix));
    const step=small?2:1;
    for(let j=0;j<bands;j+=step){
      const base=j*samples*3;
      c.beginPath();
      for(let i=0;i<samples;i+=step){
        const k=base+3*i;
        c.lineTo(projected[k],projected[k+1]);
      }
      c.closePath();
      c.lineWidth=small?2.35:.84;
      c.strokeStyle=small?'#c3a2ffb8':'#a78bfd75';c.stroke()
    }
    if(!small){
      c.beginPath();
      for(let i=0;i<samples;i+=4)for(let j=0;j<bands;j++){
        const p=(j*samples+i)*3;
        if(!j || ((current===2||current===3)&&j%8===0))c.moveTo(projected[p],projected[p+1]);
        else c.lineTo(projected[p],projected[p+1])
      }
      c.strokeStyle='#c0a4ff46';c.lineWidth=.75;c.stroke()
    }
    const palette=['#7957d3','#9871ef','#bd9aff','#d9c7ff','#f9f1ff'];
    for(let i=0;i<projected.length;i+=small?12:3){
      const d=clamp(.48+.47*projected[i+2]);
      const s=small?4:.85+1.25*d;
      c.fillStyle=palette[floor(d*4.99)];c.fillRect(projected[i]-s/2,projected[i+1]-s/2,s,s)
    }
    if(!small)for(let i=0;i<6;i++){
      const j=(2+i*5)*samples*3, p=(t*6+scroll*.022+i*11)%samples;
      const a=j+3*floor(p),b=j+3*((floor(p)+1)%samples),u=p%1;
      spark(projected[a]*(1-u)+projected[b]*u,projected[a+1]*(1-u)+projected[b+1]*u,1.9)
    }
  }

  // Pulses fan out along weighted connections, then converge on one output.
  function network(t,scroll){
    const layers=[3,5,6,4,2],phase=(t*.38+scroll*.00038)%1*5.3;
    const xy=(i,j)=>[56+i*76,78+(j-(layers[i]-1)/2)*25];
    for(let i=0;i<4;i++){
      const u=phase-i;
      for(let j=0;j<layers[i];j++)for(let k=0;k<layers[i+1];k++){
        const [x,y]=xy(i,j),[X,Y]=xy(i+1,k);
        const w=.5+.5*sin(i*8+j*14+k*4.3);
        line([[x,y],[X,Y]],'rgba(173,140,255,'+(.18+.25*w)+')',1);
        if(u>=0&&u<=1&&w>.47){
          const a=clamp(u-.29);
          line([[x+a*(X-x),y+a*(Y-y)],[x+u*(X-x),y+u*(Y-y)]],'#c4a5ffab',1.7);
          spark(x+76*u,y+(Y-y)*u,1.9)
        }
      }
    }
    layers.forEach((n,i)=>{
      const e=clamp(1-abs(phase-i)*1.8);
      for(let j=0;j<n;j++){
        const [x,y]=xy(i,j);
        if(!i||i===4){
          const start=!i?1:415;
          line([[start,y],[x,y]],gradient(start,y,x,y,'#b28bff00','#b28bffad'));
          if(!i||phase>4)spark(!i?56*(t*.95%1):360+55*clamp(phase-4),y,1.6)
        }
        dot(x,y,11+e*4,'#996aff13');dot(x,y,6.7+e*1.8,'#bea5ff');
        dot(x,y,5.4+e*1.8,'#241740');dot(x,y,2.4+e*2.8,e>.3?'#fff':'#b994ff')
      }
    })
  }

  // Two-link inverse kinematics. The gripper stays level and the payload
  // follows it only between closing on the source and opening at the target.
  function stack(t,scroll){
    const cycle=(t/6.7+max(0,scroll)*.00045)%1;
    const ramp=(a,b)=>smooth((cycle-a)/(b-a));
    const travel=ramp(.34,.54),back=ramp(.80,1);
    const wx=179+125*(travel-back);
    const wy=98+57*ramp(0,.14)-90*ramp(.2,.34)-14*travel+
      51*ramp(.54,.64)-51*ramp(.7,.8)+47*back-9*sin(PI*(travel+back));
    const grip=ramp(.14,.2)-ramp(.64,.7);
    const bx=75,by=183,L=132,M=143,dx=wx-bx,dy=wy-by;
    const reach=Math.hypot(dx,dy);
    const angle=Math.atan2(dy,dx)-Math.acos((reach*reach+L*L-M*M)/(2*L*reach));
    const ex=bx+L*cos(angle),ey=by+L*sin(angle);
    const diamond=(x,y,r)=>[[x-r,y],[x,y-r*.4],[x+r,y],[x,y+r*.4],[x-r,y]];
    function plate(x,y,r,h){
      line([[x-r,y],[x-r,y+h],[x,y+r*.4+h],[x+r,y+h],[x+r,y],[x,y+r*.4]],'#967af7',1,gradient(x-r,y,x+r,y,'#5740ac','#25143f'));
      line(diamond(x,y,r),'#c9adff',1.25,gradient(x,y-r*.4,x,y+r*.4,'#493085','#1b1436'));
      line(diamond(x,y,r*.77),'#bda4ff78');
      for(let j=0;j<3;j++)dot(x-r+10+6*j,y+8+2.4*j,1.2,sin(3*t+j+y)>.15?'white':'#ae83ff')
    }
    function payload(x,y,s){
      if(s<=0)return;
      c.save();c.translate(x,y);c.scale(s,s);
      line([[-21,0],[-21,-24],[0,-15.6],[0,8.4]],'#e8dfff',1.1,'#a474ff');
      line([[0,8.4],[0,-15.6],[21,-24],[21,0]],'#d3baff',1.1,'#6c3ee2');
      line(diamond(0,-24,21),'#f2e6ff',1.1,'#d7c1ff');
      line([[-13,-7],[-9,-1],[-4,-9]],'#fbf6ff',2);c.restore()
    }
    function link(x,y,X,Y,w){
      c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x));
      const length=Math.hypot(X-x,Y-y);
      box(0,-w/2,length,w,6,gradient(0,-w/2,0,w/2,'#cebaff','#463580'),'#b494ff');
      box(7,-w/2+4,length-14,w-8,5,'#291c4e');
      box(14,-3,length-28,6,3,'#7451cf');
      const p=20+((t*.5+scroll*.0008)%1)*(length-40);
      line([[p-15,0],[p,0]],'#bca7ff',3);spark(p,0,2.5);c.restore()
    }
    function joint(x,y,r){
      dot(x,y,r,'#cab8ff');dot(x,y,r-1.6,'#382955');dot(x,y,r*.66,'#8466e3');dot(x,y,r*.5,'#211742');
      spark(x,y,r*.18)
    }
    // Projected guide grid and the data path beneath the arm.
    for(let i=-4;i<=4;i++){
      const y=217+i*9;
      line([[4,y],[389,y]],'#ac98ff15');
      line([[196+i*40-40,177],[196+i*40+40,257]],'#ac98ff15')
    }
    const done=ramp(.63,.96);
    if(done>0 && done<1){
      c.globalAlpha=1-done;
      line(diamond(304,206,65+done*27),'#c695ff',1.7);c.globalAlpha=1
    }
    plate(75,213,59,10);plate(179,215,41,8);
    for(let i=0;i<3;i++){
      const y=206-i*22;
      plate(304,y,65,9);
      const p=(t*.36+.26*i+.00057*scroll)%1;
      spark(239+130*p,y+26*(1-abs(2*p-1)),2.35)
    }
    if(cycle<.2)payload(179,215,1);
    else if(cycle<.64)payload(wx,wy+60,1);
    else {
      payload(304,162,1-ramp(.81,.94));payload(179,215,ramp(.85,.99));
      if(cycle<.93)line(diamond(304,162,27+18*done),'#e2cfff',1.6)
    }
    box(51,182,48,32,7,gradient(51,0,99,0,'#6849b8','#2a1b4c'),'#c1a4ff');
    link(bx,by,ex,ey,30);link(ex,ey,wx,wy,24);
    joint(bx,by,22);joint(ex,ey,19);
    const gap=34-11*grip;
    for(const side of [-1,1]){
      const x=wx+side*gap;
      line([[wx,wy+13],[x,wy+25],[x,wy+46]],'#d9c2ff',5);
      box(x-3,wy+37,6,14,2,'#9578fe','#d8c8ff')
    }
    joint(wx,wy,14)
  }
  function terrain(t,scroll){
    const phase=t*.65+scroll*.003;
    const steps=60,rows=15;
    for(let j=0;j<rows;j++){
      const v=j/(rows-1);
      c.beginPath();
      for(let i=0;i<=steps;i++){
        const u=i/steps;
        const height=21*sin(8*u-phase+v*2.9)+12*cos(13*u+phase*.85+v)+9*sin(6*u+v*5);
        const y=45+89*v+height*(.89+v*.2);
        c.lineTo(600*u,y)
      }
      c.lineWidth=j%4===0?1.6:.85;
      c.strokeStyle=j%4===0?'#ae91ff99':'#9779ff80';c.stroke()
    }
    for(let i=0;i<6;i++){
      const u=(t*.08+i*.187+.00028*scroll)%1,v=(i%3)*4/14;
      const h=21*sin(8*u-phase+v*2.9)+12*cos(13*u+phase*.85+v)+9*sin(6*u+v*5);
      spark(600*u,45+89*v+h*(.89+v*.2),2.2)
    }
  }
  function orbit(t,scroll){
    c.translate(150,150);
    for(let j=0;j<3;j++){
      c.save();c.rotate(j*1.05+t*.068+scroll*.00095);
      const p=t*(.6+j*.12)+j*1.4+scroll*.002;
      c.beginPath();c.ellipse(0,0,134,49,0,0,tau);c.strokeStyle='#bda8ff66';c.lineWidth=1.3;c.stroke();
      for(let k=0;k<10;k++){
        const a=p-.09*k;
        c.beginPath();c.ellipse(0,0,134,49,0,a-.095,a);c.strokeStyle='#cebaff';
        c.globalAlpha=1-k*.1;c.lineWidth=1.9;c.stroke()
      }
      c.globalAlpha=1;spark(134*cos(p),49*sin(p),3.6);c.restore()
    }
    spark(0,0,6+sin(t*2))
  }
  const types={chip:[360,170,chip],stack:[400,268,stack],network:[416,156,network],model:[300,300,model],terrain:[600,154,terrain],orbit:[300,300,orbit]};
  return function paint(ctx,type,time,top,stage=0,mini=false){
    c=ctx;const [w,h,fn]=types[type];
    c.save();c.clearRect(0,0,c.canvas.width,c.canvas.height);
    c.scale(c.canvas.width/w,c.canvas.height/h);c.lineJoin='round';c.lineCap='round';
    fn(time,top,stage,mini);c.restore()
  }
}


// No independent animation loops. Allocate backing stores as the drawings
// approach the viewport, and reuse the page's clock and motion preferences.
function mountDiagrams(){
  const paint=diagrams(), visible=new Map();
  const categories=Array.from(document.querySelectorAll('.skills-list>div'));
  let centers=[],lastTime=0,lastScroll=scrollY,stage=0;
  function measure(){
    centers=categories.map(item=>{
      const rect=item.getBoundingClientRect();
      return scrollY+rect.top+Math.min(100,.5*rect.height);
    });
  }
  function categoryAt(y){
    const cursor=y+Math.min(400,innerHeight*.48);
    let i=0;
    while(i<5 && centers[i+1]<cursor)i++;
    if(i===5)return 5;
    const p=(cursor-centers[i])/Math.max(1,centers[i+1]-centers[i]);
    const n=Math.min(1,Math.max(0,(p-.26)*2.04));
    return i+n*n*(3-2*n)
  }
  function render(el,ctx){
    const mini=el.hasAttribute('data-mini');
    const index=mini?Number(el.dataset.mini):stage;
    paint(ctx,el.dataset.drawing,lastTime,lastScroll,index,mini)
  }
  function size(el){
    const ctx=visible.get(el);
    if(!ctx || !el.clientWidth || !el.clientHeight)return;
    const d=Math.min(2,devicePixelRatio);
    const w=Math.round(el.clientWidth*d),h=Math.round(el.clientHeight*d);
    if(el.width!==w || el.height!==h){el.width=w;el.height=h}
    render(el,ctx)
  }
  if(!('IntersectionObserver' in window))return ()=>{};
  const entries=new IntersectionObserver(list=>{
    for(const {target:el,isIntersecting} of list){
      if(!isIntersecting){visible.delete(el);continue}
      const ctx=el.getContext('2d');
      if(ctx){visible.set(el,ctx);size(el)}
    }
  },{rootMargin:'50px 0px'});
  const sizes=new ResizeObserver(list=>{
    measure();
    for(const {target} of list)size(target);
  });
  sizes.observe(document.body);measure();
  document.querySelectorAll('[data-drawing]').forEach(el=>{entries.observe(el);sizes.observe(el)});
  return (time,y)=>{
    lastScroll=y;lastTime=time;stage=categoryAt(y);
    for(const [el,ctx] of visible)render(el,ctx)
  }
}
