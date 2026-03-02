import React, { useMemo } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { SimulationParams, SimulationResult, TillageType, ResidueManagement } from '../types';
import { Target } from 'lucide-react';

interface Props {
  params: SimulationParams;
  result: SimulationResult;
}

export const TillageImpactRadar: React.FC<Props> = ({ params, result }) => {
  const impactData = useMemo(() => {
    // Baseline is Conventional Rotary Tillage (normalized to 50 for all metrics)
    const baseline = 50;
    
    // Determine characteristics based on selected parameters
    const isDeep = [
        TillageType.DEEP_ROTARY, TillageType.PLOWING_BURYING, TillageType.SPIRAL_CONVEYOR,
        TillageType.UNDER_SOIL_DEEP, TillageType.DITCH_BURIAL, TillageType.TRENCH_MIXED
    ].includes(params.tillage);

    const isSurface = [
        TillageType.EVEN_SPREADING_STUBBLE, TillageType.NO_STUBBLE_SPREADING,
        TillageType.INTER_ROW_MULCHING, TillageType.SEEDBED_COLLECTION
    ].includes(params.tillage);

    const hasMulch = [
        ResidueManagement.FILM_MULCHING, ResidueManagement.BASE_SPATIAL
    ].includes(params.residue);

    // Calculate comparative scores (0-100 scale)
    
    // 1. Energy Efficiency (Less disturbance = higher efficiency)
    let energyScore = 50;
    if (isSurface) energyScore = 85;
    else if (isDeep) energyScore = 30;

    // 2. Water Retention (Mulch and surface tillage = better retention)
    let waterScore = 50;
    if (isSurface) waterScore += 20;
    if (isDeep) waterScore -= 15;
    if (hasMulch) waterScore += 25;
    waterScore = Math.min(100, Math.max(0, waterScore));

    // 3. SOC Sequestration (Deep tillage oxidizes carbon, surface retains it)
    let socScore = 50;
    const netCarbon = result.timeSeries[result.timeSeries.length - 1].soc - result.timeSeries[0].soc;
    if (netCarbon > 0) socScore = 50 + (netCarbon * 10);
    else socScore = 50 + (netCarbon * 15);
    socScore = Math.min(100, Math.max(0, socScore));

    // 4. GHG Reduction (Inverse of emissions)
    let ghgScore = 50;
    const avgGhg = result.timeSeries.reduce((acc, curr) => acc + curr.ghg, 0) / result.timeSeries.length;
    // Assuming baseline avg GHG is around 4000
    ghgScore = 50 + ((4000 - avgGhg) / 4000) * 50;
    ghgScore = Math.min(100, Math.max(0, ghgScore));

    // 5. Yield Performance
    let yieldScore = 50;
    const avgYield = result.timeSeries.reduce((acc, curr) => acc + curr.yieldRice + curr.yieldWheat, 0) / result.timeSeries.length;
    // Assuming baseline avg total yield is around 11000
    yieldScore = 50 + ((avgYield - 11000) / 11000) * 100;
    yieldScore = Math.min(100, Math.max(0, yieldScore));

    return [
      { metric: 'Energy Efficiency', Baseline: baseline, Simulated: Math.round(energyScore) },
      { metric: 'Water Retention', Baseline: baseline, Simulated: Math.round(waterScore) },
      { metric: 'SOC Sequestration', Baseline: baseline, Simulated: Math.round(socScore) },
      { metric: 'GHG Reduction', Baseline: baseline, Simulated: Math.round(ghgScore) },
      { metric: 'Yield Performance', Baseline: baseline, Simulated: Math.round(yieldScore) },
    ];
  }, [params, result]);

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-full flex flex-col">
      <h3 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
        <Target className="text-indigo-500" size={20} />
        Tillage Impact Analysis
      </h3>
      <p className="text-xs text-slate-500 mb-4">
        Comparative performance against conventional rotary tillage baseline.
      </p>
      
      <div className="flex-1 min-h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={impactData}>
            <PolarGrid stroke="#e2e8f0" />
            <PolarAngleAxis dataKey="metric" tick={{ fill: '#475569', fontSize: 11, fontWeight: 600 }} />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              itemStyle={{ fontSize: '12px', fontWeight: 600 }}
              labelStyle={{ fontSize: '12px', color: '#64748b', marginBottom: '4px' }}
            />
            <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
            <Radar 
              name="Conventional Baseline" 
              dataKey="Baseline" 
              stroke="#94a3b8" 
              fill="#cbd5e1" 
              fillOpacity={0.3} 
            />
            <Radar 
              name="Simulated Strategy" 
              dataKey="Simulated" 
              stroke="#3b82f6" 
              fill="#60a5fa" 
              fillOpacity={0.5} 
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
