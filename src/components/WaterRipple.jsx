import { useEffect, useRef } from 'react';

/** Cursor-reactive water-style ripple overlay. Mounted only on the access page. */
export default function WaterRipple() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const context = canvas.getContext('2d', { alpha: true });
    if (!context) return undefined;

    let width = 0;
    let height = 0;
    let frame = 0;
    let animationId = 0;
    const ripples = [];
    const pointer = { x: -1000, y: -1000, active: false };
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const addRipple = (x, y, strength = 1) => {
      ripples.push({ x, y, radius: 2, alpha: 0.32 * strength, strength, phase: Math.random() * Math.PI * 2 });
      if (ripples.length > 18) ripples.shift();
    };

    const onPointerMove = (event) => {
      const x = event.clientX;
      const y = event.clientY;
      const dx = x - pointer.x;
      const dy = y - pointer.y;
      const distance = Math.hypot(dx, dy);
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
      if (distance > 13) addRipple(x, y, Math.min(1.25, 0.65 + distance / 90));
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const draw = () => {
      frame += 1;
      context.clearRect(0, 0, width, height);
      if (pointer.active) {
        const glow = context.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 190);
        glow.addColorStop(0, 'rgba(255, 74, 91, 0.12)');
        glow.addColorStop(0.45, 'rgba(205, 18, 43, 0.055)');
        glow.addColorStop(1, 'rgba(80, 3, 15, 0)');
        context.fillStyle = glow;
        context.fillRect(pointer.x - 190, pointer.y - 190, 380, 380);
      }

      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const ripple = ripples[i];
        ripple.radius += reduceMotion ? 1.7 : 2.15;
        ripple.alpha *= 0.974;
        if (ripple.alpha < 0.012 || ripple.radius > 190) {
          ripples.splice(i, 1);
          continue;
        }
        const wave = Math.sin(ripple.radius * 0.055 + ripple.phase) * 2.2;
        context.beginPath();
        context.ellipse(ripple.x, ripple.y, ripple.radius + wave, (ripple.radius + wave) * 0.43, 0, 0, Math.PI * 2);
        context.strokeStyle = `rgba(255, 116, 128, ${ripple.alpha})`;
        context.lineWidth = 1.1;
        context.stroke();

        context.beginPath();
        context.ellipse(ripple.x, ripple.y, ripple.radius * 0.72, ripple.radius * 0.31, 0, 0, Math.PI * 2);
        context.strokeStyle = `rgba(255, 205, 209, ${ripple.alpha * 0.42})`;
        context.lineWidth = 0.8;
        context.stroke();
      }

      if (!reduceMotion || frame % 2 === 0) animationId = window.requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    animationId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="water-ripple-canvas" aria-hidden="true" />;
}
