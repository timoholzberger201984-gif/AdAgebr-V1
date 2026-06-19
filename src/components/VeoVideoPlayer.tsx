import React, { useEffect, useRef, useState } from "react";
import { Play, Pause, Volume2, VolumeX, Sparkles, Film, RotateCcw, MonitorPlay } from "lucide-react";
import { motion } from "motion/react";

interface VeoVideoPlayerProps {
  sponsorName: string;
  sponsorTagline: string;
  category: string;
  sponsorText: string;
}

export default function VeoVideoPlayer({
  sponsorName,
  sponsorTagline,
  category,
  sponsorText,
}: VeoVideoPlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [frameTime, setFrameTime] = useState(0);
  const [activePromptLabel, setActivePromptLabel] = useState("");

  // Determine theme based on name, keywords, or text
  const getTheme = () => {
    const textLower = (sponsorName + " " + sponsorTagline + " " + sponsorText + " " + category).toLowerCase();
    
    if (textLower.includes("code") || textLower.includes("programm") || textLower.includes("javascript") || textLower.includes("python") || textLower.includes("software")) {
      return "tech";
    }
    if (textLower.includes("reise") || textLower.includes("urlaub") || textLower.includes("mallorca") || textLower.includes("strand") || textLower.includes("hotel")) {
      return "travel";
    }
    if (textLower.includes("fit") || textLower.includes("sport") || textLower.includes("protein") || textLower.includes("muskel") || textLower.includes("training")) {
      return "fitness";
    }
    if (textLower.includes("krypto") || textLower.includes("crypto") || textLower.includes("bitcoin") || textLower.includes("wallet") || textLower.includes("geld") || textLower.includes("finanz")) {
      return "crypto";
    }
    return "cosmic"; // Default theme
  };

  const theme = getTheme();

  useEffect(() => {
    // Elegant descriptive prompt displayed in player header
    const prompts: Record<string, string> = {
      tech: "Cinematic, slow panning shot of a holographic workstation with bright neon code streams, 8k resolution, cypherpunk aesthetic",
      travel: "Stunning aerial drone view of a warm tropical coast, golden sandy beach, azure rippling waves, sunbeams casting light rays, photorealistic",
      fitness: "Extreme macro ultra-dynamic shot of energetic red and orange shockwave rings, glowing sparks accelerating through 3D space, high intensity",
      crypto: "Futuristic digital ledger sphere with glowing cyanish orbits, floating golden hardware currency tokens, secure encryption network vibes",
      cosmic: "Dreamy cinematic space tracking shot of a pulsing colorful nebula with glowing amber stars, ethereal particles, hyper-detailed",
    };
    setActivePromptLabel(prompts[theme] || prompts.cosmic);
  }, [theme]);

  // Canvas drawing loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let tick = 0;

    // Grid of particles/points depending on theme
    const particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      angle?: number;
      speed?: number;
    }> = [];

    const width = canvas.width;
    const height = canvas.height;

    // Initialize standard set of decorative particles
    for (let i = 0; i < 40; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2,
        size: Math.random() * 3 + 1,
        color: "",
        angle: Math.random() * Math.PI * 2,
        speed: 0.5 + Math.random() * 1.5,
      });
    }

    const render = () => {
      if (!isPlaying) {
        animationId = requestAnimationFrame(render);
        return;
      }

      tick++;
      setFrameTime((prev) => (prev + 0.016) % 10); // simulate loop

      // Clear with very slight fade trails
      ctx.fillStyle = "rgba(4, 7, 20, 0.25)"; 
      ctx.fillRect(0, 0, width, height);

      // Render video scanlines dynamically
      ctx.strokeStyle = "rgba(255, 255, 255, 0.015)";
      ctx.lineWidth = 1;
      for (let y = 0; y < height; y += 4) {
        ctx.beginPath();
        ctx.moveTo(0, y + (tick % 4));
        ctx.lineTo(width, y + (tick % 4));
        ctx.stroke();
      }

      // 1. Tech Theme - Digital circuitry & matrix streams
      if (theme === "tech") {
        // Render digital binary streaming code in background
        ctx.font = "8px monospace";
        ctx.fillStyle = "rgba(16, 185, 129, 0.15)";
        for (let x = 10; x < width; x += 30) {
          const char = Math.random() > 0.5 ? "1" : "0";
          const yPos = (tick * 1.5 + x) % height;
          ctx.fillText(char, x, yPos);
        }

        // Draw network node connection lines
        ctx.strokeStyle = "rgba(16, 185, 129, 0.08)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.color = `rgba(52, 211, 153, ${0.3 + Math.sin(tick * 0.02 + i) * 0.2})`;
          p.y += p.speed || 0.8;
          if (p.y > height) {
            p.y = 0;
            p.x = Math.random() * width;
          }

          // Draw neon glowing particle
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size + 1, 0, Math.PI * 2);
          ctx.fill();

          // Connect nearby dots
          if (i > 0 && i < 15) {
            const prev = particles[i - 1];
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(prev.x, prev.y);
          }
        }
        ctx.stroke();

        // Overlay text demo visual element
        ctx.font = "bold 14px monospace";
        ctx.fillStyle = "rgba(52, 211, 153, 0.85)";
        ctx.fillText(`> compiling_${sponsorName.replace(/\s+/g, "_").toLowerCase()}...`, 20, 45);
        ctx.strokeStyle = "rgba(52, 211, 153, 0.4)";
        ctx.strokeRect(15, 25, width - 30, 80);

        // Rotating central vector grid
        ctx.save();
        ctx.translate(width / 2, height / 2);
        ctx.rotate(tick * 0.01);
        ctx.strokeStyle = "rgba(16, 185, 129, 0.25)";
        ctx.strokeRect(-30, -30, 60, 60);
        ctx.strokeRect(-15, -15, 30, 30);
        ctx.restore();
      }

      // 2. Travel Theme - Sun & Waves
      else if (theme === "travel") {
        // Draw huge sun in background
        const grad = ctx.createRadialGradient(
          width / 2, height / 2 - 20, 10,
          width / 2, height / 2 - 20, 90
        );
        grad.addColorStop(0, "rgba(251, 191, 36, 0.35)");
        grad.addColorStop(1, "rgba(251, 191, 36, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(width / 2, height / 2 - 20, 90, 0, Math.PI * 2);
        ctx.fill();

        // Draw rolling sea waves using sin curves
        ctx.fillStyle = "rgba(14, 116, 144, 0.25)"; // deep wave
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 10) {
          const y = height - 50 + Math.sin(x * 0.015 + tick * 0.03) * 12;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.fill();

        ctx.fillStyle = "rgba(6, 182, 212, 0.3)"; // bright wave
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 10) {
          const y = height - 35 + Math.cos(x * 0.02 + tick * 0.04) * 8;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.fill();

        // Floating ambient sunny dust particles
        particles.forEach((p, i) => {
          p.color = "rgba(251, 191, 36, 0.4)";
          p.x += Math.sin(tick * 0.01 + i) * 0.3;
          p.y -= 0.6;
          if (p.y < 0) {
            p.y = height;
            p.x = Math.random() * width;
          }
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });

        // Beautiful luxury bird silhouettes sailing in sky
        ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
        ctx.lineWidth = 1.5;
        const birdX = (tick * 0.8) % (width + 60) - 30;
        ctx.beginPath();
        ctx.moveTo(birdX - 10, 30);
        ctx.quadraticCurveTo(birdX - 5, 25, birdX, 32);
        ctx.quadraticCurveTo(birdX + 5, 25, birdX + 10, 30);
        ctx.stroke();
      }

      // 3. Fitness Theme - Spark accelerator
      else if (theme === "fitness") {
        // Glowing red hotspot in lower center
        const radial = ctx.createRadialGradient(
          width / 2, height / 2 + 15, 5,
          width / 2, height / 2 + 15, 65
        );
        radial.addColorStop(0, "rgba(239, 68, 68, 0.3)");
        radial.addColorStop(1, "rgba(4, 7, 20, 0)");
        ctx.fillStyle = radial;
        ctx.beginPath();
        ctx.arc(width / 2, height / 2 + 15, 65, 0, Math.PI * 2);
        ctx.fill();

        // Expanding power shockwaves
        ctx.strokeStyle = `rgba(249, 115, 22, ${0.1 + (1 - (tick % 60) / 60) * 0.4})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(width / 2, height / 2 + 15, (tick % 60) * 1.5, 0, Math.PI * 2);
        ctx.stroke();

        // Energetic glowing fire sparks shoot upwards
        particles.forEach((p, i) => {
          p.color = `rgba(249, 115, 22, ${0.4 + Math.random() * 0.4})`;
          p.y -= p.speed * 1.8;
          p.x += Math.sin(tick * 0.04 + i) * 0.6;
          if (p.y < 0) {
            p.y = height - 20;
            p.x = width / 2 + (Math.random() - 0.5) * 40;
          }
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size + 1.2, 0, Math.PI * 2);
          ctx.fill();
        });

        // Performance graph line
        ctx.strokeStyle = "rgba(239, 68, 68, 0.6)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x < width; x += 15) {
          const yTarget = height - 35 + Math.sin(x * 0.05 + tick * 0.12) * 15 * (x / width);
          if (x === 0) ctx.moveTo(x, yTarget);
          else ctx.lineTo(x, yTarget);
        }
        ctx.stroke();
      }

      // 4. Crypto Theme - Ledger spheres
      else if (theme === "crypto") {
        // Draw spinning orbits
        ctx.save();
        ctx.translate(width / 2, height / 2);
        ctx.rotate(tick * 0.005);
        ctx.strokeStyle = "rgba(6, 182, 212, 0.2)";
        ctx.lineWidth = 1;
        
        ctx.beginPath();
        ctx.ellipse(0, 0, 80, 25, Math.PI / 6, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(0, 0, 75, 30, -Math.PI / 4, 0, Math.PI * 2);
        ctx.stroke();

        // Draw cyber coin in center
        ctx.fillStyle = "rgba(234, 179, 8, 0.25)";
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "rgba(234, 179, 8, 0.8)";
        ctx.lineWidth = 2;
        ctx.strokeRect(-12, -12, 24, 24);
        ctx.font = "bold 9px sans-serif";
        ctx.fillStyle = "#eab308";
        ctx.fillText("₿", -4, 3);
        ctx.restore();

        // Floating security dust data particles
        particles.forEach((p, i) => {
          p.color = i % 2 === 0 ? "rgba(6, 182, 212, 0.4)" : "rgba(234, 179, 8, 0.4)";
          p.x += Math.sin(tick * 0.02 + i) * 0.4;
          p.y += (Math.random() - 0.5) * 0.8;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // 5. Default Theme - Ethereal Cosmic Nebula
      else {
        // Draw colorful dual color fields (Pink & Skyblue)
        const pinkGrad = ctx.createRadialGradient(25, 25, 5, 25, 25, 120);
        pinkGrad.addColorStop(0, "rgba(236, 72, 153, 0.15)");
        pinkGrad.addColorStop(1, "rgba(4, 7, 20, 0)");
        ctx.fillStyle = pinkGrad;
        ctx.beginPath();
        ctx.arc(25, 25, 120, 0, Math.PI * 2);
        ctx.fill();

        const blueGrad = ctx.createRadialGradient(width - 25, height - 25, 5, width - 25, height - 25, 120);
        blueGrad.addColorStop(0, "rgba(14, 165, 233, 0.15)");
        blueGrad.addColorStop(1, "rgba(4, 7, 20, 0)");
        ctx.fillStyle = blueGrad;
        ctx.beginPath();
        ctx.arc(width - 25, height - 25, 120, 0, Math.PI * 2);
        ctx.fill();

        // Cosmic spiral particles swirling in center
        particles.forEach((p, i) => {
          p.color = `rgba(245, 158, 11, ${0.25 + Math.sin(tick * 0.03 + i) * 0.1})`;
          const angle = (p.angle || 0) + tick * 0.008;
          const radius = 35 + Math.sin(tick * 0.002 + i) * 25;
          p.x = width / 2 + Math.cos(angle) * radius;
          p.y = height / 2 + Math.sin(angle) * radius;

          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size + 0.5, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Render constant UI overlay indicators inside Video Screen
      ctx.fillStyle = "rgba(4, 7, 20, 0.45)";
      ctx.fillRect(5, 5, 75, 12);
      ctx.font = "6px monospace";
      ctx.fillStyle = "#10b981";
      ctx.fillText("● VEO LIVE STREAM", 10, 13);

      ctx.fillStyle = "rgba(4, 7, 20, 0.45)";
      ctx.fillRect(width - 60, 5, 55, 12);
      ctx.fillStyle = "#94a3b8";
      ctx.fillText("1080p • 60 FPS", width - 56, 13);

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [isPlaying, theme]);

  return (
    <div className="w-full bg-slate-950 rounded-2xl border border-slate-800/80 overflow-hidden relative shadow-2xl group flex flex-col">
      
      {/* Top Prompter Area - demonstrates Veo generative code context */}
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-2 flex items-center justify-between text-[10px]">
        <div className="flex items-center gap-1.5 text-slate-400 min-w-0">
          <Film className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span className="font-semibold font-mono text-amber-500 shrink-0">Veo v2.0 AI Video:</span>
          <span className="truncate italic text-slate-300">"{activePromptLabel}"</span>
        </div>
        <div className="flex items-center gap-1 shrink-0 text-slate-500 text-[8px] uppercase tracking-wider font-mono font-semibold bg-slate-950 px-1.5 py-0.5 rounded">
          <Sparkles className="w-2.5 h-2.5 text-amber-500 animate-spin" /> Rendered
        </div>
      </div>

      {/* Main Video View Container */}
      <div className="relative aspect-video w-full bg-slate-950 overflow-hidden flex items-center justify-center">
        <canvas 
          ref={canvasRef} 
          width={480} 
          height={270} 
          className="w-full h-full block object-cover"
        />

        {/* Interactive sound/play state overlay buttons */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 space-y-2">
          
          <div className="flex justify-between items-center text-[10px]">
            {/* Play/Pause control */}
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className="bg-slate-900/90 hover:bg-slate-800 p-1.5 rounded-lg text-slate-200 hover:text-amber-400 transition-colors cursor-pointer"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <span className="text-slate-300 font-mono font-medium">
                00:0{Math.floor(frameTime).toString().slice(0,1)} / 00:10
              </span>
            </div>

            {/* Muted toggle demo indicator */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="bg-slate-900/90 hover:bg-slate-800 p-1.5 rounded-lg text-slate-200 hover:text-amber-500 transition-colors cursor-pointer"
                title={isMuted ? "Unmute simulation" : "Mute simulation"}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Dummy Mini Timeline Scrubber */}
          <div className="w-full bg-slate-800/80 h-1 rounded-full overflow-hidden">
            <div 
              className="bg-amber-500 h-full rounded-full transition-all duration-100 ease-linear"
              style={{ width: `${(frameTime / 10) * 100}%` }}
            />
          </div>
        </div>

        {/* Video Overlay Watermark tag line */}
        <div className="absolute bottom-3 left-3 bg-slate-950/70 backdrop-blur-sm border border-slate-800/80 px-2.5 py-1 rounded-lg text-left pointer-events-none group-hover:opacity-30 transition-opacity">
          <div className="text-[10px] font-bold text-white leading-none">{sponsorName}</div>
          <div className="text-[8px] text-amber-400 leading-tight mt-0.5">{sponsorTagline}</div>
        </div>
      </div>

      {/* Embedded visual alert that states this was dynamic */}
      <div className="bg-slate-950 py-2 border-t border-slate-900 px-4 flex justify-between items-center text-[9px] text-slate-500 font-mono">
        <span className="flex items-center gap-1">
          <MonitorPlay className="w-3 h-3 text-sky-400" />
          Dynamischer Veo HQ-Produktclip
        </span>
        <span className="text-emerald-400 font-semibold">
          100% KI-generiert
        </span>
      </div>
    </div>
  );
}
