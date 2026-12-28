/* ProUI fx: gradient field. WebGL, no library.
   data-xfx-field  mesh    soft colours that flow into each other: heroes, app backgrounds
                   beam    a cone of light from above: dark widgets, launches
                   corner  one light coming from a corner, grainy: cards with a number
                   silk    folds, like cloth: beauty, fashion, calm products
                   aurora  curtains of light: night, music, sleep
                   orb     one glowing ball with a rim: assistants, one thing in the middle
                   horizon a planet's edge at sunrise: the end of a page, a sign-in
                   smoke   dark with colour inside it: behind glass
                   dawn    a wide sky from one colour to another, never grey in the middle
   data-colors     three to five, darkest or ground first · data-seed another picture · data-speed 0 to 2 · data-grain 0 to 1
   data-still      one frame · data-at "x y" where the light is, 0 to 1
   xfxField(el).png(w, h) gives a data URL · .set({ colors, seed }) changes it, smoothly when the colours change */
(() => {
  const KINDS = ['mesh', 'beam', 'corner', 'silk', 'aurora', 'orb', 'horizon', 'smoke', 'dawn'], VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;uniform vec2 R,A;uniform float T,S,G;uniform int K,N;uniform vec3 C[5];
  /* the colours arrive already in OKLab: mixing there keeps the middle clean, no grey between orange and blue */
  vec3 rgb(vec3 c){float l=c.x+.3963377774*c.y+.2158037573*c.z,m=c.x-.1055613458*c.y-.0638541728*c.z,s=c.x-.0894841775*c.y-1.291485548*c.z;l*=l*l;m*=m*m;s*=s*s;vec3 o=vec3(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s);o=max(o,0.);return mix(12.92*o,1.055*pow(o,vec3(1./2.4))-.055,step(.0031308,o));}
  float h(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return v;}
  vec3 col(int i){return i==0?C[0]:i==1?C[1]:i==2?C[2]:i==3?C[3]:C[4];}
  vec3 ramp(float t){float k=clamp(t,0.,1.)*float(N-1);int i=int(min(floor(k),float(N-2)));float f=k-float(i);return mix(col(i),col(i+1),f*f*(3.-2.*f));}
  void main(){vec2 u=gl_FragCoord.xy/R;float asp=R.x/R.y,t=T,e=S*17.3;vec2 p=vec2(u.x*asp,u.y),at=vec2(A.x*asp,1.-A.y),d=p-at;vec3 c=C[0];
   if(K==0){vec2 w=vec2(n(p*1.1+e+t*.05),n(p*1.1-e-t*.04))-.5;vec2 q=p+w*.7;float W=.0001;c=vec3(0.);for(int i=0;i<5;i++){if(i>=N)break;float f=float(i),a=f*2.4+e;vec2 o=vec2((.5+.47*cos(a+t*.05*(1.+f*.2)))*asp,.5+.46*sin(a*1.7-t*.04));vec2 z=(q-o)/vec2(max(asp*.62,.62),.62);float g=exp(-dot(z,z)*4.6);c+=col(i)*g;W+=g;}c/=W;c.yz*=1.08;}
   if(K==1){float y=1.-u.y,sp=.05+y*.42,x=(u.x-A.x)*asp,wob=(n(vec2(x*2.+e,t*.12))-.5)*.05*y;float a=exp(-pow(x/(sp*1.9),2.))*.62;for(int i=0;i<2;i++){float o=(float(i)*2.-1.)*(.07+.3*y)+wob;a+=exp(-pow((x-o)/(sp*.62+.03),2.))*.5;}float fall=exp(-y*2.1)*(.9+.3*n(vec2(x*7.+e,y*1.5-t*.1)));float v=a*fall+.3*exp(-length(vec2(x*.7,y))*2.4);c=ramp(v*.92);}
   if(K==2){float r=length(d/vec2(max(asp,.8)*.86,1.05))+(n(p*1.7+e+t*.05)-.5)*.3;c=ramp(1.06-r*.94);}
   if(K==3){vec2 q=mat2(.86,.5,-.5,.86)*(p-.5)*2.6+e;for(int i=1;i<6;i++){float f=float(i);q.x+=.62/f*sin(f*1.15*q.y+t*.11+f*1.7);q.y+=.5/f*cos(f*1.05*q.x-t*.09+f*2.3);}float w=q.x*2.7+q.y*1.5,s=.5+.5*sin(w),l=.5+.5*cos(w+.6),b=.5+.5*sin(q.y*.8+q.x*.35+1.);c=ramp(.04+.62*s*(.5+.5*b)+.46*l*l*b);}
   if(K==4){float v=0.;for(int i=0;i<3;i++){float f=float(i),b=.34+.17*f+.16*(n(vec2(p.x*1.4+e+f*7.,t*.07))-.5)+.1*sin(p.x*2.6+f*2.+t*.1);float up=u.y-b,ray=.55+.45*n(vec2(p.x*13.+f*31.,t*.22+f));v+=(up>0.?exp(-up*(3.4+f)):exp(up*26.))*ray*(.62-.12*f);}c=ramp(v*.92);}
   if(K==5){float r=length(d),o=.32,w=(n(p*3.+e+t*.12)-.5)*.05;float in1=smoothstep(o+.004,o-.004,r+w*.0);float rim=exp(-abs(r-o)*26.)*(.55+.45*dot(normalize(d+.0001),normalize(vec2(.4,.9)))),core=(1.-smoothstep(0.,o,length(d-vec2(-.06,-.1))+w*2.));float glow=exp(-max(r-o,0.)*5.2)*.42;c=ramp(max(in1*(.24+core*.55+fb(p*3.4+e+t*.09)*.24)+rim*.5,glow));}
   if(K==6){float r=length(vec2((u.x-A.x)*asp*.62,u.y+1.62)),o=2.02,up=r-o;float l=exp(-pow((u.x-A.x)*asp*1.25,2.));float v=up>0.?exp(-up*(6.5-3.*l))*(.4+.62*l):exp(up*90.)*(.5+.5*l);v+=.12*exp(-up*up*9.)*step(0.,up);c=mix(C[0],ramp(v),smoothstep(0.,.08,v));}
   if(K==7){vec2 q=p*1.35+e;q+=vec2(fb(q*1.2+t*.05),fb(q*1.2+8.-t*.05))*1.15;float v=n(q*1.5)*.62+fb(q*1.3)*.38;v=smoothstep(.44,1.2,v+.36*exp(-dot(d,d)*2.2));c=ramp(v);}
   if(K==8){float v=u.y+(n(vec2(p.x*1.1+e,u.y*1.3+t*.03))-.5)*.42+.16*exp(-dot(d,d)*3.);c=ramp(1.-v);}
   vec3 o=rgb(c);float g=h(gl_FragCoord.xy+fract(S)*91.)+h(gl_FragCoord.yx*1.3+7.)-1.;o+=g*(.006+G*.085*(.35+.65*(1.-dot(o,vec3(.3,.6,.1)))));gl_FragColor=vec4(o,1.);}`;
  const still = matchMedia('(prefers-reduced-motion: reduce)'), px = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const lab = (css) => { px.clearRect(0, 0, 1, 1); px.fillStyle = css; px.fillRect(0, 0, 1, 1); const [r, g, b] = [...px.getImageData(0, 0, 1, 1).data].map((v) => v / 255).map((v) => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
  function field(el) {
    if (el.field) return el.field; const o = el.dataset, cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); let names = [], cur, to;
    const read = () => { names = (o.colors || '#0b0a14 #3a2580 #7b4bd8 #e98f6a').trim().split(/\s+/).slice(0, 5); names.forEach((c, i) => el.style.setProperty(`--f${i}`, c)); to = Array.from({ length: 5 }, (_, i) => lab(names[Math.min(i, names.length - 1)])).flat(); cur ||= [...to]; }; read();
    const gl = cv.getContext('webgl', { antialias: false, powerPreference: 'low-power', preserveDrawingBuffer: 'keep' in o }); if (!gl) return null;
    const pr = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.warn('gradient-field', gl.getShaderInfoLog(x)); return null; } gl.attachShader(pr, x); } gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const U = Object.fromEntries(['R', 'A', 'T', 'S', 'G', 'K', 'N', 'C'].map((k) => [k, gl.getUniformLocation(pr, k)])), kind = () => Math.max(0, KINDS.indexOf(o.xfxField)), AT = ['.6 .3', '.5 0', '1 0', '.5 .5', '.5 .5', '.5 .5', '.5 0', '.6 .4', '.7 .1']; let T = 20 + (+o.seed || 1) * 3, seen = false, raf = 0, last = 0;
    const draw = (W = cv.width, H = cv.height) => { gl.viewport(0, 0, W, H); const [x, y] = (o.at || AT[kind()]).split(' ').map(Number); gl.uniform2f(U.R, W, H); gl.uniform2f(U.A, x, y); gl.uniform1f(U.T, T); gl.uniform1f(U.S, (+o.seed || 1) * .371); gl.uniform1f(U.G, o.grain === undefined ? .25 : +o.grain); gl.uniform1i(U.K, kind()); gl.uniform1i(U.N, names.length); gl.uniform3fv(U.C, cur); gl.drawArrays(gl.TRIANGLES, 0, 3); el.dispatchEvent(new Event('xfx:draw')); };
    const size = () => { const d = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(el.clientWidth * d), h = Math.round(el.clientHeight * d); if (w && h && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; draw(); } };
    const loop = (now) => { raf = 0; if (!seen || document.hidden) return; if (now - last > 32) { const dt = Math.min(.06, (now - last) / 1000); last = now; const moving = !still.matches && !('still' in o); if (moving) T += dt * (o.speed === undefined ? 1 : +o.speed); let far = 0; for (let i = 0; i < 15; i++) { const x = to[i] - cur[i]; far = Math.max(far, Math.abs(x)); cur[i] += still.matches ? x : x * .09; } draw(); if (!moving && far < .001) return; } raf = requestAnimationFrame(loop); }, go = () => { if (!raf && seen) raf = requestAnimationFrame(loop); };
    el.prepend(cv); size(); el.classList.add('is-on'); new ResizeObserver(size).observe(el); new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); }).observe(el); document.addEventListener('visibilitychange', go); cv.addEventListener('webglcontextlost', () => { el.classList.remove('is-on'); seen = false; });
    return (el.field = { canvas: cv, draw, set(k) { Object.assign(o, k); if (k.colors) read(); if (raf) return; if ('still' in o && !k.colors) draw(); go(); }, png(w, h) { const A = cv.width, B = cv.height; cur = [...to]; cv.width = w; cv.height = h; draw(w, h); const url = cv.toDataURL('image/png'); cv.width = A; cv.height = B; draw(); return url; } });
  }
  window.xfxField = field; xfxField.kinds = KINDS; document.querySelectorAll('[data-xfx-field]').forEach(field);
})();
