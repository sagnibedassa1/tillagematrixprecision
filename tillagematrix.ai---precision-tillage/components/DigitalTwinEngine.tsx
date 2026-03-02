
import React, { useState, useEffect, Suspense } from 'react';
import { ThreeDSimulation } from './ThreeDSimulation';
import { DecisionMatrix } from './DecisionMatrix';
import { AIPowerModel } from './AIPowerModel';
import { SimulationParams, TillageType, ResidueManagement, SoilType } from '../types';
import { Settings, Database, Box, LayoutTemplate, Loader2 } from 'lucide-react';
import { ErrorBoundary } from './ErrorBoundary';

interface Props {
    initialParams?: SimulationParams;
}

export const DigitalTwinEngine: React.FC<Props> = ({ initialParams }) => {
    const [params, setParams] = useState<SimulationParams>(initialParams || {
        tillage: TillageType.CONVENTIONAL_ROTARY,
        residue: ResidueManagement.BASE_SPATIAL,
        soil: SoilType.CLAY_LOAM,
        areaHa: 50,
        years: 5,
        priority: 'BALANCED',
        soilMoisture: "20.0% (Optimal)",
        soilPH: "7.0 (Neutral)",
        soilBulkDensity: "1.3 g/cm³ (Medium)",
        soilConeIndex: "1000 kPa (Medium)",
        soilNutrients: "Medium (22/28/76 mg/kg)",
        strawCoverage: "Evenly distributed",
        strawLength: "Medium (8-12 cm)",
        strawWetDensity: "Standard (4.377 kg/m³)",
        strawDryDensity: "Standard (3.493 kg/m³)",
        avgTemperature: 15.5,
        annualRainfall: 1100,
        fertilizerN: 120,
        fertilizerP: 60,
        fertilizerK: 40,
        fertilizerTiming: "Split Application (50/50)",
        fertilizerForm: "Granular (Urea/DAP)"
    });

    const [activeTab, setActiveTab] = useState<'matrix' | 'ai'>('ai');

    useEffect(() => {
        if (initialParams) {
            setParams(initialParams);
        }
    }, [initialParams]);

    const handleMatrixSelect = (t: TillageType, r: ResidueManagement) => {
        setParams(prev => ({ ...prev, tillage: t, residue: r }));
    };

    return (
        <div className="h-full flex flex-col space-y-4">
             <div className="flex justify-between items-center shrink-0">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-900 rounded-lg text-white">
                        <Box size={24} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">3D Digital Twin Engine</h2>
                    </div>
                </div>
                <div className="flex gap-2">
                     <div className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold uppercase tracking-wider border border-indigo-100 flex items-center gap-2 shadow-sm">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                        </span>
                        Engine Online
                    </div>
                </div>
            </div>

            <div className="relative flex-1 min-h-[600px] lg:min-h-0 bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden shadow-inner">
                {/* Background 3D Viewport */}
                <div className="absolute inset-0 z-0 opacity-40 lg:opacity-100">
                    <ErrorBoundary>
                        <Suspense fallback={
                            <div className="flex flex-col items-center justify-center h-full text-slate-400 bg-slate-900">
                                <Loader2 className="animate-spin mb-2 text-indigo-500" size={32} />
                                <p className="text-sm font-medium">Initializing Engine...</p>
                            </div>
                        }>
                            <ThreeDSimulation params={params} />
                        </Suspense>
                    </ErrorBoundary>
                </div>

                {/* Foreground Controls Overlay */}
                <div className="relative z-10 h-full pointer-events-none">
                    <div className="grid grid-cols-1 lg:grid-cols-12 h-full gap-6 p-6">
                        <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-4 h-full pointer-events-auto">
                             {/* Tab Switcher */}
                             <div className="flex p-1 bg-white/80 backdrop-blur-md rounded-lg shrink-0 shadow-sm border border-slate-200">
                                <button 
                                    onClick={() => setActiveTab('ai')}
                                    className={`flex-1 py-2 text-xs font-bold rounded-md flex items-center justify-center gap-2 transition-all ${activeTab === 'ai' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    <LayoutTemplate size={14} /> AI Kernel
                                </button>
                                <button 
                                    onClick={() => setActiveTab('matrix')}
                                    className={`flex-1 py-2 text-xs font-bold rounded-md flex items-center justify-center gap-2 transition-all ${activeTab === 'matrix' ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    <Settings size={14} /> Manual Control
                                </button>
                             </div>

                             <div className="flex-1 overflow-hidden flex flex-col min-h-0">
                                 {activeTab === 'ai' ? (
                                     <div className="bg-white/90 backdrop-blur-md rounded-xl border border-slate-200 shadow-xl flex-1 overflow-hidden flex flex-col">
                                        <AIPowerModel params={params} onOptimize={(p) => setParams(prev => ({...prev, ...p}))} />
                                     </div>
                                 ) : (
                                     <div className="space-y-4 overflow-y-auto custom-scrollbar pr-2 pb-2 h-full">
                                        <div className="bg-white/90 backdrop-blur-md p-5 rounded-xl border border-slate-200 shadow-xl">
                                            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 text-sm">
                                                <Settings size={16} className="text-slate-500" /> Control Matrix
                                            </h3>
                                            <DecisionMatrix 
                                                currentTillage={params.tillage}
                                                currentResidue={params.residue}
                                                onSelect={handleMatrixSelect}
                                            />
                                        </div>

                                        <div className="bg-white/90 backdrop-blur-md p-5 rounded-xl border border-slate-200 shadow-xl">
                                            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 text-sm">
                                                <Database size={16} className="text-slate-500" /> Parameters
                                            </h3>
                                            <div className="space-y-4">
                                                <div>
                                                    <label className="text-[10px] font-bold text-slate-400 uppercase mb-2 block tracking-wider">Soil Type</label>
                                                    <div className="grid grid-cols-3 gap-2">
                                                        {Object.values(SoilType).map(s => (
                                                            <button
                                                                key={s}
                                                                onClick={() => setParams(p => ({...p, soil: s}))}
                                                                className={`px-1 py-2 text-[10px] rounded-lg border transition-all truncate ${params.soil === s ? 'bg-slate-800 text-white border-slate-800 shadow-md' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}
                                                                title={s}
                                                            >
                                                                {s}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                                 <div>
                                                    <label className="text-[10px] font-bold text-slate-400 uppercase mb-2 block tracking-wider">Moisture</label>
                                                    <select 
                                                        className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none"
                                                        value={params.soilMoisture}
                                                        onChange={(e) => setParams(p => ({...p, soilMoisture: e.target.value}))}
                                                    >
                                                        <option>15.4% (Dry)</option>
                                                        <option>20.0% (Optimal)</option>
                                                        <option>25.0% (High)</option>
                                                        <option>28.6% (Saturated)</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>
                                     </div>
                                 )}
                             </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
