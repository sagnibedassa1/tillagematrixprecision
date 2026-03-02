
import React, { useState } from 'react';
import { Database, Server, Layers, FileSpreadsheet, Activity, Filter, Cloud, ArrowRight, ShieldCheck, Cpu } from 'lucide-react';
import { STRAW_STRATEGIES } from '../constants';

const StrategyMatrix = () => (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-6 border-b border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="font-bold text-lg text-slate-800">Straw Management Strategy Matrix</h3>
          <p className="text-sm text-slate-500">36 distinct strategies derived from peer-reviewed literature (2015–2026)</p>
        </div>
        <div className="flex gap-2">
            <button className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100">
                <Filter size={14} /> Filter Rice
            </button>
            <button className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100">
                <Filter size={14} /> Filter Wheat
            </button>
        </div>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
                <tr>
                    <th className="px-6 py-3">Code</th>
                    <th className="px-6 py-3">Crop</th>
                    <th className="px-6 py-3">Methodology</th>
                    <th className="px-6 py-3">Depth</th>
                    <th className="px-6 py-3">SOC Impact</th>
                    <th className="px-6 py-3">GHG Potential</th>
                    <th className="px-6 py-3 text-right">Econ. Cost Index</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {STRAW_STRATEGIES.map((strategy) => (
                    <tr key={strategy.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-3 font-mono text-xs font-bold text-slate-500">{strategy.code}</td>
                        <td className="px-6 py-3">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${strategy.crop === 'Rice' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                                {strategy.crop}
                            </span>
                        </td>
                        <td className="px-6 py-3 font-medium text-slate-700">{strategy.method}</td>
                        <td className="px-6 py-3 text-slate-500">{strategy.depth}</td>
                        <td className="px-6 py-3">
                            <div className="flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${strategy.socImpact === 'High' ? 'bg-green-500' : strategy.socImpact === 'Medium' ? 'bg-yellow-500' : 'bg-slate-300'}`}></div>
                                {strategy.socImpact}
                            </div>
                        </td>
                        <td className="px-6 py-3">
                            <div className="flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${strategy.ghgPotential === 'High' ? 'bg-red-500' : strategy.ghgPotential === 'Medium' ? 'bg-orange-400' : 'bg-green-400'}`}></div>
                                {strategy.ghgPotential}
                            </div>
                        </td>
                        <td className="px-6 py-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                                <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-blue-500" style={{ width: `${strategy.economicCost}%` }}></div>
                                </div>
                                <span className="text-xs text-slate-400">{strategy.economicCost}</span>
                            </div>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
      </div>
    </div>
  );

  const DataArchitecture = () => (
    <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center mb-3">
                    <Activity size={20} />
                </div>
                <h4 className="font-bold text-slate-800">User Inputs</h4>
                <p className="text-xs text-slate-500 mt-2">Secure manual entry & digital forms. Captures operational behavior & specific field constraints.</p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center mb-3">
                    <Layers size={20} />
                </div>
                <h4 className="font-bold text-slate-800">Field GIS Data</h4>
                <p className="text-xs text-slate-500 mt-2">Spatial boundaries, soil types, and crop history integrated via geospatial layers.</p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-lg flex items-center justify-center mb-3">
                    <Server size={20} />
                </div>
                <h4 className="font-bold text-slate-800">System Logs</h4>
                <p className="text-xs text-slate-500 mt-2">Query patterns & advisory usage frequency to enable adaptive model tuning.</p>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-lg flex items-center justify-center mb-3">
                    <FileSpreadsheet size={20} />
                </div>
                <h4 className="font-bold text-slate-800">Outcome Feedback</h4>
                <p className="text-xs text-slate-500 mt-2">Post-implementation agronomic performance & cost indicators for validation.</p>
            </div>
        </div>

        <div className="bg-slate-900 rounded-xl p-8 text-white relative overflow-hidden">
            <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                <div className="flex-1">
                    <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
                        <Cloud className="text-blue-400" />
                        Cloud-Native Infrastructure
                    </h3>
                    <p className="text-slate-400 text-sm leading-relaxed mb-4">
                        Data is stored in a **PostgreSQL** relational database optimized for spatial queries. 
                        The architecture ensures scalability, interoperability, and real-time accessibility for the 
                        AI advisory system.
                    </p>
                    <div className="flex items-center gap-4 text-xs font-mono text-emerald-400">
                        <span className="flex items-center gap-1"><ShieldCheck size={14}/> Encrypted Storage</span>
                        <span className="flex items-center gap-1"><Database size={14}/> Geospatial Indexed</span>
                    </div>
                </div>
                <div className="bg-slate-800 p-6 rounded-lg border border-slate-700 w-full md:w-auto min-w-[300px]">
                    <h5 className="text-xs uppercase text-slate-500 font-bold mb-3">Backend Storage Schema</h5>
                    <div className="space-y-2">
                        <div className="flex items-center gap-3 text-sm">
                            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                            <span>User_Profiles_Table</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                            <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                            <span>Field_Boundaries_GIS</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                            <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                            <span>Strategy_Matrix_KB</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                            <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                            <span>Model_Weights_Serialized</span>
                        </div>
                    </div>
                </div>
            </div>
            {/* Decorative background element */}
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-blue-500 rounded-full blur-3xl opacity-10"></div>
        </div>
    </div>
  );

  const ProcessingPipeline = () => (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
        <h3 className="font-bold text-lg text-slate-800 mb-6">Data Harmonization & Normalization Pipeline</h3>
        
        <div className="flex flex-col gap-4">
            
            {/* Step 1 */}
            <div className="flex flex-col md:flex-row gap-6 items-start">
                <div className="w-12 flex-shrink-0 flex flex-col items-center">
                    <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center font-bold text-slate-600">1</div>
                    <div className="h-full w-0.5 bg-slate-200 my-2"></div>
                </div>
                <div className="flex-1 pb-8">
                    <h4 className="font-bold text-slate-800">Inclusion Criteria</h4>
                    <p className="text-sm text-slate-500 mt-1 mb-3">Spatial & Temporal Filtering</p>
                    <div className="bg-red-50 border border-red-100 p-3 rounded-lg text-xs text-red-800">
                        <strong>Constraints:</strong> Geolocation within Yangtze River Basin (Study Area) • Timeframe 2015–2026 • Valid Crop Season Metadata.
                    </div>
                </div>
            </div>

            {/* Step 2 */}
             <div className="flex flex-col md:flex-row gap-6 items-start">
                <div className="w-12 flex-shrink-0 flex flex-col items-center">
                    <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center font-bold text-slate-600">2</div>
                    <div className="h-full w-0.5 bg-slate-200 my-2"></div>
                </div>
                <div className="flex-1 pb-8">
                    <h4 className="font-bold text-slate-800">Harmonization</h4>
                    <p className="text-sm text-slate-500 mt-1 mb-3">Cross-source Integration</p>
                    <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
                        <li>Coordinate system standardization (EPSG:4326)</li>
                        <li>Temporal aggregation to seasonal scales</li>
                        <li>Unified categorical encoding for machinery types</li>
                    </ul>
                </div>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col md:flex-row gap-6 items-start">
                <div className="w-12 flex-shrink-0 flex flex-col items-center">
                    <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center font-bold text-slate-600">3</div>
                </div>
                <div className="flex-1">
                    <h4 className="font-bold text-slate-800">Normalization for AI</h4>
                    <p className="text-sm text-slate-500 mt-1 mb-3">Computational Readiness</p>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                            <span className="text-xs font-bold text-slate-500 block">Min-Max Scaling</span>
                            <span className="text-sm font-mono text-slate-700">Variables with physical bounds</span>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                             <span className="text-xs font-bold text-slate-500 block">Z-Score</span>
                             <span className="text-sm font-mono text-slate-700">Skewed distributions</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-8 flex justify-center">
                <div className="bg-green-600 text-white px-6 py-2 rounded-full flex items-center gap-2 shadow-lg shadow-green-200">
                    <Cpu size={18} />
                    <span className="font-bold text-sm">Ready for AI Model Training</span>
                </div>
            </div>

        </div>
    </div>
  );

export const DataAcquisitionDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'architecture' | 'pipeline' | 'matrix'>('architecture');

  return (
    <div className="space-y-6">
        {/* Header Section */}
        <div>
            <h2 className="text-2xl font-bold text-slate-800">Data Acquisition & Strategies</h2>
            <p className="text-slate-500">Multi-layer framework for acquiring, harmonizing, and structuring straw management data.</p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-1 bg-slate-100 p-1 rounded-lg w-fit">
            <button 
                onClick={() => setActiveTab('architecture')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'architecture' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                Data Architecture
            </button>
            <button 
                onClick={() => setActiveTab('pipeline')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'pipeline' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                Harmonization Pipeline
            </button>
            <button 
                onClick={() => setActiveTab('matrix')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'matrix' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
                Strategy Matrix (36)
            </button>
        </div>

        {/* Content Render */}
        <div className="min-h-[500px]">
            {activeTab === 'architecture' && <DataArchitecture />}
            {activeTab === 'pipeline' && <ProcessingPipeline />}
            {activeTab === 'matrix' && <StrategyMatrix />}
        </div>
    </div>
  );
};
