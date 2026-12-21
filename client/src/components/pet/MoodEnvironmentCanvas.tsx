import React, { useEffect, useRef } from "react";
import { UserMood, HabitatType } from "@shared/petCatalog";

interface MoodEnvironmentCanvasProps {
  mood: UserMood;
  habitat?: HabitatType;
  intensity?: number;
}

const MOOD_THEMES: Record<
  UserMood,
  { colors: string[]; aura: [string, string]; speed: number; count: number; mode: "rise" | "rain" | "drift" | "constellation" }
> = {
  hyped: {
    colors: ["#FF6B35", "#FFD166", "#FF006E"],
    aura: ["rgba(255,107,53,0.15)", "rgba(255,0,110,0.09)"],
    speed: 2.0,
    count: 42,
    mode: "rise",
  },
  calm: {
    colors: ["#48CAE4", "#90E0EF", "#ADE8F4"],
    aura: ["rgba(72,202,228,0.13)", "rgba(108,99,255,0.08)"],
    speed: 0.45,
    count: 28,
    mode: "drift",
  },
  melancholy: {
    colors: ["#5E60CE", "#748CAB", "#4EA8DE"],
    aura: ["rgba(94,96,206,0.15)", "rgba(30,41,59,0.12)"],
    speed: 4.2,
    count: 55,
    mode: "rain",
  },
  focused: {
    colors: ["#64DFDF", "#80FFDB", "#5390D9"],
    aura: ["rgba(100,223,223,0.12)", "rgba(83,144,217,0.08)"],
    speed: 0.35,
    count: 24,
    mode: "constellation",
  },
  playful: {
    colors: ["#FF70A6", "#FFD166", "#70D6FF"],
    aura: ["rgba(255,112,166,0.14)", "rgba(112,214,255,0.09)"],
    speed: 1.25,
    count: 34,
    mode: "rise",
  },
  cozy: {
    colors: ["#F4A261", "#E76F51", "#E9C46A"],
    aura: ["rgba(244,162,97,0.15)", "rgba(231,111,81,0.08)"],
    speed: 0.65,
    count: 30,
    mode: "drift",
  },
};

export const MoodEnvironmentCanvas: React.FC<MoodEnvironmentCanvasProps> = ({
  mood = "calm",
  intensity = 0.85,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-streama-mood", mood);
  }, [mood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frameId: number;
    let tick = 0;
    const cfg = MOOD_THEMES[mood] || MOOD_THEMES.calm;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const particles = Array.from({ length: Math.floor(cfg.count * intensity) }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 3.2 + 1.4,
      color: cfg.colors[Math.floor(Math.random() * cfg.colors.length)],
      vx: (Math.random() - 0.5) * cfg.speed,
      vy:
        cfg.mode === "rise"
          ? -Math.random() * cfg.speed - 0.35
          : cfg.mode === "rain"
          ? cfg.speed * 2.4
          : (Math.random() - 0.5) * cfg.speed,
      phase: Math.random() * Math.PI * 2,
    }));

    const render = () => {
      tick += 0.008;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const g1 = ctx.createRadialGradient(
        canvas.width * (0.25 + Math.sin(tick) * 0.08),
        canvas.height * 0.2,
        20,
        canvas.width * 0.3,
        canvas.height * 0.25,
        canvas.width * 0.55
      );
      g1.addColorStop(0, cfg.aura[0]);
      g1.addColorStop(1, "transparent");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const g2 = ctx.createRadialGradient(
        canvas.width * (0.78 + Math.cos(tick * 0.8) * 0.08),
        canvas.height * 0.8,
        20,
        canvas.width * 0.75,
        canvas.height * 0.75,
        canvas.width * 0.5
      );
      g2.addColorStop(0, cfg.aura[1]);
      g2.addColorStop(1, "transparent");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += 0.025;
        p.x += p.vx + (cfg.mode === "drift" ? Math.sin(p.phase) * 0.35 : 0);
        p.y += p.vy;

        if (p.y < -12) p.y = canvas.height + 12;
        if (p.y > canvas.height + 12) p.y = -12;
        if (p.x < -12) p.x = canvas.width + 12;
        if (p.x > canvas.width + 12) p.x = -12;

        if (cfg.mode === "constellation") {
          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dist = Math.hypot(p.x - q.x, p.y - q.y);
            if (dist < 135) {
              ctx.beginPath();
              ctx.strokeStyle = p.color;
              ctx.globalAlpha = (1 - dist / 135) * 0.16;
              ctx.lineWidth = 1;
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }
        }

        ctx.save();
        ctx.beginPath();
        if (cfg.mode === "rain") {
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = 0.28;
          ctx.lineWidth = 1.2;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 2, p.y + 13);
          ctx.stroke();
        } else {
          const rad = p.r * 3.2;
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
          grad.addColorStop(0, p.color);
          grad.addColorStop(1, "transparent");
          ctx.fillStyle = grad;
          ctx.globalAlpha = 0.45 + Math.sin(p.phase) * 0.18;
          ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      frameId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
    };
  }, [mood, intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-10 transition-opacity duration-700"
    />
  );
};
