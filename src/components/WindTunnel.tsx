import React, { useEffect, useRef, useState } from 'react';
import { Point } from '../utils/airfoil';
import { PanelSolver } from '../utils/physics';

interface WindTunnelProps {
  points: Point[];
  alpha: number;
  airspeed: number;
  onStatsUpdate: (stats: { lift: number; drag: number }) => void;
}

const WindTunnel: React.FC<WindTunnelProps> = ({ points, alpha, airspeed, onStatsUpdate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const solverRef = useRef<PanelSolver | null>(null);
  const particlesRef = useRef<{ x: number; y: number; age: number }[]>([]);
  const requestRef = useRef<number>(0);

  // Initialize solver when points change
  useEffect(() => {
    solverRef.current = new PanelSolver(points);
  }, [points]);

  // Animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const scale = 300; // Pixels per unit chord
    const offsetX = width / 3;
    const offsetY = height / 2;

    const animate = () => {
      if (!solverRef.current) return;

      // Update stats
      const stats = solverRef.current.solve(alpha, airspeed);
      onStatsUpdate(stats);

      // Clear canvas
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, width, height);

      // Draw Grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 50) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Update and draw particles (smoke)
      const numStreamlines = 15;
      
      // Spawn new particles if needed
      if (particlesRef.current.length < numStreamlines * 60) {
        for (let i = 0; i < numStreamlines; i++) {
          const startY = (i - numStreamlines / 2) * 45 + offsetY;
          particlesRef.current.push({
            x: -100,
            y: startY,
            age: 0
          });
        }
      }

      const newParticles: { x: number; y: number; age: number }[] = [];
      
      particlesRef.current.forEach((p) => {
        // Convert screen to world
        const worldX = (p.x - offsetX) / scale;
        const worldY = -(p.y - offsetY) / scale;

        // Get velocity from solver
        const vel = solverRef.current!.getVelocityAt(worldX, worldY, alpha, airspeed / 10);
        
        // Update position
        const prevX = p.x;
        const prevY = p.y;
        p.x += vel.x * 2.5;
        p.y -= vel.y * 2.5;
        p.age += 1;

        if (p.x < width + 100 && p.age < 400) {
          newParticles.push(p);
          
          // Draw a small line segment for the "stripe" effect
          const opacity = Math.min(1, (400 - p.age) / 100) * 0.4;
          ctx.strokeStyle = `rgba(180, 220, 255, ${opacity})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(prevX, prevY);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();

          // Add a glow at the head
          ctx.fillStyle = `rgba(200, 240, 255, ${opacity * 1.5})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 0.8, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      particlesRef.current = newParticles;

      // Draw Airfoil
      ctx.save();
      ctx.translate(offsetX, offsetY);
      ctx.rotate((-alpha * Math.PI) / 180);
      
      ctx.beginPath();
      ctx.moveTo(points[0].x * scale, -points[0].y * scale);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x * scale, -points[i].y * scale);
      }
      ctx.closePath();
      
      // Fill wing
      const gradient = ctx.createLinearGradient(0, -50, 0, 50);
      gradient.addColorStop(0, '#222');
      gradient.addColorStop(0.5, '#444');
      gradient.addColorStop(1, '#111');
      ctx.fillStyle = gradient;
      ctx.fill();
      
      // Stroke wing
      ctx.strokeStyle = '#888';
      ctx.lineWidth = 2;
      ctx.stroke();
      
      ctx.restore();

      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, [points, alpha, airspeed, onStatsUpdate]);

  return (
    <div className="relative w-full h-full bg-black overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
      <canvas
        ref={canvasRef}
        width={1200}
        height={800}
        className="w-full h-full object-cover"
      />
      <div className="absolute top-4 left-4 flex flex-col gap-1">
        <div className="text-[10px] uppercase tracking-widest text-white/40 font-mono">Status</div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-mono text-emerald-500 uppercase">Wind Tunnel Active</span>
        </div>
      </div>
    </div>
  );
};

export default WindTunnel;
