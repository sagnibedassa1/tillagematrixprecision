
import React, { useState } from 'react';
import { 
  Database, Cpu, Globe, Server, Layers, FileCode, 
  ArrowRight, Box, Terminal, FolderTree, Code,
  GitBranch, PlayCircle, Settings, Activity
} from 'lucide-react';

// --- Architecture Data & Code Snippets ---

const REPO_TREE = [
  { name: 'frontend/', type: 'folder', children: ['src/components/', 'api/apiClient.ts', 'App.tsx'] },
  { name: 'backend/', type: 'folder', children: ['app/main.py', 'app/api/', 'app/models/'] },
  { name: 'simulation/', type: 'folder', children: ['ecosystem_model.py', 'crop_model.py', 'digital_twin.py'] },
  { name: 'ml/', type: 'folder', children: ['feature_engineering.py', 'surrogate_model.py', 'train.py'] },
  { name: 'optimization/', type: 'folder', children: ['hybrid_ga.py'] },
  { name: 'docker-compose.yml', type: 'file' }
];

const CODE_SNIPPETS: Record<string, string> = {
  'backend-main': `# backend/app/main.py
from fastapi import FastAPI
from api import scenarios, simulation, optimization, xai

app = FastAPI(
    title="Digital Twin Framework",
    version="1.0.0"
)

app.include_router(scenarios.router, prefix="/scenarios")
app.include_router(simulation.router, prefix="/simulate")
app.include_router(optimization.router, prefix="/optimize")
app.include_router(xai.router, prefix="/xai")`,

  'simulation-core': `# simulation/digital_twin.py
from simulation.ecosystem_model import run_ecosystem_model
from simulation.crop_model import run_crop_model

def run_digital_twin(state):
    # Couple Ecosystem and Crop models
    eco = run_ecosystem_model(state["soil"], state["intensity_xi"])
    crop = run_crop_model(state["soil"], state["straw"])

    return {
        "delta_soc": eco["delta_soc"],
        "yield": crop["yield"]
    }`,

  'optimization-ga': `# optimization/hybrid_ga.py
import random

def fitness(sol):
    return sol["delta_soc"] * 0.6 + sol["yield"] * 0.4

def hybrid_ga(population, generations=30):
    for _ in range(generations):
        population = sorted(population, key=fitness, reverse=True)
        elite = population[:5]
        population = elite + [
            mutate(random.choice(elite)) for _ in range(10)
        ]
    return population[0]`,

  'ml-surrogate': `# ml/surrogate_model.py
from sklearn.ensemble import RandomForestRegressor

class SurrogateModel:
    def __init__(self):
        self.model = RandomForestRegressor(n_estimators=300)

    def predict(self, X):
        return self.model.predict(X)`,
        
  'frontend-api': `// frontend/src/api/apiClient.ts
export async function simulateScenario(data: any) {
  const res = await fetch("/simulate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
}`
};

interface ArchNodeProps {
  id: string;
  title: string;
  icon: React.ReactNode;
  color: string;
  description: string;
  snippetKey?: string;
  active: boolean;
  onClick: () => void;
}

const ArchNode: React.FC<ArchNodeProps> = ({ title, icon, color, description, active, onClick }) => (
  <div 
    onClick={onClick}
    className={`relative group cursor-pointer transition-all duration-300 ${active ? 'scale-105' : 'hover:scale-102'}`}
  >
    <div className={`absolute inset-0 bg-${color}-500 blur opacity-20 group-hover:opacity-40 rounded-xl transition-opacity`}></div>
    <div className={`relative bg-slate-800 border ${active ? `border-${color}-400 ring-1 ring-${color}-400/50` : 'border-slate-700'} rounded-xl p-4 h-full`}>
      <div className="flex items-center gap-3 mb-2">
        <div className={`p-2 rounded-lg bg-${color}-500/20 text-${color}-400`}>
          {icon}
        </div>
        <h4 className="font-bold text-slate-100 text-sm">{title}</h4>
      </div>
      <p className="text-xs text-slate-400 leading-relaxed">{description}</p>
      
      {active && (
        <div className="absolute -right-2 -top-2 w-4 h-4 bg-white rounded-full flex items-center justify-center animate-pulse">
            <div className={`w-2 h-2 rounded-full bg-${color}-500`}></div>
        </div>
      )}
    </div>
  </div>
);

const ConnectionLine = ({ vertical = false, height = 24 }) => (
  <div className={`flex items-center justify-center ${vertical ? 'h-full flex-col' : 'w-full'}`}>
    {vertical ? (
       <div className={`w-0.5 bg-slate-600`} style={{ height: `${height}px` }}></div>
    ) : (
       <div className="h-0.5 w-full bg-slate-600 relative">
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-slate-400 rounded-full"></div>
       </div>
    )}
  </div>
);

export const SystemArchitecture: React.FC = () => {
  const [activeSnippet, setActiveSnippet] = useState<string>('backend-main');
  const [activeView, setActiveView] = useState<'diagram' | 'files'>('diagram');

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <div className="flex items-center gap-3 mb-1">
              <div className="p-2 bg-slate-900 rounded-lg text-white">
                <Settings size={20} />
              </div>
              <h2 className="text-2xl font-bold text-slate-800">System Architecture Blueprint</h2>
           </div>
           <p className="text-slate-500 text-sm">Interactive visualization of the Full-Stack Digital Twin Framework.</p>
        </div>
        <div className="flex bg-white rounded-lg p-1 border border-slate-200 shadow-sm">
            <button 
                onClick={() => setActiveView('diagram')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md flex items-center gap-2 transition-all ${activeView === 'diagram' ? 'bg-slate-800 text-white shadow' : 'text-slate-500 hover:bg-slate-50'}`}
            >
                <Activity size={14} /> Live Architecture
            </button>
            <button 
                onClick={() => setActiveView('files')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md flex items-center gap-2 transition-all ${activeView === 'files' ? 'bg-slate-800 text-white shadow' : 'text-slate-500 hover:bg-slate-50'}`}
            >
                <FolderTree size={14} /> Repo Structure
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Visual Diagram */}
        <div className="lg:col-span-7 space-y-8 bg-slate-900 p-8 rounded-2xl shadow-2xl relative overflow-hidden border border-slate-800">
          
          {/* Background Grid */}
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

          {activeView === 'diagram' ? (
            <div className="relative z-10 space-y-4">
                
                {/* Layer 1: Frontend */}
                <div className="flex justify-center">
                    <div className="w-2/3">
                        <ArchNode 
                            id="frontend"
                            title="Frontend (Web UI)" 
                            icon={<Globe size={18} />} 
                            color="blue"
                            description="React + TypeScript. Handles scenario config, 3D visualization, and XAI explanations."
                            active={activeSnippet === 'frontend-api'}
                            onClick={() => setActiveSnippet('frontend-api')}
                        />
                    </div>
                </div>

                {/* Connection */}
                <div className="flex justify-center h-8">
                    <div className="w-0.5 bg-gradient-to-b from-blue-500 to-emerald-500"></div>
                </div>

                {/* Layer 2: Backend API */}
                <div className="flex justify-center">
                    <div className="w-2/3">
                        <ArchNode 
                            id="backend"
                            title="Backend API (FastAPI)" 
                            icon={<Server size={18} />} 
                            color="emerald"
                            description="REST endpoints for orchestration. Manages Auth (JWT) and dispatches simulation tasks."
                            active={activeSnippet === 'backend-main'}
                            onClick={() => setActiveSnippet('backend-main')}
                        />
                    </div>
                </div>

                {/* Connection Split */}
                <div className="flex justify-center h-8 relative">
                    <div className="w-0.5 bg-emerald-500 h-4"></div>
                    <div className="absolute top-4 w-1/2 h-4 border-t-2 border-l-2 border-r-2 border-slate-600 rounded-t-xl"></div>
                </div>

                {/* Layer 3: Simulation & ML */}
                <div className="grid grid-cols-2 gap-8">
                    <ArchNode 
                        id="simulation"
                        title="Simulation Models" 
                        icon={<Layers size={18} />} 
                        color="purple"
                        description="Process-based Ecosystem & Crop models. Calculates SOC and Yield dynamics."
                        active={activeSnippet === 'simulation-core'}
                        onClick={() => setActiveSnippet('simulation-core')}
                    />
                    <div className="space-y-4">
                        <ArchNode 
                            id="optimization"
                            title="Optimization (HGA)" 
                            icon={<GitBranch size={18} />} 
                            color="orange"
                            description="Hybrid Genetic Algorithm. Finds optimal tillage intensity (ξ)."
                            active={activeSnippet === 'optimization-ga'}
                            onClick={() => setActiveSnippet('optimization-ga')}
                        />
                        <ArchNode 
                            id="ml"
                            title="ML Surrogates" 
                            icon={<Cpu size={18} />} 
                            color="pink"
                            description="Random Forest / LSTM models for rapid approximation."
                            active={activeSnippet === 'ml-surrogate'}
                            onClick={() => setActiveSnippet('ml-surrogate')}
                        />
                    </div>
                </div>

                {/* Connection */}
                <div className="flex justify-center h-8">
                    <div className="w-0.5 bg-slate-600"></div>
                </div>

                {/* Layer 4: Data */}
                <div className="flex justify-center">
                    <div className="w-2/3">
                        <ArchNode 
                            id="db"
                            title="Data Layer" 
                            icon={<Database size={18} />} 
                            color="slate"
                            description="PostgreSQL / PostGIS. Stores simulation results and scientific datasets."
                            active={false}
                            onClick={() => {}}
                        />
                    </div>
                </div>
            </div>
          ) : (
            <div className="relative z-10 text-slate-300 font-mono text-sm">
                <h3 className="text-white font-bold mb-4 flex items-center gap-2 border-b border-slate-700 pb-2">
                    <FolderTree size={16} className="text-blue-400"/> Repository Structure
                </h3>
                <div className="space-y-2">
                    {REPO_TREE.map((item, idx) => (
                        <div key={idx} className="pl-2">
                            <div className="flex items-center gap-2 text-slate-100 font-bold">
                                {item.type === 'folder' ? <div className="text-blue-400">📁</div> : <div className="text-emerald-400">📄</div>}
                                {item.name}
                            </div>
                            {item.children && (
                                <div className="pl-6 pt-1 space-y-1 border-l border-slate-700 ml-2">
                                    {item.children.map((child, cIdx) => (
                                        <div key={cIdx} className="flex items-center gap-2 text-slate-400 hover:text-white cursor-default">
                                            <span className="w-2 h-px bg-slate-600"></span>
                                            {child}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Code Inspector */}
        <div className="lg:col-span-5 flex flex-col h-full bg-[#1e1e1e] rounded-2xl shadow-xl border border-slate-800 overflow-hidden">
             {/* Terminal Header */}
             <div className="bg-[#252526] px-4 py-3 border-b border-black flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Terminal size={14} className="text-blue-400" />
                    <span className="text-xs font-mono text-slate-300">Editor — {activeSnippet.replace('-', '/')}</span>
                </div>
                <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/20 border border-red-500/50"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500/20 border border-green-500/50"></div>
                </div>
             </div>

             {/* Code Viewer */}
             <div className="flex-1 p-4 overflow-auto custom-scrollbar">
                <pre className="text-xs font-mono leading-relaxed">
                    <code className="language-python text-slate-300">
                        {CODE_SNIPPETS[activeSnippet] || "# Select a component to view code"}
                    </code>
                </pre>
             </div>

             {/* Footer Info */}
             <div className="bg-[#007acc] text-white px-3 py-1 text-[10px] flex justify-between font-sans">
                <div className="flex gap-4">
                    <span className="flex items-center gap-1"><GitBranch size={10} /> main</span>
                    <span>0 errors</span>
                    <span>0 warnings</span>
                </div>
                <div>Ln 1, Col 1</div>
             </div>
        </div>

      </div>

      {/* Deployment Section */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
        <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Box size={20} className="text-blue-600" /> Deployment & Reproducibility
        </h3>
        <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1 bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                <h4 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div> Docker Compose
                </h4>
                <p className="text-xs text-slate-500 mb-3">Orchestrates the multi-container environment ensuring consistent execution context.</p>
                <div className="bg-slate-900 rounded p-3 text-xs font-mono text-emerald-400 overflow-x-auto">
                    <div>version: "3.9"</div>
                    <div className="pl-2">services:</div>
                    <div className="pl-4">backend:</div>
                    <div className="pl-6">build: ./backend</div>
                    <div className="pl-6">ports: ["8000:8000"]</div>
                    <div className="pl-4">frontend:</div>
                    <div className="pl-6">build: ./frontend</div>
                </div>
            </div>

            <div className="flex-1 bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                 <h4 className="text-sm font-bold text-slate-700 mb-2 flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-purple-500"></div> Reproducible Science
                </h4>
                <ul className="space-y-2">
                    <li className="flex gap-2 text-xs text-slate-600">
                        <ArrowRight size={14} className="text-slate-400 shrink-0 mt-0.5" />
                        <span>All environment dependencies locked in <code>environment.yml</code>.</span>
                    </li>
                    <li className="flex gap-2 text-xs text-slate-600">
                        <ArrowRight size={14} className="text-slate-400 shrink-0 mt-0.5" />
                        <span>Simulation seeds logged for deterministic re-runs.</span>
                    </li>
                    <li className="flex gap-2 text-xs text-slate-600">
                        <ArrowRight size={14} className="text-slate-400 shrink-0 mt-0.5" />
                        <span>Data versioning via PostgreSQL snapshots.</span>
                    </li>
                </ul>
                <button className="mt-4 px-3 py-2 bg-slate-100 text-slate-600 text-xs font-bold rounded-lg hover:bg-slate-200 w-full flex items-center justify-center gap-2 transition-colors">
                    <PlayCircle size={14} /> View Replication Guide
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};
