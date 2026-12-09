import { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

interface Dot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseRadius: number;
  phase: number;
  twinkleSpeed: number;
  variant: 0 | 1 | 2;
}

/**
 * Interactive background canvas rendering small sparkling particles that form
 * dynamic web-like threads when close to one another or near the mouse cursor.
 */
export function ConstellationBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      return;
    }
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = { x: -9999, y: -9999, active: false };
    let dots: Dot[] = [];
    let animationFrameId = 0;

    const createDots = (w: number, h: number): Dot[] => {
      const targetCount = Math.min(115, Math.max(40, Math.floor((w * h) / 14000)));
      const next: Dot[] = [];
      for (let i = 0; i < targetCount; i++) {
        const speed = 0.22 + Math.random() * 0.42;
        const angle = Math.random() * Math.PI * 2;
        next.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          baseRadius: 0.9 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.025 + Math.random() * 0.04,
          variant: (i % 3) as 0 | 1 | 2,
        });
      }
      return next;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (dots.length === 0) {
        dots = createDots(width, height);
      } else {
        const desiredCount = Math.min(115, Math.max(40, Math.floor((width * height) / 14000)));
        if (Math.abs(dots.length - desiredCount) > 12) {
          dots = createDots(width, height);
        } else {
          for (const d of dots) {
            if (d.x > width) d.x = Math.random() * width;
            if (d.y > height) d.y = Math.random() * height;
          }
        }
      }
    };

    const isDark = theme === 'dark';
    const dotColors = isDark
      ? ['56, 189, 248', '165, 180, 252', '244, 114, 182']
      : ['8, 145, 178', '79, 70, 229', '124, 58, 237'];
    const webColor = isDark ? '125, 211, 252' : '14, 116, 144';
    const mouseWebColor = isDark ? '34, 211, 238' : '99, 102, 241';

    const drawFrame = (animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      const dotLinkDist = width < 640 ? 115 : 155;
      const dotLinkDistSq = dotLinkDist * dotLinkDist;
      const mouseLinkDist = width < 640 ? 150 : 210;
      const mouseLinkDistSq = mouseLinkDist * mouseLinkDist;

      // Update positions & sparkle phases
      for (const dot of dots) {
        if (animate) {
          dot.x += dot.vx;
          dot.y += dot.vy;
          dot.phase += dot.twinkleSpeed;

          if (dot.x < -12) dot.x = width + 12;
          else if (dot.x > width + 12) dot.x = -12;
          if (dot.y < -12) dot.y = height + 12;
          else if (dot.y > height + 12) dot.y = -12;
        }
      }

      // Draw dot-to-dot web threads
      ctx.lineWidth = isDark ? 0.9 : 0.85;
      for (let i = 0; i < dots.length; i++) {
        const a = dots[i];
        for (let j = i + 1; j < dots.length; j++) {
          const b = dots[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < dotLinkDistSq) {
            const dist = Math.sqrt(distSq);
            const strength = 1 - dist / dotLinkDist;
            const alpha = strength * (isDark ? 0.34 : 0.24);
            ctx.strokeStyle = `rgba(${webColor}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw mouse-to-dot interactive web threads
      if (pointer.active) {
        ctx.lineWidth = isDark ? 1.15 : 1.05;
        for (const dot of dots) {
          const dx = dot.x - pointer.x;
          const dy = dot.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < mouseLinkDistSq) {
            const dist = Math.sqrt(distSq);
            const strength = 1 - dist / mouseLinkDist;
            const alpha = strength * (isDark ? 0.62 : 0.45);
            ctx.strokeStyle = `rgba(${mouseWebColor}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(dot.x, dot.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }

        // Subtle cursor node glow
        const cursorGrad = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 26);
        cursorGrad.addColorStop(0, `rgba(${mouseWebColor}, ${isDark ? 0.35 : 0.22})`);
        cursorGrad.addColorStop(1, `rgba(${mouseWebColor}, 0)`);
        ctx.fillStyle = cursorGrad;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 26, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw sparkling dots
      for (const dot of dots) {
        const twinkle = 0.55 + 0.45 * Math.sin(dot.phase);
        const rgb = dotColors[dot.variant];

        // Check proximity to pointer for extra sparkle flare
        let nearPointerBoost = 0;
        if (pointer.active) {
          const dx = dot.x - pointer.x;
          const dy = dot.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < mouseLinkDistSq) {
            nearPointerBoost = 1 - Math.sqrt(distSq) / mouseLinkDist;
          }
        }

        const r = dot.baseRadius * (0.85 + twinkle * 0.35 + nearPointerBoost * 0.55);
        const coreAlpha = Math.min(1, (isDark ? 0.45 : 0.38) + twinkle * 0.4 + nearPointerBoost * 0.3);

        // Soft sparkle halo
        const haloRadius = r * (3.2 + twinkle * 1.4);
        const grad = ctx.createRadialGradient(dot.x, dot.y, 0, dot.x, dot.y, haloRadius);
        grad.addColorStop(0, `rgba(${rgb}, ${(coreAlpha * 0.8).toFixed(3)})`);
        grad.addColorStop(0.45, `rgba(${rgb}, ${(coreAlpha * 0.22).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, haloRadius, 0, Math.PI * 2);
        ctx.fill();

        // Crisp star core
        ctx.fillStyle = isDark
          ? `rgba(255, 255, 255, ${coreAlpha.toFixed(3)})`
          : `rgba(${rgb}, ${Math.min(1, coreAlpha + 0.18).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handleMouseLeave = () => {
      pointer.active = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      pointer.x = touch.clientX;
      pointer.y = touch.clientY;
      pointer.active = true;
    };

    const handleTouchEnd = () => {
      pointer.active = false;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('blur', handleMouseLeave);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd);

    if (prefersReducedMotion) {
      drawFrame(false);
    } else {
      const loop = () => {
        drawFrame(true);
        animationFrameId = window.requestAnimationFrame(loop);
      };
      animationFrameId = window.requestAnimationFrame(loop);
    }

    return () => {
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('blur', handleMouseLeave);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
