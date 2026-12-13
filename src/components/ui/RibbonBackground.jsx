import { useEffect, useRef } from 'react'

const VERTEX = `
  attribute vec2 p;
  void main() { gl_Position = vec4(p, 0.0, 1.0); }
`

// A glassy purple/magenta ribbon drawn analytically (no textures, no video).
// Its centre line is a function of the vertical position, so every pixel can
// compute its distance to the ribbon directly: edges stay razor sharp at any
// resolution and the whole thing costs a handful of sin() calls per pixel.
// Time only enters through sin(), so the motion is continuous and never restarts.
const FRAGMENT = `
  precision highp float;
  uniform vec2 res;
  uniform float t;
  uniform float calm;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

  // Centre line of ribbon k as a fraction of the screen width; s = 0 (top) .. 1 (bottom).
  float centre(float s, float k) {
    float bend = 0.38 + 0.025 * sin(t * 0.21 + k);
    float x = 0.55 + bend * sin(3.14159 * s) - 0.16 * s * s * s;
    x += 0.030 * sin(s * 5.2 - t * 0.42 + k * 1.7);
    x += 0.014 * sin(s * 9.4 + t * 0.30 + k * 3.1);
    // secondary ribbons drift away from the main one and cross back over time
    x += k * (0.055 * sin(s * 2.6 + t * 0.12 + k * 2.0) - 0.06 * k);
    return x;
  }

  vec3 ramp(float x) {
    vec3 c0 = vec3(0.055, 0.012, 0.13);   // deep plum
    vec3 c1 = vec3(0.34, 0.11, 0.70);     // royal purple
    vec3 c2 = vec3(0.78, 0.22, 0.70);     // magenta
    vec3 c3 = vec3(0.86, 0.70, 1.00);     // lavender
    vec3 c = mix(c0, c1, smoothstep(0.0, 0.45, x));
    c = mix(c, c2, smoothstep(0.40, 0.80, x));
    return mix(c, c3, smoothstep(0.86, 1.10, x));
  }

  // Returns premultiplied colour (rgb) and coverage (a); d_out is the signed
  // distance to the centre line in height units (used for the ambient glow).
  vec4 ribbon(float k, float s, float xh, float aspect, float wscale, float bright, float soft, out float dist) {
    float e = 0.012;
    float c0 = centre(s, k) * aspect;
    float slope = -(centre(s + e, k) - centre(s - e, k)) * aspect / (2.0 * e);
    float d = (xh - c0) / sqrt(1.0 + slope * slope);
    dist = d;

    float hw = wscale * (0.050 + 0.026 * sin(s * 4.0 - t * 0.24 + k * 2.3));
    float u = d / hw;
    float au = abs(u);

    float aa = (1.4 + soft) / (res.y * hw);
    float cover = clamp((1.0 - au) / aa, 0.0, 1.0);

    // twisting surface: the facing direction rotates along the length and across the width
    float phi = s * 4.6 - t * 0.26 + k * 2.1;
    float facing = pow(0.5 + 0.5 * cos(phi + u * 1.7), 1.5);
    // light that travels down the ribbon
    float pulse = pow(0.5 + 0.5 * sin(s * 6.2831 * 0.9 - t * 0.70 + k * 1.3), 5.0);
    float spec = pow(max(0.0, cos(phi + u * 1.7 - 0.9)), 22.0);

    float shade = 0.08 + 0.64 * facing + 0.30 * pulse * (0.4 + 0.6 * facing) + 0.38 * spec * (0.35 + 0.65 * pulse);
    vec3 col = ramp(shade);

    // luminous rim that brightens where the light passes
    float rim = pow(au, 24.0) * (0.45 + 0.9 * pulse);
    col += vec3(0.82, 0.66, 1.0) * rim * 0.85;
    // a second, fainter edge line just inside the silhouette reads as glass thickness
    float inner = smoothstep(0.76, 0.82, au) * (1.0 - smoothstep(0.82, 0.88, au));
    col += vec3(0.62, 0.34, 0.95) * inner * 0.16 * (0.5 + pulse);
    // a fold highlight that slides across the width as the ribbon twists
    float fx = (u - 0.5 * sin(phi * 0.8 + 1.0)) / 0.07;
    col += vec3(0.85, 0.60, 1.0) * exp(-fx * fx) * 0.30 * (0.35 + 0.65 * pulse);
    // darker inner edge gives the glass thickness
    col *= 0.78 + 0.22 * smoothstep(1.0, 0.7, au);

    return vec4(col * bright * cover, cover);
  }

  void main() {
    float aspect = res.x / res.y;
    float s = 1.0 - gl_FragCoord.y / res.y;
    float xh = gl_FragCoord.x / res.y;

    float glowDist = 0.0;
    float dTmp = 0.0;
    vec3 col = vec3(0.012, 0.004, 0.024);

    // back to front: far thin ribbon, mid ribbon, then the hero ribbon
    vec4 r2 = ribbon(2.0, s, xh, aspect, 0.50, 0.24 * calm, 1.6, dTmp);
    col = col * (1.0 - r2.a) + r2.rgb;
    vec4 r1 = ribbon(1.0, s, xh, aspect, 0.60, 0.38 * calm, 0.7, dTmp);
    col = col * (1.0 - r1.a) + r1.rgb;
    vec4 r0 = ribbon(0.0, s, xh, aspect, 1.00, 1.00 * calm, 0.0, glowDist);

    // faint plum haze hugging the main ribbon, painted behind it
    col += vec3(0.30, 0.08, 0.42) * exp(-abs(glowDist) * 5.0) * 0.07 * calm;
    col = col * (1.0 - r0.a) + r0.rgb;

    col *= 1.0 - 0.35 * length(gl_FragCoord.xy / res - 0.5);
    col += (hash(gl_FragCoord.xy) - 0.5) / 128.0; // dither: no banding in the dark gradients
    gl_FragColor = vec4(col, 1.0);
  }
`

const MAX_PIXEL_RATIO = 1.75
const SPEED = 1 // seconds of animation per real second; keep slow, the shader is tuned for 1
const START_TIME = 7 // a pleasing pose for the first frame and for reduced-motion

/**
 * Full-bleed animated ribbon background. Fills its positioned parent.
 * If WebGL is unavailable it calls `onUnsupported` so the caller can show a static fallback.
 */
export default function RibbonBackground({ className = '', onUnsupported }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' })
    const fail = () => {
      if (onUnsupported) onUnsupported()
    }
    if (!gl) {
      fail()
      return undefined
    }

    const compile = (type, source) => {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      return shader
    }
    const vertex = compile(gl.VERTEX_SHADER, VERTEX)
    const fragment = compile(gl.FRAGMENT_SHADER, FRAGMENT)
    const program = gl.createProgram()
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      fail()
      return undefined
    }
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'p')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const uRes = gl.getUniformLocation(program, 'res')
    const uTime = gl.getUniformLocation(program, 't')
    const uCalm = gl.getUniformLocation(program, 'calm')

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let time = START_TIME
    let last = 0
    let frame = 0

    const draw = () => {
      gl.uniform1f(uTime, time)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
    }
    const resize = () => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (!width || !height) return
      const ratio = Math.min(window.devicePixelRatio || 1, width < 700 ? 1.25 : MAX_PIXEL_RATIO)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      // keep the ribbon a touch quieter on narrow screens where text covers most of the width
      gl.uniform1f(uCalm, width < 700 ? 0.8 : 1)
      draw()
    }
    const tick = (now) => {
      if (last) time += Math.min(now - last, 100) * 0.001 * SPEED
      last = now
      draw()
      frame = requestAnimationFrame(tick)
    }
    const start = () => {
      if (reduceMotion || frame) return
      last = 0
      frame = requestAnimationFrame(tick)
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }
    const onContextLost = (event) => {
      event.preventDefault()
      stop()
      fail()
    }

    canvas.addEventListener('webglcontextlost', onContextLost)
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)
    // Only animate while the hero is on screen.
    const visibilityObserver = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()))
    visibilityObserver.observe(canvas)
    resize()

    return () => {
      stop()
      canvas.removeEventListener('webglcontextlost', onContextLost)
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vertex)
      gl.deleteShader(fragment)
    }
  }, [onUnsupported])

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none block h-full w-full ${className}`} />
}
