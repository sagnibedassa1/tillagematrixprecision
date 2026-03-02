
import React, { useState, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  Brain, Cpu, Database, Network, Zap, 
  GitMerge, CheckCircle, AlertCircle, 
  ArrowDown, Activity, Sparkles, RefreshCw, Layers, Globe,
  BarChart, Calculator
} from 'lucide-react';
import { SimulationParams, TillageType } from '../types';
import { DigitalTwinArchitecture } from './DigitalTwinArchitecture';
import { runLPJmL, runDSSAT, runAPSIM, LPJmLState } from '../services/digitalTwinModels';

interface Props {
  params: SimulationParams;
  onOptimize: (newParams: Partial<SimulationParams>) => void;
}

interface Insight {
  type: 'optimization' | 'risk' | 'fusion';
  content: string;
}

interface ModelOutputs {
  lpjml?: { delta_soc: number; residue_decay: number };
  dssat?: { yield: number; water_stress: number };
  apsim?: { root_growth_index: number };
}

export const AIPowerModel: React.FC<Props> = ({ params, onOptimize }) => {
  const [fusionStatus, setFusionStatus] = useState<'Active' | 'Optimizing'>('Active');
  const [insights, setInsights] = useState<Insight[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [modelOutputs, setModelOutputs] = useState<ModelOutputs>({});

  // HGA Optimization State
  const [optimizationScore, setOptimizationScore] = useState(82);
  const [xiParameter, setXiParameter] = useState(0.5); // Tillage Intensity (0-1)

  // Trigger XAI Analysis on param change
  useEffect(() => {
    generateXAIReport();
  }, [params.tillage, params.residue, params.soil]);

  const generateXAIReport = async () => {
    setIsThinking(true);
    // Simulate processing time or use real AI if key exists
    if (process.env.API_KEY) {
       try {
         const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
         const prompt = `Analyze this digital twin state:
         - Tillage: ${params.tillage}
         - Soil: ${params.soil}
         - Residue: ${params.residue}
         
         Provide 2 short insights:
         1. Optimization Tip (related to Model 4 fusion)
         2. Risk Assessment (biophysical)
         
         Return JSON: { "insights": [{ "type": "optimization", "content": "..." }, { "type": "risk", "content": "..." }] }`;

         const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: { responseMimeType: "application/json" }
         });
         
         const text = response.text || "{}";
         const json = JSON.parse(text);
         if (json.insights) setInsights(json.insights);
       } catch (e) {
         console.error(e);
         fallbackInsights();
       }
    } else {
        await new Promise(r => setTimeout(r, 1500));
        fallbackInsights();
    }
    setIsThinking(false);
  };

  const fallbackInsights = () => {
    setInsights([
      { type: 'optimization', content: 'HGA suggests reducing Tillage Intensity (ξ) by 0.1 to maximize SOC.' },
      { type: 'risk', content: 'Fusion Layer detected potential N-leaching in Model 2 outputs.' }
    ]);
  };

  const runOptimization = () => {
    setFusionStatus('Optimizing');
    let step = 0;
    
    // Initial State for LPJmL
    const initialState: LPJmLState = {
        soc: 45.0, // Base SOC t/ha
        straw: 5000 // Base Residue kg/ha
    };

    const interval = setInterval(() => {
        step++;
        // 1. Mutate Intensity (xi) via HGA simulation
        const newXi = Math.min(1, Math.max(0, xiParameter + (Math.random() - 0.5) * 0.1));
        setXiParameter(newXi);
        
        // 2. Run LPJmL Wrapper in Real-time loop
        const lpjmlResult = runLPJmL(initialState, newXi);
        setModelOutputs(prev => ({ ...prev, lpjml: lpjmlResult }));

        if (step > 10) {
            clearInterval(interval);
            setFusionStatus('Active');
            setOptimizationScore(98);
            
            // 3. Final Integration with DSSAT & APSIM
            const dssatResult = runDSSAT(params.soil, "Normal");
            const tillageDepth = params.tillage.includes("Deep") ? 25 : 10;
            const apsimResult = runAPSIM(tillageDepth, 5000);
            
            setModelOutputs(prev => ({ ...prev, dssat: dssatResult, apsim: apsimResult }));

            setInsights(prev => [{ 
                type: 'fusion', 
                content: `Multi-model Consensus: Yield ${dssatResult.yield} t/ha | SOC Flux ${lpjmlResult.delta_soc.toFixed(1)} | Root Index ${apsimResult.root_growth_index}` 
            }, ...prev]);
        }
    }, 200);
  };

  return (
    <div className="bg-slate-900 rounded-xl border border-slate-700 overflow-hidden flex flex-col h-full shadow-2xl">
      {/* Header */}
      <div className="p-4 border-b border-slate-700 bg-slate-800/50 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-lg shadow-lg shadow-indigo-500/20">
            <Brain className="text-white" size={20} />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">Model 4: AI Power Digital Twin</h3>
            <p className="text-[10px] text-slate-400">Integrated Intelligence Layer • v4.2.0</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
            <span className={`flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border ${fusionStatus === 'Optimizing' ? 'bg-amber-500/20 border-amber-500/30 text-amber-400' : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'}`}>
                {fusionStatus === 'Optimizing' ? <RefreshCw size={10} className="animate-spin"/> : <Activity size={10} />}
                {fusionStatus}
            </span>
        </div>
      </div>

      <div className="p-4 space-y-6 overflow-y-auto custom-scrollbar flex-1">
        
        {/* Architecture Visualization */}
        <div className="mb-4">
            <DigitalTwinArchitecture />
        </div>

        {/* Optimization Engine */}
        <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-4 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                <Zap size={48} />
            </div>
            
            <div className="flex justify-between items-center mb-3">
                <h4 className="text-xs font-bold text-slate-300 flex items-center gap-2">
                    <Cpu size={14} className="text-amber-400" />
                    HGA Optimization Loop
                </h4>
                <button 
                    onClick={runOptimization}
                    disabled={fusionStatus === 'Optimizing'}
                    className="px-2 py-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed rounded text-[10px] text-white font-bold transition-colors flex items-center gap-1"
                >
                    <RefreshCw size={10} className={fusionStatus === 'Optimizing' ? "animate-spin" : ""} />
                    {fusionStatus === 'Optimizing' ? 'TUNING...' : 'RUN SOLVER'}
                </button>
            </div>

            <div className="space-y-4">
                {/* Intensity Parameter */}
                <div>
                    <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                        <span>Tillage Intensity (ξ) - LPJmL Input</span>
                        <span className="text-white font-mono">{xiParameter.toFixed(3)}</span>
                    </div>
                    <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 transition-all duration-300"
                            style={{ width: `${xiParameter * 100}%` }}
                        ></div>
                    </div>
                </div>

                {/* Model Coupling Outputs */}
                {modelOutputs.lpjml && (
                    <div className="grid grid-cols-2 gap-2 mt-2">
                        <div className="bg-slate-900/50 p-2 rounded border border-slate-700">
                            <span className="text-[9px] text-slate-500 block mb-1">LPJmL Carbon Flux</span>
                            <div className="flex items-center gap-2">
                                <Activity size={12} className="text-emerald-500" />
                                <span className="text-xs font-mono text-emerald-400">{modelOutputs.lpjml.delta_soc.toFixed(2)}</span>
                            </div>
                        </div>
                        <div className="bg-slate-900/50 p-2 rounded border border-slate-700">
                            <span className="text-[9px] text-slate-500 block mb-1">LPJmL Residue Decay</span>
                            <div className="flex items-center gap-2">
                                <Layers size={12} className="text-amber-500" />
                                <span className="text-xs font-mono text-amber-400">{modelOutputs.lpjml.residue_decay.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                )}

                {modelOutputs.dssat && (
                    <div className="flex gap-2 text-[10px] text-slate-400 bg-slate-900/30 p-2 rounded border border-slate-800">
                        <div className="flex items-center gap-1">
                            <Globe size={10} className="text-blue-400"/>
                            DSSAT Yield: <span className="text-white">{modelOutputs.dssat.yield} t/ha</span>
                        </div>
                        <span className="text-slate-600">|</span>
                        <div className="flex items-center gap-1">
                            <Calculator size={10} className="text-purple-400"/>
                            APSIM Root Idx: <span className="text-white">{modelOutputs.apsim?.root_growth_index}</span>
                        </div>
                    </div>
                )}
                
                <div className="flex items-center justify-between bg-slate-900/50 p-2 rounded border border-slate-700/50">
                    <span className="text-[10px] text-slate-400">Global Convergence</span>
                    <div className="flex items-center gap-2">
                        <div className="flex gap-0.5">
                            {[1,2,3,4,5].map(i => (
                                <div key={i} className={`w-1 h-2 rounded-sm ${i * 20 <= optimizationScore ? 'bg-emerald-500' : 'bg-slate-700'}`}></div>
                            ))}
                        </div>
                        <span className="text-xs font-bold text-emerald-400">{optimizationScore}%</span>
                    </div>
                </div>
            </div>
        </div>

        {/* XAI Output */}
        <div className="space-y-2">
            <h4 className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-2">
                <Sparkles size={12} className="text-purple-400" />
                Explainable Decisions
            </h4>
            
            {isThinking ? (
                <div className="p-3 rounded-lg border border-slate-700 bg-slate-800/30 flex items-center gap-2 text-xs text-slate-400">
                    <Network size={14} className="animate-pulse text-purple-500"/>
                    Aggregating multi-model inferences...
                </div>
            ) : (
                <div className="space-y-2">
                    {insights.map((insight, idx) => (
                        <div key={idx} className="p-3 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 transition-colors flex gap-3 group">
                            <div className={`mt-0.5 shrink-0 ${insight.type === 'risk' ? 'text-red-400' : 'text-emerald-400'}`}>
                                {insight.type === 'risk' ? <AlertCircle size={14} /> : <CheckCircle size={14} />}
                            </div>
                            <div>
                                <p className="text-xs text-slate-300 leading-relaxed group-hover:text-white transition-colors">
                                    {insight.content}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>

      </div>
      
      {/* Footer Status */}
      <div className="p-2 bg-slate-950 border-t border-slate-800 flex justify-between items-center text-[9px] text-slate-500 font-mono">
        <span>PID: 8842-A</span>
        <span className="flex items-center gap-1">
             <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
             LIVE STREAM
        </span>
      </div>
    </div>
  );
};
