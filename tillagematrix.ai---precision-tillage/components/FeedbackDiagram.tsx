import React from 'react';
import { FeedbackLoop } from '../types';
import { Info } from 'lucide-react';

interface Props {
  activeLoops: FeedbackLoop[];
}

export const FeedbackDiagram: React.FC<Props> = ({ activeLoops }) => {
  const getLoopStatus = (id: string) => activeLoops.find(l => l.id === id);

  const Node = ({ x, y, label, sub }: { x: number, y: number, label: string, sub?: string }) => (
    <g transform={`translate(${x},${y})`}>
      <rect x="-60" y="-30" width="120" height="60" rx="6" fill="white" stroke="#94a3b8" strokeWidth="2" />
      <text x="0" y="-5" textAnchor="middle" className="text-xs font-bold fill-slate-700 pointer-events-none">{label}</text>
      {sub && <text x="0" y="15" textAnchor="middle" className="text-[10px] fill-slate-500 pointer-events-none">{sub}</text>}
    </g>
  );

  const Connection = ({ id, d, type, label }: { id: string, d: string, type: 'positive' | 'negative' | 'ambiguous', label?: string }) => {
    const status = getLoopStatus(id);
    const isActive = status?.active;
    const valueChange = status?.valueChange || 0;
    
    let strokeColor = "#e2e8f0"; // inactive
    if (isActive) {
        if (type === 'positive') strokeColor = "#3b82f6"; // Blue (Lutz Fig 1)
        if (type === 'negative') strokeColor = "#ef4444"; // Red (Lutz Fig 1)
        if (type === 'ambiguous') strokeColor = "#1e293b"; // Black (Lutz Fig 1)
    }

    // Construct the display label with value change
    const displayLabel = label && isActive 
        ? `${label} (${valueChange > 0 ? '+' : ''}${valueChange}%)` 
        : '';

    return (
      <g className="group">
        <path 
            d={d} 
            fill="none" 
            stroke={strokeColor} 
            strokeWidth={isActive ? 3 : 1.5} 
            strokeDasharray={isActive ? "none" : "5,5"}
            markerEnd={`url(#arrow-${isActive ? type : 'inactive'})`}
            className="transition-all duration-500"
        />
        {displayLabel && (
             <text dy="-5">
                <textPath href={`#path-${id}`} startOffset="50%" textAnchor="middle" className="text-[10px] fill-slate-600 font-bold bg-white tracking-tight">
                    {displayLabel}
                </textPath>
             </text>
        )}
        {/* Invisible hit area for tooltip */}
        <path id={`path-${id}`} d={d} fill="none" stroke="transparent" strokeWidth="15">
            <title>{status?.description || 'Feedback process'}</title>
        </path>
      </g>
    );
  };

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 h-full flex flex-col">
       <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <span className="w-1 h-6 bg-blue-500 rounded-full"></span>
            Biophysical Feedback Loops
        </h3>
        <div className="flex gap-3 text-xs">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500"></span> Positive</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500"></span> Negative</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-slate-800"></span> Ambiguous</span>
        </div>
      </div>
      
      <div className="flex-1 border border-slate-100 rounded-lg bg-slate-50/50 relative overflow-hidden flex items-center justify-center">
        <svg viewBox="0 0 600 400" className="w-full h-full max-w-[600px]">
          <defs>
            <marker id="arrow-positive" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
              <path d="M0,0 L0,6 L9,3 z" fill="#3b82f6" />
            </marker>
            <marker id="arrow-negative" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
              <path d="M0,0 L0,6 L9,3 z" fill="#ef4444" />
            </marker>
             <marker id="arrow-ambiguous" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
              <path d="M0,0 L0,6 L9,3 z" fill="#1e293b" />
            </marker>
            <marker id="arrow-inactive" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto" markerUnits="strokeWidth">
              <path d="M0,0 L0,6 L9,3 z" fill="#e2e8f0" />
            </marker>
          </defs>

          {/* Central Nodes */}
          <Node x={300} y={50} label="Tillage / Residue" sub="Management Action" />
          <Node x={150} y={150} label="Soil Structure" sub="Bulk Density" />
          <Node x={450} y={150} label="Biogeochemistry" sub="SOM & N Pools" />
          <Node x={300} y={250} label="Water / Air" sub="Moisture & Aeration" />
          <Node x={300} y={350} label="GHG & Yield" sub="System Output" />

          {/* Paths connecting nodes representing feedback loops */}
          
          {/* F1: Residue -> SOM */}
          <Connection id="F1" d="M360,50 Q450,50 450,120" type="positive" label="Input++" />
          
          {/* F2: Tillage -> Bulk Density */}
          <Connection id="F2" d="M240,50 Q150,50 150,120" type="positive" label="Porosity" />
          
          {/* F3: Bulk Density -> Moisture */}
          <Connection id="F3" d="M150,180 Q150,250 240,250" type="ambiguous" label="Infiltration" />
          
          {/* F4: Moisture -> Biogeochem (Mineralization) */}
          <Connection id="F4" d="M360,250 Q450,250 450,180" type="positive" label="Mineralization" />
          
          {/* F5: Biogeochem -> Output */}
          <Connection id="F5" d="M450,180 Q450,350 360,350" type="negative" label="Respiration" />

        </svg>
        
        <div className="absolute bottom-2 right-2 flex items-center gap-1 text-[10px] text-slate-400">
            <Info size={12} /> Hover lines for details
        </div>
      </div>

      {/* Active Feedback Loops Details */}
      <div className="mt-4 pt-4 border-t border-slate-100">
        <h4 className="text-sm font-bold text-slate-700 mb-3">Active Feedback Analysis</h4>
        <div className="space-y-3 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
            {activeLoops.filter(l => l.active).map(loop => (
                <div key={loop.id} className="flex gap-3 items-start p-3 bg-slate-50 rounded-lg border border-slate-100">
                    <div className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${
                        loop.type === 'positive' ? 'bg-blue-500' : 
                        loop.type === 'negative' ? 'bg-red-500' : 'bg-slate-800'
                    }`} />
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-bold text-slate-800">{loop.id}: {loop.name}</span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                                (loop.valueChange || 0) > 0 ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                            }`}>
                                {(loop.valueChange || 0) > 0 ? '+' : ''}{loop.valueChange}%
                            </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{loop.description}</p>
                    </div>
                </div>
            ))}
            {activeLoops.filter(l => l.active).length === 0 && (
                <p className="text-xs text-slate-500 italic text-center py-4">No active feedback loops detected for current parameters.</p>
            )}
        </div>
      </div>
    </div>
  );
};