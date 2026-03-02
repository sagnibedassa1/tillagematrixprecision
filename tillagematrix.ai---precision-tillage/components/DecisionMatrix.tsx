import React from 'react';
import { TillageType, ResidueManagement } from '../types';
import { LayoutGrid, Clock, Layers, MousePointerClick } from 'lucide-react';

interface Props {
    onSelect: (tillage: TillageType, residue: ResidueManagement) => void;
    currentTillage: TillageType;
    currentResidue: ResidueManagement;
}

// Map Tillage Types to Spatial Intensity Levels (Rows) - Explicit 6 models
const SPATIAL_LEVELS = [
    { label: "M1: Surface", type: TillageType.EVEN_SPREADING_STUBBLE, intensity: 1, color: "bg-green-50" },
    { label: "M2: Shallow", type: TillageType.TOPSOIL_SHALLOW, intensity: 2, color: "bg-green-50" },
    { label: "M3: Rotary", type: TillageType.CONVENTIONAL_ROTARY, intensity: 3, color: "bg-blue-50" },
    { label: "M4: Deep", type: TillageType.DEEP_ROTARY, intensity: 4, color: "bg-blue-50" },
    { label: "M5: Inversion", type: TillageType.PLOWING_BURYING, intensity: 5, color: "bg-amber-50" },
    { label: "M6: Trench", type: TillageType.DITCH_BURIAL, intensity: 6, color: "bg-red-50" },
];

// Map Residue Management to Temporal/Bio-chemical Strategies (Columns) - Explicit 6 modes
const TEMPORAL_MODES = [
    { label: "T1: Sync", title: "Immediate Return", type: ResidueManagement.BASE_SPATIAL },
    { label: "T2: Delay", title: "Delayed Mulch", type: ResidueManagement.BASE_SPATIAL },
    { label: "B1: Accel", title: "Decomposer Agent A", type: ResidueManagement.DECOMPOSER_AGENT },
    { label: "B2: Digest", title: "Decomposer Agent B", type: ResidueManagement.DECOMPOSER_AGENT },
    { label: "F1: Film", title: "Film Cover", type: ResidueManagement.FILM_MULCHING },
    { label: "F2: Comp", title: "Composite Mulch", type: ResidueManagement.FILM_MULCHING },
];

export const DecisionMatrix: React.FC<Props> = ({ onSelect, currentTillage, currentResidue }) => {
    return (
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-indigo-100 rounded-lg">
                        <LayoutGrid className="text-indigo-600" size={18} />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 text-sm">6x6 Precision Straw Matrix</h3>
                        <p className="text-[10px] text-slate-500">36 distinct spatiotemporal models</p>
                    </div>
                </div>
                <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <MousePointerClick size={12} /> Click cell to set strategy
                </div>
            </div>
            
            <div className="relative overflow-x-auto pb-2">
                {/* Y-Axis Label */}
                <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-8 -rotate-90 text-[9px] font-bold text-slate-400 flex items-center gap-1 w-24 justify-center">
                    <Layers size={10} /> SPATIAL DEPTH
                </div>
                
                <div className="pl-6">
                    {/* X-Axis Label */}
                    <div className="flex mb-2 ml-20">
                        <span className="text-[9px] font-bold text-slate-400 flex items-center gap-1 mx-auto">
                            <Clock size={10} /> TEMPORAL & BIO-CHEMICAL MODE
                        </span>
                    </div>

                    <div className="grid grid-cols-7 gap-1 min-w-[400px]">
                        {/* Header Row */}
                        <div className="col-span-1"></div>
                        {TEMPORAL_MODES.map((mode, i) => (
                            <div key={i} className="text-[9px] font-bold text-center text-slate-500 uppercase tracking-tighter px-1 truncate" title={mode.title}>
                                {mode.label}
                            </div>
                        ))}

                        {/* Matrix Rows */}
                        {SPATIAL_LEVELS.map((spatial, sIdx) => (
                            <React.Fragment key={sIdx}>
                                {/* Row Header */}
                                <div className="col-span-1 flex items-center justify-end pr-2 text-[9px] font-bold text-slate-600 text-right leading-tight h-8">
                                    {spatial.label}
                                </div>
                                
                                {/* Data Cells */}
                                {TEMPORAL_MODES.map((temporal, tIdx) => {
                                    // Check if this cell matches current selection
                                    const isActive = currentTillage === spatial.type && currentResidue === temporal.type;
                                    const opacity = 0.3 + ((sIdx + tIdx) % 5) * 0.15;
                                    
                                    return (
                                        <button
                                            key={`${sIdx}-${tIdx}`}
                                            onClick={() => onSelect(spatial.type, temporal.type)}
                                            className={`h-8 rounded border transition-all relative group overflow-hidden ${isActive ? 'ring-2 ring-indigo-500 z-10 scale-105 shadow-md bg-indigo-50 border-indigo-200' : 'border-slate-100 hover:border-indigo-300'}`}
                                            title={`${spatial.label} + ${temporal.title}`}
                                        >
                                            {/* Heatmap background simulation */}
                                            {!isActive && (
                                                <div 
                                                    className={`absolute inset-0 ${spatial.color}`} 
                                                    style={{ opacity }}
                                                ></div>
                                            )}
                                            
                                            {isActive && (
                                                <div className="absolute inset-0 flex items-center justify-center">
                                                    <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full shadow-sm"></div>
                                                </div>
                                            )}
                                        </button>
                                    );
                                })}
                            </React.Fragment>
                        ))}
                    </div>
                </div>
            </div>
            
            {/* Legend */}
            <div className="mt-2 flex justify-center gap-4 text-[9px] text-slate-400">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-200"></span> Conservation</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-200"></span> Standard</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-200"></span> Intensive</span>
            </div>
        </div>
    );
};
