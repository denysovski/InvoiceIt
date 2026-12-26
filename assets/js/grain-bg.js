// Glowing orange glass strips on black, with film grain, drawn in WebGL. Written for InvoiceIt in the spirit of the
// React Bits "Grainient" and "Silk" backgrounds, without React: one quad, one fragment shader.
// Renders at reduced resolution, caps at 30 fps, pauses off screen, and draws one still frame when the
// visitor prefers reduced motion.
// The first frame also exists as a small picture in site.css (tools/poster.py makes it), so the glow is there with the first
// paint of the page. The drawing starts from that very frame and fades in over it, which nobody sees.
const FRAG = `
precision mediump float;
uniform vec2 u_res;
uniform float u_t;
uniform vec2 u_m;
uniform float u_mode;
uniform float u_cols;
float hash(float n){ return fract(sin(n) * 43758.5453); }
float hash2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash2(i), hash2(i+vec2(1,0)), u.x), mix(hash2(i+vec2(0,1)), hash2(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
void main(){
  vec2 uv = gl_FragCoord.xy / u_res;
  float t = u_t * 0.18;
  // glass columns: each strip has its own flame height and drift
  float cols = u_cols;
  float ci = floor(uv.x * cols);
  float cx = fract(uv.x * cols);
  float off = 0.18 + 0.22 * hash(ci * 7.1) + 0.06 * sin(t * (0.6 + hash(ci) * 0.8) + ci);
  off += u_m.x * 0.04 * (ci / cols - 0.5);
  float warp = fbm(vec2(uv.x * 3.0 + ci * 0.37, uv.y * 2.2 - t * 0.6)) * 0.32;
  float h = uv.y - warp;
  float flame = smoothstep(off + 0.42, off - 0.05, h);
  flame *= 0.55 + 0.45 * fbm(vec2(ci * 1.7, uv.y * 3.0 - t));
  if (u_mode > 0.5) flame *= smoothstep(0.62, 0.05, uv.y);
  vec3 c0 = vec3(0.0, 0.0, 0.0);
  vec3 c1 = vec3(0.42, 0.10, 0.02);
  vec3 c2 = vec3(1.0, 0.45, 0.16);
  vec3 c3 = vec3(1.0, 0.86, 0.74);
  vec3 col = mix(c0, c1, smoothstep(0.0, 0.35, flame));
  col = mix(col, c2, smoothstep(0.3, 0.75, flame));
  col = mix(col, c3, smoothstep(0.78, 1.05, flame) * 0.8);
  // seams between the strips and a soft highlight on their left edge
  col *= 0.82 + 0.18 * smoothstep(0.0, 0.08, cx) * smoothstep(1.0, 0.92, cx);
  col += vec3(1.0, 0.6, 0.35) * 0.05 * smoothstep(0.1, 0.0, cx) * flame;
  float g = hash2(gl_FragCoord.xy + fract(u_t * 7.0) * 91.0) - 0.5;
  col += g * 0.04;
  gl_FragColor = vec4(col, 1.0);
}`;
const VERT = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }';

export function grainBackground(canvas, mode = 0) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) { canvas.classList.add('no-gl'); return () => {}; }
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  // the driver compiles in the background where it can, so the page never waits for it
  const par = gl.getExtension('KHR_parallel_shader_compile');
  let raf = 0;
  const ready = () => { if (par && !gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR)) { raf = requestAnimationFrame(ready); return; } start(); };
  const start = () => {
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.classList.add('no-gl'); return; }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, 'u_res'), uT = gl.getUniformLocation(prog, 'u_t'), uM = gl.getUniformLocation(prog, 'u_m'), uMode = gl.getUniformLocation(prog, 'u_mode'), uCols = gl.getUniformLocation(prog, 'u_cols'), wide = matchMedia('(min-width: 900px)');
    const scale = 0.5;
    let w = 0, h = 0, t0 = 0, last = 0, visible = true, mx = 0, my = 0, tx = 0, ty = 0;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const size = () => {
      const r = canvas.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width * scale)); h = Math.max(1, Math.round(r.height * scale));
      canvas.width = w; canvas.height = h;
      gl.viewport(0, 0, w, h);
    };
    const draw = (time) => {
      mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uT, time / 1000 + 20);
      gl.uniform1f(uCols, wide.matches ? 14 : 7);
      gl.uniform2f(uM, mx, my);
      gl.uniform1f(uMode, mode);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = (time) => {
      raf = requestAnimationFrame(loop);
      if (!visible || time - last < 33) return;
      last = time;
      draw(time - t0);
    };
    size();
    addEventListener('resize', size);
    addEventListener('pointermove', (e) => { tx = (e.clientX / innerWidth) * 2 - 1; ty = -((e.clientY / innerHeight) * 2 - 1); }, { passive: true });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
    draw(0);
    if (!still) raf = requestAnimationFrame((time) => { t0 = time; loop(time); });
    canvas.classList.add('on');
  };
  ready();
  return () => cancelAnimationFrame(raf);
}
