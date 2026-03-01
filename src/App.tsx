import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Wind, 
  Settings2, 
  Activity, 
  Info, 
  ChevronRight, 
  Gauge,
  Zap,
  Maximize2
} from 'lucide-react';
import { generateNACA4, generateKF, Point } from './utils/airfoil';
import WindTunnel from './components/WindTunnel';

type AirfoilType = 'NACA' | 'KF';

export default function App() {
  // Airfoil State
  const [type, setType] = useState<AirfoilType>('NACA');
  const [nacaCode, setNacaCode] = useState('2412');
  const [kfType, setKfType] = useState<'KF-1' | 'KF-2' | 'KF-3' | 'KF-4'>('KF-2');
  const [kfThickness, setKfThickness] = useState(0.09);
  const [kfStepPos, setKfStepPos] = useState(0.5);
  
  // Tunnel State
  const [alpha, setAlpha] = useState(5);
  const [airspeed, setAirspeed] = useState(40);
  const [stats, setStats] = useState({ lift: 0, drag: 0 });

  // Derived Airfoil Points
  const points = useMemo(() => {
    if (type === 'NACA') {
      return generateNACA4(nacaCode);
    } else {
      return generateKF(kfType, kfThickness, kfStepPos);
    }
  }, [type, nacaCode, kfType, kfThickness, kfStepPos]);

  const handleNacaChange = (idx: number, val: string) => {
    const newCode = nacaCode.split('');
    newCode[idx] = val;
    setNacaCode(newCode.join(''));
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-emerald-500/30">
      {/* Header */}
      <header className="border-b border-white/5 bg-black/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Wind className="w-5 h-5 text-black" />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-tight uppercase">AeroStream</h1>
              <p className="text-[10px] text-white/40 font-mono uppercase tracking-widest">Virtual Wind Tunnel v1.0</p>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4 px-4 py-1.5 bg-white/5 rounded-full border border-white/10">
              <div className="flex flex-col items-end">
                <span className="text-[9px] text-white/40 uppercase font-mono">Environment</span>
                <span className="text-xs font-medium">Sea Level (1.225 kg/m³)</span>
              </div>
              <div className="w-px h-6 bg-white/10" />
              <div className="flex flex-col items-end">
                <span className="text-[9px] text-white/40 uppercase font-mono">Fluid</span>
                <span className="text-xs font-medium">Air (Dry)</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Sidebar: Controls */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          <section className="bg-white/5 rounded-2xl border border-white/10 p-5 flex flex-col gap-6">
            <div className="flex items-center gap-2 text-emerald-400">
              <Settings2 className="w-4 h-4" />
              <h2 className="text-xs font-bold uppercase tracking-wider">Airfoil Profile</h2>
            </div>

            <div className="flex bg-black/40 p-1 rounded-xl border border-white/5">
              <button 
                onClick={() => setType('NACA')}
                className={`flex-1 py-2 text-[11px] font-bold uppercase tracking-wider rounded-lg transition-all ${type === 'NACA' ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/60'}`}
              >
                NACA 4-Digit
              </button>
              <button 
                onClick={() => setType('KF')}
                className={`flex-1 py-2 text-[11px] font-bold uppercase tracking-wider rounded-lg transition-all ${type === 'KF' ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white/60'}`}
              >
                KF-Step
              </button>
            </div>

            <div className="space-y-6">
              {type === 'NACA' ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-4 gap-2">
                    {nacaCode.split('').map((digit, i) => (
                      <div key={i} className="flex flex-col gap-1.5">
                        <label className="text-[9px] text-white/40 uppercase font-mono text-center">
                          {i === 0 ? 'Camber' : i === 1 ? 'Pos' : 'Thick'}
                        </label>
                        <select 
                          value={digit}
                          onChange={(e) => handleNacaChange(i, e.target.value)}
                          className="bg-black/60 border border-white/10 rounded-lg py-2 text-center text-sm font-mono focus:border-emerald-500/50 outline-none"
                        >
                          {Array.from({ length: 10 }).map((_, n) => (
                            <option key={n} value={n}>{n}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] text-white/30 leading-relaxed italic">
                    NACA {nacaCode}: {parseInt(nacaCode[0])}% max camber at {parseInt(nacaCode[1]) * 10}% chord, {parseInt(nacaCode.substring(2))}% thickness.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] text-white/40 uppercase font-mono">Step Configuration</label>
                    <select 
                      value={kfType}
                      onChange={(e) => setKfType(e.target.value as any)}
                      className="w-full bg-black/60 border border-white/10 rounded-lg p-2 text-sm outline-none"
                    >
                      <option value="KF-1">KF-1 (Bottom Step)</option>
                      <option value="KF-2">KF-2 (Top Step)</option>
                      <option value="KF-3">KF-3 (Top & Bottom)</option>
                    </select>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] text-white/40 uppercase font-mono">Thickness</label>
                      <span className="text-[10px] font-mono text-emerald-400">{(kfThickness * 100).toFixed(1)}%</span>
                    </div>
                    <input 
                      type="range" min="0.02" max="0.2" step="0.01" value={kfThickness}
                      onChange={(e) => setKfThickness(parseFloat(e.target.value))}
                      className="w-full accent-emerald-500"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] text-white/40 uppercase font-mono">Step Position</label>
                      <span className="text-[10px] font-mono text-emerald-400">{(kfStepPos * 100).toFixed(0)}%</span>
                    </div>
                    <input 
                      type="range" min="0.2" max="0.8" step="0.05" value={kfStepPos}
                      onChange={(e) => setKfStepPos(parseFloat(e.target.value))}
                      className="w-full accent-emerald-500"
                    />
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className="bg-white/5 rounded-2xl border border-white/10 p-5 flex flex-col gap-6">
            <div className="flex items-center gap-2 text-emerald-400">
              <Wind className="w-4 h-4" />
              <h2 className="text-xs font-bold uppercase tracking-wider">Tunnel Parameters</h2>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] text-white/40 uppercase font-mono">Angle of Attack</label>
                  <span className="text-[10px] font-mono text-emerald-400">{alpha.toFixed(1)}°</span>
                </div>
                <input 
                  type="range" min="-15" max="25" step="0.5" value={alpha}
                  onChange={(e) => setAlpha(parseFloat(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] text-white/40 uppercase font-mono">Airspeed</label>
                  <span className="text-[10px] font-mono text-emerald-400">{airspeed.toFixed(0)} m/s</span>
                </div>
                <input 
                  type="range" min="5" max="100" step="1" value={airspeed}
                  onChange={(e) => setAirspeed(parseFloat(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Center: Wind Tunnel Display */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          <div className="aspect-[4/3] w-full">
            <WindTunnel 
              points={points} 
              alpha={alpha} 
              airspeed={airspeed} 
              onStatsUpdate={setStats} 
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-1">
              <span className="text-[9px] text-white/40 uppercase font-mono tracking-wider">Lift Force</span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-emerald-400">{stats.lift.toFixed(2)}</span>
                <span className="text-[10px] text-white/40 font-mono">N</span>
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-1">
              <span className="text-[9px] text-white/40 uppercase font-mono tracking-wider">Drag Force</span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-rose-400">{stats.drag.toFixed(2)}</span>
                <span className="text-[10px] text-white/40 font-mono">N</span>
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-1">
              <span className="text-[9px] text-white/40 uppercase font-mono tracking-wider">L/D Ratio</span>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-blue-400">{(stats.lift / (stats.drag || 1)).toFixed(2)}</span>
                <span className="text-[10px] text-white/40 font-mono">Eff.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Analysis & Info */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          <section className="bg-white/5 rounded-2xl border border-white/10 p-5 flex flex-col gap-4">
            <div className="flex items-center gap-2 text-emerald-400">
              <Activity className="w-4 h-4" />
              <h2 className="text-xs font-bold uppercase tracking-wider">Live Telemetry</h2>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-[10px] text-white/40 uppercase font-mono">Reynolds Number</span>
                <span className="text-xs font-mono">~{(airspeed * 1 * 68459).toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/5">
                <span className="text-[10px] text-white/40 uppercase font-mono">Dynamic Pressure</span>
                <span className="text-xs font-mono">{(0.5 * 1.225 * airspeed * airspeed).toFixed(1)} Pa</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-[10px] text-white/40 uppercase font-mono">Stall Warning</span>
                <span className={`text-xs font-mono ${alpha > 18 ? 'text-rose-500 animate-pulse' : 'text-emerald-500'}`}>
                  {alpha > 18 ? 'CRITICAL' : 'NOMINAL'}
                </span>
              </div>
            </div>
          </section>

          <section className="bg-emerald-500/5 rounded-2xl border border-emerald-500/20 p-5 flex flex-col gap-4">
            <div className="flex items-center gap-2 text-emerald-400">
              <Info className="w-4 h-4" />
              <h2 className="text-xs font-bold uppercase tracking-wider">Technical Notes</h2>
            </div>
            <div className="space-y-3 text-[11px] text-white/60 leading-relaxed">
              <p>
                <strong className="text-white">NACA 4-Digit:</strong> Standardized profiles defined by camber, position, and thickness.
              </p>
              <p>
                <strong className="text-white">KF-Step:</strong> Kline-Fogelman airfoils use steps to create trapped vortices, potentially improving stability and lift at high angles of attack.
              </p>
              <p className="p-3 bg-black/40 rounded-lg border border-white/5 italic">
                Visualization uses a potential flow approximation with source/vortex influence for real-time streamline rendering.
              </p>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-white/5 py-8">
        <div className="max-w-[1600px] mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-[10px] text-white/20 uppercase font-mono tracking-widest">
            © 2026 AeroStream Aerospace Dynamics
          </div>
          <div className="flex gap-6">
            <a href="#" className="text-[10px] text-white/40 hover:text-white transition-colors uppercase font-mono tracking-widest">Documentation</a>
            <a href="#" className="text-[10px] text-white/40 hover:text-white transition-colors uppercase font-mono tracking-widest">Export Data</a>
            <a href="#" className="text-[10px] text-white/40 hover:text-white transition-colors uppercase font-mono tracking-widest">System Status</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
