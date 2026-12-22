// A twisted torus sampled along winding paths, with additive light at each point.
(() => {
  const canvas = document.querySelector('canvas');
  const control = document.querySelector('.motion');
  const gl = canvas.getContext('webgl',{alpha:false, antialias:false, depth:false, powerPreference:'low-power'});
  const fallback = () => {
    control.hidden = true;
    canvas.style.visibility = 'hidden';
    canvas.parentNode.style.background = 'center / contain no-repeat url(assets/form.webp)';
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
    col = color*energy;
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
  const program = gl.createProgram();
  function addShader(type,source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
  }
  addShader(gl.VERTEX_SHADER,vertex);
  addShader(gl.FRAGMENT_SHADER,fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return fallback();
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE);
  const data = [], tau = Math.PI*2;
  for (let i=0;i<584;i++) {
    for (let j=0;j<110;j++) {
      const u = tau*(i+Math.random()*.19)/584;
      data.push(u, tau*(j+Math.random()*.12)/110+u*2,0,Math.random());
    }
  }
  for (let i=0;i<9400;i++) {
    data.push(tau*Math.random(),tau*Math.random(),.008+Math.pow(Math.random(),3)*.65,Math.random()**2);
  }
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
  const attribute=gl.getAttribLocation(program,'a');
  gl.enableVertexAttribArray(attribute);
  gl.vertexAttribPointer(attribute,4,gl.FLOAT,false,0,0);
  const scale=gl.getUniformLocation(program,'scale');
  const time=gl.getUniformLocation(program,'time');
  const turn=gl.getUniformLocation(program,'turn');
  gl.clearColor(0,0,0,1);
  let x=0, y=0, dx=0, dy=0, elapsed=0, last=0, frame=0, visible=true;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused=reduced.matches;
  function draw() {
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(time,elapsed);
    gl.uniform2f(turn,x,y);
    gl.drawArrays(gl.POINTS,0,data.length/4);
  }
  function resize() {
    canvas.width = Math.min(1500,Math.round(canvas.clientWidth*Math.min(2,devicePixelRatio)));
    canvas.height = Math.round(canvas.width/1.13);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform1f(scale,canvas.width/670);
    draw();
  }
  function loop(now) {
    if (now-last>1000/50) {
      elapsed+=Math.min(.06,(now-last)*.001);
      last=now;
      x+=(dx-x)*.065;
      y+=(dy-y)*.065;
      draw();
    }
    frame=requestAnimationFrame(loop);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (visible && !document.hidden && !paused) frame=requestAnimationFrame(loop);
    control.title=paused?'Play animation':'Pause animation';
    control.setAttribute('aria-label',control.title);
    control.classList.toggle('still',paused);
  }
  control.hidden=false;
  control.addEventListener('click',()=>{paused=!paused;sync()});
  reduced.addEventListener('change',()=>{paused=reduced.matches;sync()});
  canvas.addEventListener('pointermove',e=>{
    if (e.pointerType !== 'mouse' || paused) return;
    dx=(e.offsetX/canvas.clientWidth-.5)*.53;
    dy=(e.offsetY/canvas.clientHeight-.5)*.43;
  });
  canvas.addEventListener('pointerleave',()=>{dx=dy=0});
  document.addEventListener('visibilitychange',sync);
  canvas.addEventListener('webglcontextlost',()=>{paused=true; sync();fallback()});
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
  resize();
  sync();
})();
