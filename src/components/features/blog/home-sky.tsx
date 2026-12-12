'use client';

import { useEffect, useRef } from 'react';

import fragment from './sky.frag.glsl?raw';

const TRAIL_POINTS = 12;
const SAMPLE_MS = 60;
const TRAIL_SECONDS = (TRAIL_POINTS * SAMPLE_MS) / 1000;
const skyFragment = `#version 300 es
#define TRAIL_POINTS ${TRAIL_POINTS}
#define TRAIL_SECONDS ${TRAIL_SECONDS}
${fragment}`;

// Full-screen triangle. Only the fragment shader needs the screen dimensions.
const vertex = `#version 300 es
void main() {
  vec2 point = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
  gl_Position = vec4(point, 0., 1.);
}`;

function createSky(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  if (!program) return;

  for (const [stage, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, skyFragment],
  ] as const) {
    const shader = gl.createShader(stage);
    if (!shader) {
      gl.deleteProgram(program);
      return;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('Unable to render homepage sky', gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return;
  }

  gl.useProgram(program);
  const resolution = gl.getUniformLocation(program, 'resolution');
  const trail = gl.getUniformLocation(program, 'trail[0]');
  const count = gl.getUniformLocation(program, 'count');
  const time = gl.getUniformLocation(program, 'time');
  return {
    render(seconds: number, points: Float32Array, size: number) {
      const { drawingBufferWidth: width, drawingBufferHeight: height } = gl;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(resolution, width, height);
      gl.uniform1f(time, seconds);
      gl.uniform1i(count, size);
      if (size) gl.uniform3fv(trail, points);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose: () => gl.deleteProgram(program),
  };
}

export function HomeSky() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl2', {
      antialias: false,
      depth: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;

    let sky = createSky(gl);
    if (!sky) return;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let frame = 0;
    let last = 0;
    let elapsed = 0;
    // Each sample stores a position in canvas-height units and its time in seconds.
    const points = new Float32Array(TRAIL_POINTS * 3);
    let size = 0;
    let sampledAt = 0;

    function tick(now: number) {
      if (now - last >= 1000 / (size ? 60 : 30) - 1) {
        const dt = Math.min(now - last, 100);
        last = now;
        elapsed += dt / 1000;
        while (size && elapsed - points[3 * size - 1] >= TRAIL_SECONDS) {
          size--;
        }
        sky?.render(elapsed, points, size);
      }
      frame = requestAnimationFrame(tick);
    }

    const sync = () => {
      cancelAnimationFrame(frame);
      size = 0;
      if (!visible || document.hidden || !sky) return;
      if (reduced.matches) {
        sky.render(0, points, 0);
      } else {
        last = performance.now();
        sky.render(elapsed, points, 0);
        frame = requestAnimationFrame(tick);
      }
      canvas.dataset.ready = 'true';
    };

    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      // Scale up a coarse dot screen, independent of device pixel ratio.
      const step = Math.max(1.25, Math.min(2, width / 630), width / 1200);
      canvas.width = Math.max(1, Math.round(width / step));
      canvas.height = Math.max(1, Math.round(height / step));
      sync();
    });
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });

    const move = (event: PointerEvent) => {
      if (!visible || reduced.matches || event.pointerType !== 'mouse') return;
      const rect = canvas.getBoundingClientRect();
      if (event.clientY < rect.top || event.clientY >= rect.bottom) return;
      // Keep the head attached to the cursor, even between trail samples.
      if (!size || event.timeStamp - sampledAt >= SAMPLE_MS) {
        points.copyWithin(3, 0);
        size = Math.min(size + 1, TRAIL_POINTS);
        sampledAt = event.timeStamp;
      }
      points[0] = (event.clientX - rect.left - rect.width / 2) / rect.height;
      points[1] = 0.5 - (event.clientY - rect.top) / rect.height;
      points[2] = elapsed;
    };
    const lost = (event: Event) => {
      event.preventDefault();
      delete canvas.dataset.ready;
      sky = undefined;
      sync();
    };
    const restore = () => {
      sky = createSky(gl);
      sync();
    };

    resize.observe(canvas);
    viewport.observe(canvas);
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restore);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      viewport.disconnect();
      window.removeEventListener('pointermove', move);
      document.removeEventListener('visibilitychange', sync);
      reduced.removeEventListener('change', sync);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restore);
      sky?.dispose();
    };
  }, []);

  return (
    <div
      aria-hidden='true'
      className='home-sky pointer-events-none absolute inset-x-0 top-0 h-[280px] select-none sm:h-[350px]'
    >
      <canvas ref={ref} className='block size-full' />
    </div>
  );
}
