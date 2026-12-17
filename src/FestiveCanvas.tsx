import { useEffect, useRef } from 'react';

interface FestiveCanvasProps {
  active: boolean;
  fireworks: boolean;
  className?: string;
}

interface Point {
  x: number;
  y: number;
}

interface Flake extends Point {
  radius: number;
  alpha: number;
  speed: number;
  phase: number;
}

interface Sparkle extends Point {
  size: number;
  phase: number;
  speed: number;
}

interface Rocket extends Point {
  targetY: number;
  speed: number;
  color: string;
  trail: Point[];
  sampleIn: number;
}

interface Particle extends Point {
  vx: number;
  vy: number;
  age: number;
  life: number;
  color: string;
  phase: number;
  radius: number;
}

const PALETTE = ['#F5C451', '#FFF4D6', '#E2504C', '#4CC38A', '#F2D9A0'];
const PARTICLE_LIMIT = 1200;
const random = (min: number, max: number) => min + Math.random() * (max - min);
const randomColor = () => PALETTE[Math.floor(Math.random() * PALETTE.length)];
// The card covers the middle of the screen, so fireworks go off in the side gutters.
const sideX = (left: boolean) => (left ? random(0.05, 0.22) : random(0.78, 0.95));

function createSparkles(count: number): Sparkle[] {
  return Array.from({ length: count }, () => ({
    x: Math.random(),
    y: Math.random(),
    size: random(1.5, 3.8),
    phase: random(0, Math.PI * 2),
    speed: random(0.8, 2.2),
  }));
}

export default function FestiveCanvas({ active, fireworks, className }: FestiveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fireworksRef = useRef(fireworks);
  const sceneRef = useRef({
    width: 0,
    height: 0,
    raf: null as number | null,
    lastTime: null as number | null,
    elapsed: 0,
    launchIn: 0,
    openingBurst: false,
    snow: [] as Flake[],
    sparkles: [] as Sparkle[],
    rockets: [] as Rocket[],
    particles: [] as Particle[],
  });

  useEffect(() => {
    const scene = sceneRef.current;
    fireworksRef.current = fireworks;
    scene.openingBurst = fireworks;
    scene.launchIn = random(0.7, 1.4);
    if (!fireworks) {
      scene.rockets.length = 0;
      scene.particles.length = 0;
    }
  }, [fireworks]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active) return;

    const ctx = canvas.getContext('2d');
    const parent = canvas.parentElement;
    if (!ctx || !parent) return;

    const scene = sceneRef.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    scene.elapsed = 0;
    scene.openingBurst = fireworksRef.current;
    scene.launchIn = random(0.7, 1.4);

    function clear() {
      ctx!.globalAlpha = 1;
      ctx!.globalCompositeOperation = 'source-over';
      ctx!.clearRect(0, 0, scene.width, scene.height);
    }

    function stop() {
      if (scene.raf !== null) window.cancelAnimationFrame(scene.raf);
      scene.raf = null;
      scene.lastTime = null;
    }

    function drawSparkles(staticFrame: boolean) {
      const context = ctx!;
      context.fillStyle = '#F5C451';
      for (const sparkle of scene.sparkles) {
        const x = sparkle.x * scene.width;
        const y = sparkle.y * scene.height;
        const size = sparkle.size;
        const waist = size * 0.22;
        const wave = (1 + Math.sin(scene.elapsed * sparkle.speed + sparkle.phase)) / 2;
        context.globalAlpha = staticFrame ? 0.5 : 0.85 * wave ** 3;
        context.beginPath();
        context.moveTo(x, y - size);
        context.lineTo(x + waist, y - waist);
        context.lineTo(x + size, y);
        context.lineTo(x + waist, y + waist);
        context.lineTo(x, y + size);
        context.lineTo(x - waist, y + waist);
        context.lineTo(x - size, y);
        context.lineTo(x - waist, y - waist);
        context.closePath();
        context.fill();
      }
    }

    function burst(x: number, y: number, color: string) {
      const count = Math.min(
        Math.floor(random(60, 91)),
        PARTICLE_LIMIT - scene.particles.length,
      );
      for (let i = 0; i < count; i++) {
        const angle = ((i + Math.random()) / count) * Math.PI * 2;
        const speed = random(38, 190);
        scene.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          age: 0,
          life: random(1.2, 1.8),
          color: Math.random() < 0.22 ? randomColor() : color,
          phase: random(0, Math.PI * 2),
          radius: random(0.9, 2.2),
        });
      }
    }

    function drawFireworks(dt: number) {
      const context = ctx!;
      if (scene.openingBurst) {
        burst(scene.width * sideX(true), scene.height * random(0.15, 0.4), PALETTE[0]);
        burst(scene.width * sideX(false), scene.height * random(0.15, 0.4), randomColor());
        scene.openingBurst = false;
      }

      scene.launchIn -= dt;
      if (scene.launchIn <= 0) {
        scene.rockets.push({
          x: scene.width * sideX(Math.random() < 0.5),
          y: scene.height,
          targetY: scene.height * random(0.15, 0.4),
          speed: Math.max(180, scene.height * random(0.8, 1.2)),
          color: randomColor(),
          trail: [],
          sampleIn: 0,
        });
        scene.launchIn += random(0.7, 1.4);
      }

      context.globalCompositeOperation = 'lighter';
      for (let i = scene.rockets.length - 1; i >= 0; i--) {
        const rocket = scene.rockets[i];
        rocket.sampleIn -= dt;
        if (rocket.sampleIn <= 0) {
          rocket.trail.push({ x: rocket.x, y: rocket.y });
          if (rocket.trail.length > 7) rocket.trail.shift();
          rocket.sampleIn += 0.025;
        }
        rocket.y -= rocket.speed * dt;
        if (rocket.y <= rocket.targetY) {
          burst(rocket.x, rocket.targetY, rocket.color);
          scene.rockets.splice(i, 1);
          continue;
        }
        context.strokeStyle = rocket.color;
        context.lineWidth = 2;
        context.lineCap = 'round';
        rocket.trail.forEach((point, index) => {
          const next = rocket.trail[index + 1] ?? rocket;
          context.globalAlpha = 0.7 * ((index + 1) / rocket.trail.length) ** 2;
          context.beginPath();
          context.moveTo(point.x, point.y);
          context.lineTo(next.x, next.y);
          context.stroke();
        });
        context.globalAlpha = 1;
        context.fillStyle = '#FFF4D6';
        context.beginPath();
        context.arc(rocket.x, rocket.y, 2.2, 0, Math.PI * 2);
        context.fill();
      }

      const drag = Math.exp(-1.3 * dt);
      let surviving = 0;
      for (const particle of scene.particles) {
        particle.age += dt;
        if (particle.age >= particle.life) continue;
        scene.particles[surviving++] = particle;
        particle.vx *= drag;
        particle.vy = particle.vy * drag + 105 * dt;
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        const flicker = 0.8 + 0.2 * Math.sin(38 * particle.age + particle.phase);
        const alpha = (1 - particle.age / particle.life) ** 1.4 * flicker;
        context.fillStyle = particle.color;
        context.globalAlpha = alpha * 0.18;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius * 2.3, 0, Math.PI * 2);
        context.fill();
        context.globalAlpha = alpha;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fill();
      }
      scene.particles.length = surviving;
    }

    function frame(time: number) {
      scene.raf = null;
      if (document.hidden || motion.matches) return;

      const dt = scene.lastTime === null ? 0 : Math.min((time - scene.lastTime) / 1000, 0.05);
      scene.lastTime = time;
      scene.elapsed += dt;
      clear();
      drawSparkles(false);

      const context = ctx!;
      context.fillStyle = '#FFFFFF';
      for (const flake of scene.snow) {
        flake.x += Math.sin(flake.phase + scene.elapsed * 0.9) * 16 * dt;
        flake.y += flake.speed * dt;
        const margin = flake.radius * 2;
        if (flake.y > scene.height + margin) {
          flake.y = -margin;
          flake.x = random(0, scene.width);
        }
        if (flake.x > scene.width + margin) flake.x = -margin;
        if (flake.x < -margin) flake.x = scene.width + margin;
        context.globalAlpha = flake.alpha;
        context.beginPath();
        context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        context.fill();
      }

      if (fireworksRef.current) drawFireworks(dt);
      scene.raf = window.requestAnimationFrame(frame);
    }

    function sync() {
      if (document.hidden || motion.matches || !scene.width || !scene.height) {
        stop();
        if (!document.hidden && motion.matches) {
          clear();
          drawSparkles(true);
        }
      } else if (scene.raf === null) {
        scene.raf = window.requestAnimationFrame(frame);
      }
    }

    function resize() {
      const bounds = parent!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.round(bounds.width * dpr);
      const pixelHeight = Math.round(bounds.height * dpr);
      if (canvas!.width !== pixelWidth) canvas!.width = pixelWidth;
      if (canvas!.height !== pixelHeight) canvas!.height = pixelHeight;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = motion.matches || !bounds.width || !bounds.height
        ? 0
        : Math.max(12, Math.min(120, Math.round(70 * bounds.width * bounds.height / (1280 * 720))));
      for (const flake of scene.snow) {
        if (scene.width) flake.x *= bounds.width / scene.width;
        if (scene.height) flake.y *= bounds.height / scene.height;
      }
      scene.width = bounds.width;
      scene.height = bounds.height;
      if (scene.snow.length > count) scene.snow.length = count;
      while (scene.snow.length < count) {
        scene.snow.push({
          x: random(0, scene.width),
          y: random(0, scene.height),
          radius: random(0.8, 3),
          alpha: random(0.35, 0.9),
          speed: random(14, 43),
          phase: random(0, Math.PI * 2),
        });
      }
      sync();
    }

    function onMotionChange() {
      scene.sparkles = createSparkles(motion.matches ? 25 : 12);
      if (motion.matches) {
        scene.rockets.length = 0;
        scene.particles.length = 0;
      }
      resize();
    }

    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
    if (observer) observer.observe(parent);
    else window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', sync);
    if (typeof motion.addEventListener === 'function') motion.addEventListener('change', onMotionChange);
    else motion.addListener(onMotionChange);

    onMotionChange();

    return () => {
      stop();
      if (observer) observer.disconnect();
      else window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', sync);
      if (typeof motion.removeEventListener === 'function') motion.removeEventListener('change', onMotionChange);
      else motion.removeListener(onMotionChange);
      clear();
      scene.snow.length = 0;
      scene.sparkles.length = 0;
      scene.rockets.length = 0;
      scene.particles.length = 0;
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
    />
  );
}
