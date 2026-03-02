
import React, { useState, useEffect } from 'react';
import { SimulationParams, TillageType, ResidueManagement, SoilType } from '../types';
import { Settings, Sprout, Droplets, Wind, Play, RotateCcw, ChevronDown, ChevronUp, AlertCircle, FlaskConical, Zap, Info, Globe } from 'lucide-react';

export const DEFAULT_PARAMS: SimulationParams = {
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
};

interface Props {
  onRun: (params: SimulationParams) => void;
  loading: boolean;
  initialParams: SimulationParams | null;
}

export const SimulationForm: React.FC<Props> = ({ onRun, loading, initialParams }) => {
  const [params, setParams] = useState<SimulationParams>(DEFAULT_PARAMS);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showStraw, setShowStraw] = useState(false);
  const [showFertilizer, setShowFertilizer] = useState(false);
  const [showClimate, setShowClimate] = useState(false);

  useEffect(() => {
    if (initialParams) {
      setParams(initialParams);
      setShowAdvanced(true); 
    }
  }, [initialParams]);

  const handleChange = (field: keyof SimulationParams, value: any) => {
    setParams(prev => ({ ...prev, [field]: value }));
  };

  const handleReset = () => {
    setParams(DEFAULT_PARAMS);
  };

  const SectionHeader = ({ title, isOpen, toggle, icon: Icon }: any) => (
    <button 
      onClick={toggle}
      className="w-full flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200 mb-2 group"
    >
      <div className="flex items-center gap-2 text-slate-700 font-bold text-sm">
        <Icon size={16} className="text-blue-500" />
        {title}
      </div>
      {isOpen ? <ChevronUp size={16} className="text-slate-400"/> : <ChevronDown size={16} className="text-slate-400 group-hover:text-slate-600"/>}
    </button>
  );

  return (
    <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          <Settings className="text-slate-900" size={20} />
          Simulation Config
        </h3>
        <button 
          onClick={handleReset} 
          className="text-xs text-slate-500 hover:text-blue-600 flex items-center gap-1 font-medium px-2 py-1 rounded hover:bg-slate-50 transition-colors"
          title="Reset to Defaults"
        >
          <RotateCcw size={12} /> Reset
        </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-5">
        
        {/* Core Parameters */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Tillage Strategy</label>
            <select 
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              value={params.tillage}
              onChange={(e) => handleChange('tillage', e.target.value)}
            >
              {Object.values(TillageType).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Residue Management</label>
            <select 
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
              value={params.residue}
              onChange={(e) => handleChange('residue', e.target.value)}
            >
              {Object.values(ResidueManagement).map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Soil Type</label>
              <select 
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 outline-none focus:ring-2 focus:ring-amber-500"
                value={params.soil}
                onChange={(e) => handleChange('soil', e.target.value)}
              >
                {Object.values(SoilType).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Optimization</label>
              <select 
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 outline-none focus:ring-2 focus:ring-purple-500"
                value={params.priority}
                onChange={(e) => handleChange('priority', e.target.value)}
              >
                <option value="BALANCED">Balanced</option>
                <option value="YIELD">Max Yield</option>
                <option value="CARBON">Max Carbon</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Field Size (ha)</label>
                <input 
                  type="number" 
                  min="1" max="1000"
                  value={params.areaHa}
                  onChange={(e) => handleChange('areaHa', parseFloat(e.target.value))}
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm text-center outline-none focus:ring-1 focus:ring-blue-500"
                />
             </div>
             <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Duration (Yrs)</label>
                <input 
                  type="number" 
                  min="1" max="50"
                  value={params.years}
                  onChange={(e) => handleChange('years', parseFloat(e.target.value))}
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm text-center outline-none focus:ring-1 focus:ring-blue-500"
                />
             </div>
          </div>
        </div>

        {/* Advanced Soil Factors */}
        <div>
          <SectionHeader title="Advanced Soil Factors" isOpen={showAdvanced} toggle={() => setShowAdvanced(!showAdvanced)} icon={FlaskConical} />
          
          {showAdvanced && (
            <div className="space-y-3 p-3 bg-slate-50/50 rounded-lg border border-slate-100 animate-in fade-in slide-in-from-top-2">
               <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Moisture Content</label>
                    <select 
                      className="w-full p-2 text-xs border rounded bg-white"
                      value={params.soilMoisture}
                      onChange={(e) => handleChange('soilMoisture', e.target.value)}
                    >
                       <option>15.4% (Dry)</option>
                       <option>20.0% (Optimal)</option>
                       <option>25.0% (High)</option>
                       <option>28.6% (Saturated)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Nutrient Profile</label>
                    <select 
                      className="w-full p-2 text-xs border rounded bg-white"
                      value={params.soilNutrients}
                      onChange={(e) => handleChange('soilNutrients', e.target.value)}
                    >
                       <option>Low (15/21/53 mg/kg)</option>
                       <option>Medium (22/28/76 mg/kg)</option>
                       <option>High (30/36/100 mg/kg)</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">pH Level</label>
                        <select className="w-full p-2 text-xs border rounded bg-white" value={params.soilPH} onChange={(e) => handleChange('soilPH', e.target.value)}>
                           <option>6.5 (Acidic)</option>
                           <option>7.0 (Neutral)</option>
                           <option>7.5 (Alkaline)</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Cone Index</label>
                        <select className="w-full p-2 text-xs border rounded bg-white" value={params.soilConeIndex} onChange={(e) => handleChange('soilConeIndex', e.target.value)}>
                           <option>500 kPa</option>
                           <option>1000 kPa</option>
                           <option>1500 kPa</option>
                        </select>
                      </div>
                  </div>
               </div>
            </div>
          )}
        </div>

        {/* Climate Factors */}
        <div>
          <SectionHeader title="Climate Factors (LPJmL-5.0)" isOpen={showClimate} toggle={() => setShowClimate(!showClimate)} icon={Globe} />
          
          {showClimate && (
            <div className="space-y-4 p-3 bg-blue-50/30 rounded-lg border border-blue-100 animate-in fade-in slide-in-from-top-2">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-[10px] text-blue-700/70 font-bold uppercase block mb-1">Avg. Temp (°C)</label>
                        <input 
                            type="number" step="0.1"
                            value={params.avgTemperature}
                            onChange={(e) => handleChange('avgTemperature', parseFloat(e.target.value))}
                            className="w-full p-2 text-xs border border-blue-200 rounded bg-white text-center focus:ring-1 focus:ring-blue-400"
                        />
                    </div>
                    <div>
                        <label className="text-[10px] text-blue-700/70 font-bold uppercase block mb-1">Annual Rainfall (mm)</label>
                        <input 
                            type="number"
                            value={params.annualRainfall}
                            onChange={(e) => handleChange('annualRainfall', parseFloat(e.target.value))}
                            className="w-full p-2 text-xs border border-blue-200 rounded bg-white text-center focus:ring-1 focus:ring-blue-400"
                        />
                    </div>
                </div>
                <div className="flex gap-2 p-2 bg-blue-100/50 rounded border border-blue-200/50">
                    <Info size={14} className="text-blue-600 shrink-0 mt-0.5" />
                    <p className="text-[10px] text-blue-800 leading-tight">
                        <strong>LPJmL Input:</strong> Temperature and precipitation are primary drivers for heterotrophic respiration (CO2) and denitrification (N2O) in the LPJmL-5.0 model kernel.
                    </p>
                </div>
            </div>
          )}
        </div>

        {/* Fertilizer Strategy */}
        <div>
          <SectionHeader title="Fertilizer Strategy" isOpen={showFertilizer} toggle={() => setShowFertilizer(!showFertilizer)} icon={Zap} />
          
          {showFertilizer && (
            <div className="space-y-4 p-3 bg-purple-50/30 rounded-lg border border-purple-100 animate-in fade-in slide-in-from-top-2">
                
                {/* N-P-K Inputs */}
                <div className="space-y-2">
                    <label className="text-[10px] text-purple-700/70 font-bold uppercase block">Nutrient Application (kg/ha)</label>
                    <div className="grid grid-cols-3 gap-2">
                        <div className="space-y-1">
                            <span className="text-[9px] font-bold text-slate-500 block text-center">N</span>
                            <input 
                                type="number" min="0" max="300"
                                value={params.fertilizerN}
                                onChange={(e) => handleChange('fertilizerN', parseFloat(e.target.value))}
                                className="w-full p-2 text-xs border border-purple-200 rounded bg-white text-center focus:ring-1 focus:ring-purple-400"
                            />
                        </div>
                        <div className="space-y-1">
                            <span className="text-[9px] font-bold text-slate-500 block text-center">P</span>
                            <input 
                                type="number" min="0" max="150"
                                value={params.fertilizerP}
                                onChange={(e) => handleChange('fertilizerP', parseFloat(e.target.value))}
                                className="w-full p-2 text-xs border border-purple-200 rounded bg-white text-center focus:ring-1 focus:ring-purple-400"
                            />
                        </div>
                        <div className="space-y-1">
                            <span className="text-[9px] font-bold text-slate-500 block text-center">K</span>
                            <input 
                                type="number" min="0" max="150"
                                value={params.fertilizerK}
                                onChange={(e) => handleChange('fertilizerK', parseFloat(e.target.value))}
                                className="w-full p-2 text-xs border border-purple-200 rounded bg-white text-center focus:ring-1 focus:ring-purple-400"
                            />
                        </div>
                    </div>
                </div>

                {/* Timing & Form */}
                <div className="grid grid-cols-1 gap-3">
                    <div>
                        <label className="text-[10px] text-purple-700/70 font-bold uppercase block mb-1">Application Timing</label>
                        <select 
                            className="w-full p-2 text-xs border border-purple-200 rounded bg-white focus:ring-1 focus:ring-purple-400"
                            value={params.fertilizerTiming}
                            onChange={(e) => handleChange('fertilizerTiming', e.target.value)}
                        >
                            <option>Basal (Pre-plant)</option>
                            <option>Split Application (50/50)</option>
                            <option>Top-Dressing Only</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-[10px] text-purple-700/70 font-bold uppercase block mb-1">Fertilizer Form</label>
                        <select 
                            className="w-full p-2 text-xs border border-purple-200 rounded bg-white focus:ring-1 focus:ring-purple-400"
                            value={params.fertilizerForm}
                            onChange={(e) => handleChange('fertilizerForm', e.target.value)}
                        >
                            <option>Granular (Urea/DAP)</option>
                            <option>Liquid / Foliar</option>
                            <option>Slow-Release (Coated)</option>
                        </select>
                    </div>
                </div>

                {/* Educational Insight */}
                <div className="flex gap-2 p-2 bg-purple-100/50 rounded border border-purple-200/50">
                    <Info size={14} className="text-purple-600 shrink-0 mt-0.5" />
                    <p className="text-[10px] text-purple-800 leading-tight">
                        <strong>Impact Analysis:</strong> Balanced N-P-K maximizes crop biomass (Yield). However, excessive inorganic N can accelerate SOC mineralization. 
                        Using <em>Slow-Release</em> forms or <em>Split Applications</em> improves Nitrogen Use Efficiency (NUE) and reduces leaching risks.
                    </p>
                </div>
            </div>
          )}
        </div>

        {/* Straw Properties */}
        <div>
          <SectionHeader title="Straw Properties" isOpen={showStraw} toggle={() => setShowStraw(!showStraw)} icon={Wind} />
          
          {showStraw && (
            <div className="space-y-3 p-3 bg-amber-50/30 rounded-lg border border-amber-100 animate-in fade-in slide-in-from-top-2">
               <div>
                  <label className="text-[10px] text-amber-700/70 font-bold uppercase block mb-1">Coverage Pattern</label>
                  <select 
                    className="w-full p-2 text-xs border border-amber-200 rounded bg-white focus:ring-1 focus:ring-amber-400"
                    value={params.strawCoverage}
                    onChange={(e) => handleChange('strawCoverage', e.target.value)}
                  >
                      <option>Evenly distributed</option>
                      <option>Uneven/Clumped</option>
                      <option>Row Concentrated</option>
                  </select>
               </div>
               <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-amber-700/70 font-bold uppercase block mb-1">Length</label>
                    <select className="w-full p-2 text-xs border border-amber-200 rounded bg-white" value={params.strawLength} onChange={(e) => handleChange('strawLength', e.target.value)}>
                       <option>Short (2-8 cm)</option>
                       <option>Medium (8-12 cm)</option>
                       <option>Long (12-18 cm)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-amber-700/70 font-bold uppercase block mb-1">Density</label>
                    <select className="w-full p-2 text-xs border border-amber-200 rounded bg-white" value={params.strawWetDensity} onChange={(e) => handleChange('strawWetDensity', e.target.value)}>
                       <option>Low</option>
                       <option>Standard</option>
                       <option>High</option>
                    </select>
                  </div>
               </div>
            </div>
          )}
        </div>

      </div>

      {/* Action Footer */}
      <div className="pt-4 mt-2 border-t border-slate-100">
        <button 
          onClick={() => onRun(params)}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-blue-500/30 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {loading ? (
             <span className="flex items-center gap-2">Processing <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div></span>
          ) : (
             <>
               <Play size={18} fill="currentColor" /> Run Simulation
             </>
          )}
        </button>
        <p className="text-[10px] text-center text-slate-400 mt-2">
          Powered by LPJmL-5.0 & AI Digital Twin Kernel
        </p>
      </div>
    </div>
  );
};
