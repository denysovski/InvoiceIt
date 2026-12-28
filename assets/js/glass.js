// Two panes of real glass on a client card. Every client has a light of its own: one of five kinds, with a place, a size and two
// colours near the accent, all worked out from the client's id, so it is random but stays the same. One WebGL context draws it and the panes over it, then the
// picture is copied into the canvas of the card, so thirty cards cost one context and nothing runs while nobody looks.
// The rim of a pane is a rounded slope: its angle bends the ray by Snell's law (1.5) and splits a little colour, the middle is flat.
// Without WebGL the panes stay as dash.css draws them: a glow behind frosted panels.
const FS = `#version 300 es
precision highp float;out vec4 O;uniform vec2 R;uniform float D,L;uniform vec3 C,E;uniform vec4 P;uniform int K;uniform vec4 B[2];uniform float Q;
float box(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
// the light behind: a glow from below and something in it that glass can bend. P: four random numbers, K: which kind
vec3 room(vec2 p){float w=R.x,y=R.y-p.y,up=smoothstep(215.,45.,y);
 vec2 a=vec2(w*(.08+.84*P.x),-14.),q=vec2(p.x,y);float d1=length((q-a)/vec2(w*(.4+.24*P.y),104.+44.*P.z)),d2=length((q-vec2(w*fract(P.x+.38+.24*P.w),26.*P.y))/vec2(w*(.2+.16*P.w),62.+34.*P.x));
 float g=(exp(-d1*d1)*1.02+exp(-d2*d2)*.82)*up,f=.5,e=0.,t=P.y*6.283;
 if(K==0){float x=dot(q,vec2(.03+.016*P.z,(P.w-.5)*.03))+sin(y*.013+t)*.9+t;f=.5+.5*sin(x);e=pow(f,6.);}
 if(K==1){f=.18;for(int i=0;i<3;i++){float n=float(i);vec2 c=vec2(w*fract(P.x+n*.37+.1*P.z),6.+74.*fract(P.w+n*.41));float s=30.+44.*fract(P.y+n*.53),l=length(q-c);f+=.62*smoothstep(s,s*.72,l)*(.45+.55*(1.-l/s));e+=.7*exp(-pow((l-s*.34)/(s*.5),2.))*step(l,s);}g=max(g,up*.34*smoothstep(150.,20.,y));}
 if(K==2){vec2 c=vec2(w*(.1+.8*P.z),-46.);float an=atan(q.x-c.x,q.y-c.y),l=length(q-c);f=.5+.5*sin(an*(7.+6.*P.w)+t);f=f*f;e=pow(f,3.)*smoothstep(260.,60.,l);g=max(g,up*.62*exp(-pow(l/170.,2.)));}
 if(K==3){float v=y+13.*sin(p.x*(.014+.012*P.z)+t)+7.*sin(p.x*.041+t*2.);f=.5+.5*cos(v*(.062+.03*P.w));f*=smoothstep(190.,20.,v);e=pow(f,5.);g=max(g,up*.6*exp(-pow(v/118.,2.)));}
 if(K==4){vec2 c=vec2(w*(.18+.64*P.x),-168.-60.*P.z);float l=length(q-c)-(236.+58.*P.z+22.*P.w);f=l<0.?.22+.78*exp(l*.03):exp(-l*.045);e=exp(-pow(l/11.,2.))*(.35+.65*exp(-pow((p.x-c.x)/(w*.3),2.)));g=max(g*.55,up*(l<0.?.5*exp(l*.02):.62*exp(-l*.03)));}
 vec3 col=mix(C,E,smoothstep(.12,.88,p.x/w+.22*sin(y*.02+t)));
 return vec3(.0066,.0066,.0075)+col*g*(.4+.48*min(f,1.2))+(col*.5+vec3(.16)*L)*min(e,1.)*g*.46;}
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
  U = Object.fromEntries(['R', 'D', 'L', 'C', 'E', 'P', 'K', 'B', 'Q'].map((k) => [k, gl.getUniformLocation(pr, k)]));
  cv.addEventListener('webglcontextlost', () => { gl = null; });
  return true;
}
const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
// four numbers between 0 and 1 from any text, the same ones every time
function dice(text) {
  let h = 2166136261;
  for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return Array.from({ length: 6 }, () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; });
}
// the accent with its hue moved; a grey accent stays grey
function turned(hex, deg) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), max = Math.max(r, g, b), d = max - Math.min(r, g, b), l = max - d / 2, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  const h = (d ? (max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 0) + deg, a = s * Math.min(l, 1 - l), f = (n) => { const k = (((n + h / 30) % 12) + 12) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return [f(0), f(8), f(4)];
}
const tone = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), max = Math.max(r, g, b), d = max - Math.min(r, g, b) || 1; return ((max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 + 360) % 360; };
function paint(card, { rnd, kind }) {
  const panes = [...card.querySelectorAll('[data-pane]')];
  if (panes.length !== 2 || !card.clientWidth || !start()) return;
  const W = card.clientWidth, H = card.clientHeight, D = Math.min(devicePixelRatio || 1, 2), w = Math.round(W * D), h = Math.round(H * D);
  let to = card.querySelector('canvas.cl-glass');
  if (!to) { to = document.createElement('canvas'); to.className = 'cl-glass'; to.setAttribute('aria-hidden', 'true'); card.prepend(to); }
  // two colours on the same side of the accent or across it; each is dimmed until white words on the glass can be read
  const hex = getComputedStyle(document.documentElement).getPropertyValue('--orange').trim(), home = tone(hex), hue = -52 + 104 * rnd[4], step = (rnd[5] < 0.5 ? -1 : 1) * (18 + 26 * rnd[3]);
  // dark yellow turns to mud, so a hue that would land there goes to the other side of the accent
  const muddy = (deg) => { const h = (((home + deg) % 360) + 360) % 360; return h > 38 && h < 105 && !(home > 38 && home < 105); };
  const safe = (deg) => { const c = turned(hex, muddy(deg) ? -deg * 0.9 : Math.max(-68, Math.min(58, deg))).map(linear), dim = Math.min(1, 0.25 / (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2])); return c.map((v) => v * dim); };
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  gl.viewport(0, 0, w, h);
  gl.uniform2f(U.R, W, H); gl.uniform1f(U.D, D); gl.uniform1f(U.L, 0.8);
  gl.uniform3fv(U.C, safe(hue)); gl.uniform3fv(U.E, safe(hue + step)); gl.uniform4f(U.P, rnd[0], rnd[1], rnd[2], rnd[3]); gl.uniform1i(U.K, kind);
  const at = (el) => { let x = 0, y = 0; for (let n = el; n && n !== card; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } return [x + el.offsetWidth / 2, y + el.offsetHeight / 2, el.offsetWidth / 2, el.offsetHeight / 2]; };
  gl.uniform4fv(U.B, panes.flatMap(at)); gl.uniform1f(U.Q, parseFloat(getComputedStyle(panes[0]).borderTopLeftRadius) || 16);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  to.width = w; to.height = h; to.getContext('2d').drawImage(cv, 0, 0);
  card.classList.add('has-glass');
}
let seen, sized;
export function glassCards(cards) {
  seen?.disconnect(); sized?.disconnect();
  // neighbours never get the same kind
  let last = -1;
  const seeds = new Map(cards.map((c, i) => { const rnd = dice(c.dataset.seed || i); let kind = Math.floor(rnd[5] * 7919) % 5; if (kind === last) kind = (kind + 1 + Math.floor(rnd[0] * 4)) % 5; last = kind; return [c, { rnd, kind }]; }));
  sized = new ResizeObserver((es) => es.forEach((e) => paint(e.target, seeds.get(e.target))));
  // drawn when it comes near the screen, and again only when its size changes
  seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { seen.unobserve(e.target); sized.observe(e.target); } }), { rootMargin: '300px' });
  cards.forEach((c) => seen.observe(c));
}
