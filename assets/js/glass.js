// Two panes of real glass on a client card. One WebGL context draws a warm light with folds in it and the panes over it, then the
// picture is copied into the canvas of the card, so thirty cards cost one context and nothing runs while nobody looks.
// The rim of a pane is a rounded slope: its angle bends the ray by Snell's law (1.5) and splits a little colour, the middle is flat.
// Without WebGL the panes stay as dash.css draws them: a glow behind frosted panels.
const FS = `#version 300 es
precision highp float;out vec4 O;uniform vec2 R;uniform float D,S,L;uniform vec3 C;uniform vec4 B[2];uniform float Q;
float box(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
// the light behind: a glow from below with bright folds, so there is something to bend
vec3 room(vec2 p){float w=R.x;vec2 a=vec2(w*(.16+.5*S),R.y+18.),b=vec2(w*(.98-.42*S),R.y-34.);
 float g=exp(-pow(length((p-a)/vec2(w*.52,118.)),2.))*1.05+exp(-pow(length((p-b)/vec2(w*.26,74.)),2.))*.9;
 float x=p.x*.036+p.y*.012+sin(p.y*.012+S*9.)*.8+S*21.,f=.5+.5*sin(x),e=pow(f,6.);
 float up=smoothstep(R.y-215.,R.y-40.,p.y);g*=up;
 return vec3(.0066,.0066,.0075)+C*g*(.42+.44*f)+(C*.5+vec3(.16)*L)*e*g*.42;}
vec3 soft(vec2 p,float r){vec3 c=vec3(0.);float n=0.;for(int i=0;i<16;i++){float f=float(i)+.5,q=sqrt(f/16.),a=f*2.399963,k=1.-q*.5;c+=room(p+vec2(cos(a),sin(a))*q*r)*k;n+=k;}return c/n;}
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y*D-gl_FragCoord.y)/D;vec3 c=room(p);vec2 l=normalize(vec2(-.55,-.84));
 for(int i=0;i<2;i++){vec2 q=p-B[i].xy;float d=box(q,B[i].zw,Q);
  if(d>0.){c*=1.-.42*exp(-max(box(q-vec2(0.,7.),B[i].zw,Q),0.)/9.);continue;}
  vec2 e=vec2(.6,0.);vec2 n=normalize(vec2(box(q+e.xy,B[i].zw,Q)-box(q-e.xy,B[i].zw,Q),box(q+e.yx,B[i].zw,Q)-box(q-e.yx,B[i].zw,Q))+1e-5);
  float k=clamp(1.+d/17.,0.,1.),t=max(1.-pow(k,2.4),1e-4),hh=pow(t,.4),a=atan(pow(k,1.5)/max(pow(t,.6),.03)),s=tan(a-asin(sin(a)/1.5))*(5.+25.*hh);
  vec3 g=vec3(soft(p-n*s*.93,4.5).r,soft(p-n*s,4.5).g,soft(p-n*s*1.08,4.5).b);
  g=mix(g,vec3(.012,.011,.014),.36);g+=vec3(.012);
  float li=dot(n,l),rim=smoothstep(1.7,.35,-d),in1=smoothstep(12.,0.,-d);
  g+=vec3(1.,.97,.94)*(rim*(.62*pow(max(li,0.),2.2)+.3*pow(max(-li,0.),3.)+.045)+in1*in1*(.05*max(li,0.)+.035*max(-li,0.)));
  c=mix(c,g,smoothstep(.7,-.7,d));}
 c=mix(12.92*c,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c+=(h1(gl_FragCoord.xy)-.5)*.01;O=vec4(c,1.);}`;
let gl, U, cv, dead = false;
function start() {
  if (gl || dead) return !!gl;
  cv = document.createElement('canvas');
  gl = cv.getContext('webgl2', { antialias: false, powerPreference: 'low-power', preserveDrawingBuffer: true });
  if (!gl) { dead = true; return false; }
  const pr = gl.createProgram();
  for (const [k, s] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FS]]) {
    const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x);
    if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.warn('glass', gl.getShaderInfoLog(x)); dead = true; gl = null; return false; }
    gl.attachShader(pr, x);
  }
  gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  U = Object.fromEntries(['R', 'D', 'S', 'L', 'C', 'B', 'Q'].map((k) => [k, gl.getUniformLocation(pr, k)]));
  cv.addEventListener('webglcontextlost', () => { gl = null; });
  return true;
}
const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
function paint(card, seed) {
  const panes = [...card.querySelectorAll('[data-pane]')];
  if (panes.length !== 2 || !card.clientWidth || !start()) return;
  const W = card.clientWidth, H = card.clientHeight, D = Math.min(devicePixelRatio || 1, 2), w = Math.round(W * D), h = Math.round(H * D);
  let to = card.querySelector('canvas.cl-glass');
  if (!to) { to = document.createElement('canvas'); to.className = 'cl-glass'; to.setAttribute('aria-hidden', 'true'); card.prepend(to); }
  // a light colour is dimmed until white words on the glass can be read
  const hex = getComputedStyle(document.documentElement).getPropertyValue('--orange').trim(), c = [1, 3, 5].map((i) => linear(parseInt(hex.slice(i, i + 2), 16) / 255)), lum = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2], dim = Math.min(1, 0.27 / lum);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  gl.viewport(0, 0, w, h);
  gl.uniform2f(U.R, W, H); gl.uniform1f(U.D, D); gl.uniform1f(U.S, seed); gl.uniform1f(U.L, dim); gl.uniform3fv(U.C, c.map((v) => v * dim));
  const at = (el) => { let x = 0, y = 0; for (let n = el; n && n !== card; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return [x + el.offsetWidth / 2, y + el.offsetHeight / 2, el.offsetWidth / 2, el.offsetHeight / 2]; };
  gl.uniform4fv(U.B, panes.flatMap(at)); gl.uniform1f(U.Q, parseFloat(getComputedStyle(panes[0]).borderTopLeftRadius) || 16);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  to.width = w; to.height = h; to.getContext('2d').drawImage(cv, 0, 0);
  card.classList.add('has-glass');
}
let seen, sized;
export function glassCards(cards) {
  seen?.disconnect(); sized?.disconnect();
  const seeds = new Map(cards.map((c, i) => [c, (i * 0.618) % 1]));
  sized = new ResizeObserver((es) => es.forEach((e) => paint(e.target, seeds.get(e.target))));
  // drawn when it comes near the screen, and again only when its size changes
  seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { seen.unobserve(e.target); sized.observe(e.target); } }), { rootMargin: '300px' });
  cards.forEach((c) => seen.observe(c));
}
