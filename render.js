/* WebGL drawing of the endoscopic view. Vertex layout (13 floats): position, normal, colour, movement, shine. */
(function () {
  const { add, sub, mul, dot, cross, norm } = Airway.V;

  const VS = `
attribute vec3 aPos; attribute vec3 aNrm; attribute vec3 aCol; attribute vec3 aMove; attribute float aSpec;
uniform mat4 uVP; uniform float uCollapse;
varying vec3 vW; varying vec3 vN; varying vec3 vC; varying float vS;
void main(){ vec3 p = aPos + aMove*uCollapse; vW = p; vN = aNrm; vC = aCol; vS = aSpec; gl_Position = uVP*vec4(p,1.0); }`;

  const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 uCam; uniform float uAlpha; uniform float uFlat; uniform float uExpo;
varying vec3 vW; varying vec3 vN; varying vec3 vC; varying float vS;
float hash(vec3 p){ p = fract(p*0.3183099+0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){ vec3 i=floor(x); vec3 f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
void main(){
  vec3 V = uCam - vW; float d = length(V); vec3 L = V/d;
  if (uFlat > 0.5) {
    float e = abs(dot(normalize(vN), L));
    gl_FragColor = vec4(vC*(0.5+0.5*e), uAlpha*(0.6+0.4*(1.0-e)));
    return;
  }
  vec3 p = vW*10.0;
  vec3 bump = vec3(noise(p), noise(p+7.3), noise(p+13.1)) - 0.5;
  vec3 N = normalize(normalize(vN) + bump*0.2);
  float nl = dot(N, L); if (nl < 0.0) nl = -nl*0.3;
  float att = 1.0/(1.0 + 0.26*d*d);
  float fine = 1.0 - smoothstep(0.0, 0.022, abs(noise(vW*5.5 + noise(vW*2.2)*2.0) - 0.5));
  float vessel = fine * smoothstep(0.45, 0.7, noise(vW*1.4));
  vec3 base = mix(vC, vC*vec3(0.88,0.52,0.52), vessel*0.45);
  base = mix(base, base*vec3(1.04,0.92,0.92), noise(vW*3.1));
  vec3 col = base*base*(0.07 + att*(0.18 + 1.5*nl)) + base*0.015;
  float spec = pow(clamp(dot(N,L),0.0,1.0), 70.0) * (0.15 + 1.6*smoothstep(0.55,0.85,noise(vW*15.0)));
  col += vec3(1.0,0.90,0.86)*spec*att*vS*0.55;
  col *= exp(-max(d-3.2,0.0)*0.16) * uExpo;
  col = col*1.7/(1.0+col*0.75);
  gl_FragColor = vec4(col*uAlpha, 1.0);
}`;

  const FOV = 100 * Math.PI / 180, FL = 1 / Math.tan(FOV / 2);

  class Renderer {
    constructor(canvas) {
      const gl = canvas.getContext('webgl', { antialias: true, preserveDrawingBuffer: true });
      if (!gl || !gl.getExtension('OES_element_index_uint')) throw new Error('WebGL is not available');
      this.gl = gl; this.canvas = canvas;
      const shader = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        return s;
      };
      const pr = gl.createProgram();
      gl.attachShader(pr, shader(gl.VERTEX_SHADER, VS));
      gl.attachShader(pr, shader(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
      gl.useProgram(pr);
      this.a = [['aPos', 3, 0], ['aNrm', 3, 3], ['aCol', 3, 6], ['aMove', 3, 9], ['aSpec', 1, 12]].map(x => {
        const l = gl.getAttribLocation(pr, x[0]);
        if (l >= 0) gl.enableVertexAttribArray(l);
        return [l, x[1], x[2]];
      });
      this.u = {};
      ['uVP', 'uCollapse', 'uCam', 'uAlpha', 'uFlat', 'uExpo'].forEach(n => { this.u[n] = gl.getUniformLocation(pr, n); });
    }
    /* like a real video scope, dim the light when the lens is close to the wall */
    expose(ahead) { this.gl.uniform1f(this.u.uExpo, Math.max(0.55, Math.min(1.05, 0.45 + ahead * 0.3))); }
    buffer(mesh, dynamic) {
      const gl = this.gl, b = { vbo: gl.createBuffer(), ibo: gl.createBuffer(), n: mesh.idx.length };
      gl.bindBuffer(gl.ARRAY_BUFFER, b.vbo);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.verts, dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.idx, gl.STATIC_DRAW);
      return b;
    }
    update(b, verts) { const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, b.vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, verts); }
    free(b) { this.gl.deleteBuffer(b.vbo); this.gl.deleteBuffer(b.ibo); }
    begin(cam) {
      const gl = this.gl, { pos: p, right: r, up: u, f } = cam;
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.clearColor(0.03, 0.005, 0.008, 1);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const view = [r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, p), -dot(u, p), dot(f, p), 1];
      const near = 0.012, far = 70;
      const proj = [FL, 0, 0, 0, 0, FL, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0];
      const m = new Float32Array(16);
      for (let c = 0; c < 4; c++) for (let row = 0; row < 4; row++) {
        let s = 0;
        for (let k = 0; k < 4; k++) s += proj[k * 4 + row] * view[c * 4 + k];
        m[c * 4 + row] = s;
      }
      gl.uniformMatrix4fv(this.u.uVP, false, m);
      gl.uniform3fv(this.u.uCam, p);
    }
    draw(b, o) {
      const gl = this.gl;
      o = o || {};
      gl.bindBuffer(gl.ARRAY_BUFFER, b.vbo);
      this.a.forEach(([l, size, off]) => { if (l >= 0) gl.vertexAttribPointer(l, size, gl.FLOAT, false, 52, off * 4); });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b.ibo);
      gl.uniform1f(this.u.uCollapse, o.collapse || 0);
      gl.uniform1f(this.u.uAlpha, o.alpha === undefined ? 1 : o.alpha);
      gl.uniform1f(this.u.uFlat, o.xray ? 1 : 0);
      if (o.xray) { gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); }
      else { gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); }
      gl.drawElements(gl.TRIANGLES, b.n, gl.UNSIGNED_INT, 0);
    }
    /* screen position (0..1) of a world point */
    static project(cam, p) {
      const v = sub(p, cam.pos), z = dot(v, cam.f);
      if (z <= 0.05) return null;
      const x = dot(v, cam.right) / z * FL, y = dot(v, cam.up) / z * FL;
      return { x: (x + 1) / 2, y: (1 - y) / 2, r: Math.hypot(x, y) };
    }
  }

  const vert = (out, p, n, c, spec) => out.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], 0, 0, 0, spec === undefined ? 1 : spec);

  function tube(pts, r, color) {
    const line = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < 8; k++) {
        const t = k / 8, t2 = t * t, t3 = t2 * t;
        line.push([0, 1, 2].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
      }
    }
    line.push(pts[pts.length - 1]);
    const verts = [], idx = [], N = 14;
    let n = null;
    line.forEach((p, i) => {
      const t = norm(sub(line[Math.min(line.length - 1, i + 1)], line[Math.max(0, i - 1)]));
      n = n ? norm(sub(n, mul(t, dot(n, t)))) : norm(cross(t, Math.abs(t[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0]));
      const b = cross(t, n);
      for (let k = 0; k < N; k++) {
        const a = k / N * Math.PI * 2, d = add(mul(n, Math.cos(a)), mul(b, Math.sin(a)));
        vert(verts, add(p, mul(d, r)), d, color);
        if (i) {
          const j = (i - 1) * N, m = i * N, k2 = (k + 1) % N;
          idx.push(j + k, m + k, m + k2, j + k, m + k2, j + k2);
        }
      }
    });
    return { verts: new Float32Array(verts), idx: new Uint32Array(idx) };
  }

  function blob(c, rad, color, rough, spec) {
    const verts = [], idx = [], A = 24, B = 16;
    for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) {
      const th = j / B * Math.PI, ph = i / A * Math.PI * 2;
      const d = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
      const k = 1 + (rough || 0) * (Airway.noise(d[0] * 3 + 5, d[1] * 3 + 5, d[2] * 3 + 5) - 0.5) * 2;
      vert(verts, [c[0] + d[0] * rad[0] * k, c[1] + d[1] * rad[1] * k, c[2] + d[2] * rad[2] * k], d, color, spec);
      if (i < A && j < B) {
        const p = j * (A + 1) + i, q = p + A + 1;
        idx.push(p, q, p + 1, p + 1, q, q + 1);
      }
    }
    return { verts: new Float32Array(verts), idx: new Uint32Array(idx) };
  }

  /* two vocal folds; gap = half-width of the opening at the back */
  function cords(gap) {
    const verts = [], idx = [], y = 11.9, h = 0.09;
    [-1, 1].forEach(s => {
      const AC = [0, 2.3], VP = [s * gap, 1.06], PL = [s * 1.0, 0.85], AL = [s * 1.0, 2.0];
      const white = [0.97, 0.93, 0.87], pink = [0.82, 0.46, 0.45];
      const face = (list, normal) => {
        const base = verts.length / 13;
        list.forEach(q => vert(verts, [q[0][0], q[1], q[0][1]], normal, q[2], 1.2));
        for (let i = 2; i < list.length; i++) idx.push(base, base + i - 1, base + i);
      };
      const mid = [s * (gap * 0.5 + 0.42), 1.45];
      [[y + h, [0, 1, 0]], [y - h, [0, -1, 0]]].forEach(([yy, n]) => {
        face([[AC, yy, white], [VP, yy, white], [mid, yy, pink]], n);
        face([[AC, yy, white], [mid, yy, pink], [AL, yy, pink]], n);
        face([[VP, yy, white], [PL, yy, pink], [mid, yy, pink]], n);
        face([[mid, yy, pink], [PL, yy, pink], [AL, yy, pink]], n);
      });
      face([[AC, y + h, white], [VP, y + h, white], [VP, y - h, white], [AC, y - h, white]], [-s, 0, 0]);
    });
    return { verts: new Float32Array(verts), idx: new Uint32Array(idx) };
  }

  window.Render = { Renderer, tube, blob, cords };
})();
