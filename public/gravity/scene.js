// gravity page scene: one WebGL2 full-screen triangle, bent-ray march, palette-quantised.
// File tiles are DOM (10 elements) so labels stay crisp and there is still only one canvas.
const box = document.getElementById('scene')
const cv = box.querySelector('canvas')
const tiles = [...box.querySelectorAll('.tile')]
const btn = box.querySelector('.pp')
const w = +getComputedStyle(box).getPropertyValue('--w') || .75 // hole width / screen width
const K = 1.094 // hole width in shader units
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const phone = matchMedia('(max-width: 700px), (pointer: coarse)').matches

const VS = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`

const FS = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uS; uniform float uT; uniform int uSteps;
out vec4 o;
const vec3 SPACE=vec3(13.,17.,23.)/255., DEEP=vec3(120.,82.,238.)/255., VIO=vec3(138.,92.,245.)/255.,
           LIGHT=vec3(168.,130.,255.)/255., GOLD=vec3(255.,167.,11.)/255.;
const float RIN=2.4, ROUT=4.8, D=11.;
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*uRes)/uS;
  float el=.26, az=0.; // fixed view: the text path below is drawn for this angle
  vec3 ro=D*vec3(sin(az)*cos(el), sin(el), -cos(az)*cos(el));
  vec3 w=-normalize(ro), u=normalize(cross(vec3(0,1,0),w)), v=cross(w,u);
  vec3 d=normalize(uv.x*u+uv.y*v+w*1.), p=ro;
  vec3 L=cross(p,d); float h2=dot(L,L);
  float minr=99.; int res=0; vec3 hit=vec3(0.);
  for(int i=0;i<200;i++){
    if(i>=uSteps)break;
    float r=length(p);
    minr=min(minr,r);
    if(r<1.){res=1;break;}
    if(r>14.&&dot(p,d)>0.)break;
    float dt=.03+.06*r;
    d-=1.5*h2*p/(r*r*r*r*r)*dt; // not renormalised: keeps the shadow at 2.6 rs
    vec3 q=p+d*dt;
    if(p.y*q.y<0.){
      vec3 c=mix(p,q,p.y/(p.y-q.y));
      float rr=length(c.xz);
      if(rr>RIN&&rr<ROUT){res=2;hit=c;break;}
    }
    p=q;
  }
  vec3 col=SPACE;
  if(res==2){
    float rr=length(hit.xz), k=(rr-RIN)/(ROUT-RIN);
    float ph=atan(hit.z,hit.x)-uT*.5;
    float b=mod(floor(k*4.)+step(.5,fract(ph*.7958)),3.);
    col=b<.5?VIO:(b<1.5?DEEP:LIGHT);
    if(fract(k*4.)<.06&&k>.2) col=SPACE;
  } else if(res==0 && minr<2.0) col=GOLD;
  float a=(res==0&&minr>=2.0)?0.:1.; // empty sky see-through: page stars show, hole and rings stay opaque
  o=vec4(col*a,a);
}`

let gl, prog, loc, ready = false, raf = 0
let playing = !still, vis = true, t = still ? 6.3 : 0
const small = box.clientWidth * box.clientHeight < 4e5 // small box: full sharpness is cheap
let maxScale = Math.min(devicePixelRatio || 1, small ? 2 : phone ? 1 : 1.5), scale = small ? maxScale : phone && !still ? .6 : 1, minScale = .5
const steps = phone ? 72 : 120
let W = 1, H = 1

function compile(type, src) {
  const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s
}
function setup() {
  gl = cv.getContext('webgl2', { antialias: false, alpha: true, powerPreference: 'low-power' })
  if (!gl) return false
  prog = gl.createProgram()
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS))
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS))
  gl.linkProgram(prog)
  loc = Object.fromEntries(['uRes', 'uS', 'uT', 'uSteps'].map((n) => [n, gl.getUniformLocation(prog, n)]))
  ready = false
  const par = gl.getExtension('KHR_parallel_shader_compile')
  const poll = () => {
    if (par && !gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR)) return requestAnimationFrame(poll)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return console.warn('gravity: shader failed', gl.getProgramInfoLog(prog))
    gl.useProgram(prog); ready = true; size(); frame(); kick()
  }
  poll()
  return true
}

function size() {
  W = box.clientWidth; H = box.clientHeight
  cv.width = Math.max(2, Math.round(W * scale)); cv.height = Math.max(2, Math.round(H * scale))
  if (gl) gl.viewport(0, 0, cv.width, cv.height)
}

function place() {
  const R = w * W / K / 2, wide = W / (2 * R) - 1
  tiles.forEach((el, i) => {
    const s = (t / 18 + i / tiles.length) % 1
    const rad = R * (.6 * (1 - s) ** 1.4 + .4) // R at start (box edge), ends on the gold ring (~.43R)
    const th = i * 2.4 + 6 * s * s + .3
    const sq = .45 + .55 * s * s // orbit starts flat like the disk, ends round
    const x = W / 2 + rad * Math.cos(th) * (1 + wide * (1 - s)), y = H / 2 + rad * Math.sin(th) * sq
    const sc = Math.min(1, w * W / 900) * (el.classList.contains('tile--a') ? 1.1 : 1.3) * (1 - s) ** .8 * (1 + .12 * s)
    el.style.opacity = s < .1 ? s / .1 : s > .92 ? (1 - s) / .08 : 1
    el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) scale(${sc},${sc * (1 - .5 * s ** 3)})`
  })
}

function frame() {
  if (ready) {
    gl.uniform2f(loc.uRes, cv.width, cv.height)
    gl.uniform1f(loc.uS, w * W / K * cv.width / W)
    gl.uniform1f(loc.uT, t)
    gl.uniform1i(loc.uSteps, steps)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    box.classList.add('gl')
  }
  place()
}

// resolution adapts: start low on phones, climb only while frames hold; stop climbing after one slow spell
let acc = 0, n = 0, last = 0
function loop(now) {
  raf = 0
  if (!run()) return
  const dt = last ? Math.min(now - last, 100) : 16
  last = now; t += dt / 1000
  acc += dt; n++
  if (n === 24) {
    const avg = acc / n; acc = n = 0
    if (avg > 30 && scale > minScale) { scale = Math.max(minScale, scale * .8); maxScale = Math.min(maxScale, scale * 1.25); size() }
    else if (avg < 20 && scale < maxScale) { scale = Math.min(maxScale, scale * 1.2); size() }
  }
  frame()
  raf = requestAnimationFrame(loop)
}
const run = () => playing && vis && !document.hidden && !still
function kick() { if (!raf && run()) { last = 0; raf = requestAnimationFrame(loop) } }

new IntersectionObserver(([e]) => { vis = e.isIntersecting; kick() }).observe(box)
document.addEventListener('visibilitychange', kick)
new ResizeObserver(() => { size(); if (!run()) frame() }).observe(box)

btn.hidden = still
btn.addEventListener('click', () => {
  playing = !playing
  btn.setAttribute('aria-pressed', !playing)
  btn.setAttribute('aria-label', playing ? 'Pause motion' : 'Play motion')
  kick()
})

cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); ready = false; box.classList.remove('gl') })
cv.addEventListener('webglcontextrestored', setup)

box.classList.add('live')
setup() || place() // no WebGL: tiles still fall over the SVG fallback
if (!gl) kick()
