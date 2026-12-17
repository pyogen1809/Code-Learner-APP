import { useEffect, useRef } from 'react';

interface BinaryParticle {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  char: '0' | '1';
}

interface BinaryBackdropProps {
  subtle?: boolean;
}

export function BinaryBackdrop({ subtle = false }: BinaryBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let particles: BinaryParticle[] = [];
    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const fontSize = subtle ? 22 : 16;
    const repulsionRadius = 150;
    const spring = 0.03;
    const friction = 0.92;

    const mouse = { x: -1000, y: -1000 };
    const lastMouse = { x: -1000, y: -1000 };

    const initGrid = () => {
      particles = [];
      const columns = Math.floor(width / fontSize) + 2;
      const rows = Math.floor(height / fontSize) + 2;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < columns; x++) {
          particles.push({
            baseX: x * fontSize,
            baseY: y * fontSize,
            x: x * fontSize,
            y: y * fontSize,
            vx: 0,
            vy: 0,
            char: Math.random() > 0.5 ? '1' : '0',
          });
        }
      }
    };

    initGrid();

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
      lastMouse.x = -1000;
      lastMouse.y = -1000;
    };
    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      initGrid();
    };

    if (!subtle) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseleave', handleMouseLeave);
    }
    window.addEventListener('resize', handleResize);

    let time = 0;
    const render = () => {
      time += subtle ? 0.012 : 0.02;
      ctx.fillStyle = '#030303';
      ctx.fillRect(0, 0, width, height);
      ctx.font = `${fontSize}px monospace`;

      let mouseVx = 0;
      let mouseVy = 0;
      if (!subtle && lastMouse.x > -100 && mouse.x > -100) {
        mouseVx = mouse.x - lastMouse.x;
        mouseVy = mouse.y - lastMouse.y;
      }
      lastMouse.x = mouse.x;
      lastMouse.y = mouse.y;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const breathX = Math.cos(time + p.baseY * 0.02) * 3;
        const breathY = Math.sin(time + p.baseX * 0.02) * 3;
        const targetX = p.baseX + breathX;
        const targetY = p.baseY + breathY;

        p.vx += (targetX - p.x) * spring;
        p.vy += (targetY - p.y) * spring;

        if (!subtle && mouse.x > -100) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > 0 && dist < repulsionRadius) {
            const force = (repulsionRadius - dist) / repulsionRadius;
            p.vx -= (dx / dist) * force * 2;
            p.vy -= (dy / dist) * force * 2;
            p.vx += mouseVx * force * 0.1;
            p.vy += mouseVy * force * 0.1;
          }
        }

        p.vx *= friction;
        p.vy *= friction;
        p.x += p.vx;
        p.y += p.vy;

        const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        ctx.fillStyle = speed > 1.0 ? 'rgb(150, 150, 150)' : 'rgb(80, 80, 80)';
        ctx.globalAlpha = subtle
          ? 0.032
          : Math.min(0.065 + speed * 0.12, 1.0);

        if (Math.random() > (speed > 2.0 ? 0.3 : 0.985)) {
          p.char = p.char === '1' ? '0' : '1';
        }

        if (p.x > -24 && p.x < width + 24 && p.y > -24 && p.y < height + 24) {
          ctx.fillText(p.char, p.x, p.y);
        }
      }
      ctx.globalAlpha = 1.0;

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (!subtle) {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseleave', handleMouseLeave);
      }
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [subtle]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-screen w-screen"
    />
  );
}
