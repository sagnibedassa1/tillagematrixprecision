
import React from 'react';
import { Globe, Sprout, Cpu, Brain, GitMerge, Zap, ArrowDown } from 'lucide-react';

export const DigitalTwinArchitecture: React.FC = () => {
  return (
    <div className="w-full p-6 bg-slate-900 rounded-xl border border-slate-700 relative overflow-hidden select-none">
      {/* Background Grid FX */}
      <div className="absolute inset-0 opacity-10" 
           style={{ backgroundImage: 'linear-gradient(rgba(56, 189, 248, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.1) 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-6">
        
        {/* Top Row: 3 Models */}
        <div className="grid grid-cols-3 gap-4 w-full">
          {/* Model 1 */}
          <div className="bg-slate-800/80 border border-cyan-500/30 rounded-xl p-4 flex flex-col items-center text-center shadow-[0_0_15px_rgba(6,182,212,0.1)] relative group">
            <div className="absolute inset-0 bg-cyan-500/5 rounded-xl group-hover:bg-cyan-500/10 transition-colors"></div>
            <div className="bg-cyan-900/30 p-2 rounded-full mb-2 border border-cyan-500/50">
              <Globe className="text-cyan-400 w-6 h-6" />
            </div>
            <h4 className="text-cyan-300 font-bold text-sm mb-1">Model 1</h4>
            <div className="text-[10px] text-slate-300 font-mono">Biogeochem<br/>(LPJmL)</div>
            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2">
                <ArrowDown className="text-cyan-500/50 w-4 h-4 animate-bounce" />
            </div>
          </div>

          {/* Model 2 */}
          <div className="bg-slate-800/80 border border-cyan-500/30 rounded-xl p-4 flex flex-col items-center text-center shadow-[0_0_15px_rgba(6,182,212,0.1)] relative group">
            <div className="absolute inset-0 bg-cyan-500/5 rounded-xl group-hover:bg-cyan-500/10 transition-colors"></div>
            <div className="bg-cyan-900/30 p-2 rounded-full mb-2 border border-cyan-500/50">
              <Sprout className="text-cyan-400 w-6 h-6" />
            </div>
            <h4 className="text-cyan-300 font-bold text-sm mb-1">Model 2</h4>
            <div className="text-[10px] text-slate-300 font-mono">Crop-Soil<br/>(DSSAT/APSIM)</div>
            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2">
                <ArrowDown className="text-cyan-500/50 w-4 h-4 animate-bounce delay-100" />
            </div>
          </div>

          {/* Model 3 */}
          <div className="bg-slate-800/80 border border-cyan-500/30 rounded-xl p-4 flex flex-col items-center text-center shadow-[0_0_15px_rgba(6,182,212,0.1)] relative group">
            <div className="absolute inset-0 bg-cyan-500/5 rounded-xl group-hover:bg-cyan-500/10 transition-colors"></div>
            <div className="bg-cyan-900/30 p-2 rounded-full mb-2 border border-cyan-500/50">
              <Cpu className="text-cyan-400 w-6 h-6" />
            </div>
            <h4 className="text-cyan-300 font-bold text-sm mb-1">Model 3</h4>
            <div className="text-[10px] text-slate-300 font-mono">ML Surrogate<br/>Prediction</div>
            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2">
                <ArrowDown className="text-cyan-500/50 w-4 h-4 animate-bounce delay-200" />
            </div>
          </div>
        </div>

        {/* Middle Layer: Intelligence */}
        <div className="w-full relative">
            <div className="absolute inset-x-0 top-1/2 h-px bg-cyan-500/20"></div>
            <div className="relative bg-slate-900 border border-cyan-500/50 rounded-lg py-2 px-6 flex justify-between items-center shadow-[0_0_20px_rgba(6,182,212,0.15)] mx-4">
                <div className="h-full absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-transparent via-cyan-500 to-transparent opacity-50"></div>
                <div className="h-full absolute right-0 top-0 bottom-0 w-1 bg-gradient-to-b from-transparent via-cyan-500 to-transparent opacity-50"></div>
                
                {/* Simulated Waveform */}
                <div className="flex gap-1 items-center opacity-30">
                    {[...Array(10)].map((_, i) => (
                        <div key={i} className="w-1 bg-cyan-400 rounded-full animate-pulse" style={{ height: Math.random() * 16 + 4 + 'px', animationDelay: i * 0.1 + 's' }}></div>
                    ))}
                </div>

                <span className="text-cyan-100 font-bold text-sm tracking-widest uppercase">Integrated Intelligence Layer</span>

                <div className="flex gap-1 items-center opacity-30">
                    {[...Array(10)].map((_, i) => (
                        <div key={i} className="w-1 bg-cyan-400 rounded-full animate-pulse" style={{ height: Math.random() * 16 + 4 + 'px', animationDelay: i * 0.1 + 's' }}></div>
                    ))}
                </div>
            </div>
            <div className="flex justify-center mt-2">
                <ArrowDown className="text-cyan-400 w-6 h-6 animate-pulse" />
            </div>
        </div>

        {/* Bottom Layer: AI Power Digital Twin */}
        <div className="w-full bg-gradient-to-b from-slate-800 to-slate-900 border-2 border-amber-500/50 rounded-xl p-5 shadow-[0_0_25px_rgba(245,158,11,0.15)] relative overflow-hidden">
            {/* Glow effects */}
            <div className="absolute -top-10 -left-10 w-24 h-24 bg-amber-500/20 blur-3xl rounded-full"></div>
            <div className="absolute -bottom-10 -right-10 w-24 h-24 bg-purple-500/20 blur-3xl rounded-full"></div>

            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-amber-500/10 rounded-lg border border-amber-500/50 shadow-inner">
                        <Brain className="text-amber-400 w-8 h-8" />
                    </div>
                    <div>
                        <h3 className="text-amber-100 font-bold text-lg">Model 4: AI Power Digital Twin</h3>
                        <p className="text-amber-500/60 text-xs uppercase tracking-wider font-semibold">Fusion & Decision Core</p>
                    </div>
                </div>

                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-900/50 px-3 py-1.5 rounded-lg border border-slate-700">
                        <GitMerge size={14} className="text-purple-400" />
                        <span>Model Fusion & Orchestration</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-900/50 px-3 py-1.5 rounded-lg border border-slate-700">
                        <Zap size={14} className="text-yellow-400" />
                        <span>Optimization (ξ, straw return)</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-900/50 px-3 py-1.5 rounded-lg border border-slate-700">
                        <Brain size={14} className="text-emerald-400" />
                        <span>Explainable AI Decision Support</span>
                    </div>
                </div>
            </div>
        </div>

      </div>
    </div>
  );
};
