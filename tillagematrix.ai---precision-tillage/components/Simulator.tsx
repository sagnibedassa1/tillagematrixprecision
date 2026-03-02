
import React, { useState, useRef } from 'react';
// import { D3SoilProfile } from '../components/D3SoilProfile';
import { STRAW_DATA } from '../constants';
import { StrawTechnique } from '../types';
import { History, Clock, Droplets, Sprout, Settings2, Wind, BrainCircuit, Upload, AlertCircle } from 'lucide-react';

interface SimulationHistoryItem {
  id: number;
  timestamp: Date;
  inputs: SimulatorInputs;
  result: StrawTechnique;
}

interface SimulatorInputs {
  modelKernel: string;
  tillageDepth: number;
  soilMoisture: number;
  soilPH: number;
  bulkDensity: number;
  coneIndex: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  strawLength: number;
  strawDensity: number;
  strawDryDensity: number;
  strawCoverage: string;
}

export const Simulator: React.FC = () => {
  const [inputs, setInputs] = useState<SimulatorInputs>({
    modelKernel: 'LPJmL-5.0',
    tillageDepth: 15,
    soilMoisture: 22.0,
    soilPH: 7.0,
    bulkDensity: 1.3,
    coneIndex: 1100,
    nitrogen: 22,
    phosphorus: 28,
    potassium: 76,
    strawLength: 10,
    strawDensity: 4.377,
    strawDryDensity: 3.493,
    strawCoverage: 'Evenly distributed'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [simulationResult, setSimulationResult] = useState<StrawTechnique | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [history, setHistory] = useState<SimulationHistoryItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateInputs = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (inputs.soilMoisture < 15.4 || inputs.soilMoisture > 28.6) newErrors.soilMoisture = "Must be between 15.4 - 28.6%";
    if (inputs.soilPH < 6.5 || inputs.soilPH > 7.8) newErrors.soilPH = "Must be between 6.5 - 7.8";
    if (inputs.bulkDensity < 1.2 || inputs.bulkDensity > 1.4) newErrors.bulkDensity = "Must be between 1.2 - 1.4 g/cm³";
    if (inputs.coneIndex < 500 || inputs.coneIndex > 1745) newErrors.coneIndex = "Must be between 500 - 1745 kPa";
    if (inputs.nitrogen < 15 || inputs.nitrogen > 30) newErrors.nitrogen = "Must be between 15 - 30 mg/kg";
    if (inputs.phosphorus < 21 || inputs.phosphorus > 36) newErrors.phosphorus = "Must be between 21 - 36 mg/kg";
    if (inputs.potassium < 53 || inputs.potassium > 100) newErrors.potassium = "Must be between 53 - 100 mg/kg";
    if (inputs.strawLength < 2 || inputs.strawLength > 18) newErrors.strawLength = "Must be between 2 - 18 cm";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSimulate = () => {
    if (!validateInputs()) return;

    setIsSimulating(true);
    setTimeout(() => {
      let bestMatch = STRAW_DATA[0] as StrawTechnique;
      let minScore = Number.MAX_VALUE;

      let weights = {
        depth: 10,
        ph: 5,
        moisture: 2,
        nutrients: 2,
        straw: 1
      };

      if (inputs.modelKernel === 'DSSAT') {
        weights.moisture = 15;
        weights.depth = 5;
      } else if (inputs.modelKernel === 'APSIM') {
        weights.nutrients = 15;
        weights.ph = 8;
      } else if (inputs.modelKernel === 'AI-Digital-Twin') {
        // --- 1. pH & Nutrient Interaction (Bio-availability) ---
        // High pH deviation (>0.5 from neutral 7.0) locks up Phosphorus, making P-matching critical.
        const phDeviation = Math.abs(inputs.soilPH - 7.0);
        if (phDeviation > 0.5) {
             weights.ph = 20; 
             weights.nutrients = 15; // Higher sensitivity
        } else {
             weights.ph = 5;
             weights.nutrients = 8;
        }

        // --- 2. Moisture & Straw Decomposition Interaction ---
        // Decomposition is rate-limited by moisture. 
        // If soil is dry (<18%), heavy straw loads (>12cm length or high density) become a liability (nitrogen tie-up).
        const isDry = inputs.soilMoisture < 18.0;
        const isHeavyResidue = inputs.strawLength > 12 || inputs.strawDensity > 4.5;

        if (isDry && isHeavyResidue) {
            // Critical conflict: Dry soil + heavy residue needs specific management
            weights.moisture = 25; 
            weights.straw = 15;
        } else {
            const moistureDeviation = Math.abs(inputs.soilMoisture - 22.0);
            weights.moisture = 10 + (moistureDeviation * 2);
            weights.straw = 5;
        }

        // --- 3. Soil Mechanical Impedance (Compaction) ---
        // High Cone Index (>1400 kPa) or Bulk Density (>1.35) necessitates physical disruption (Tillage Depth).
        const isCompacted = inputs.bulkDensity > 1.35 || inputs.coneIndex > 1400;
        if (isCompacted) {
            weights.depth = 30; // Depth becomes paramount constraint
        } else {
            weights.depth = 10;
        }
      }

      STRAW_DATA.forEach((tech: any) => {
        let score = 0;
        const t = tech as StrawTechnique;
        
        // --- 1. Tillage Depth Scoring ---
        const depthStr = t.Input_Tillage_Depth_cm.replace('-', ' ').replace('–', ' ');
        const depthParts = depthStr.split(' ').filter(s => s.trim() !== '').map(parseFloat);
        const avgDepth = depthParts.length > 1 ? (depthParts[0] + depthParts[1]) / 2 : depthParts[0] || 0;
        
        // AI Logic: Compaction check - strictly penalize shallow tillage on hard soil
        if (inputs.modelKernel === 'AI-Digital-Twin' && (inputs.bulkDensity > 1.35 || inputs.coneIndex > 1400)) {
            if (avgDepth < 15) score += 500; 
        }
        score += Math.abs(avgDepth - inputs.tillageDepth) * weights.depth;

        // --- 2. pH Scoring ---
        const ph = parseFloat(t.Input_Initial_pH);
        const phDiff = isNaN(ph) ? 0 : Math.abs(ph - inputs.soilPH);
        if (!isNaN(ph)) score += phDiff * weights.ph;

        // --- 3. Moisture Scoring ---
        const moistStr = t["Input_Soil_Moisture_%"].replace('%', '').replace('–', '-');
        const moistParts = moistStr.split('-').map(parseFloat);
        const avgMoist = moistParts.length > 1 ? (moistParts[0] + moistParts[1]) / 2 : moistParts[0] || 20;
        const moistDiff = Math.abs(avgMoist - inputs.soilMoisture);
        score += moistDiff * weights.moisture;

        // --- 4. Nutrient Scoring (Phosphorus proxy) ---
        const pStr = t.Input_Available_Phosphorus_mg_kg.replace('–', '-');
        const pParts = pStr.split('-').map(parseFloat);
        const avgP = pParts.length > 1 ? (pParts[0] + pParts[1]) / 2 : pParts[0] || 25;
        
        // AI Logic: pH-P penalty amplification
        let nutrientWeight = weights.nutrients;
        if (inputs.modelKernel === 'AI-Digital-Twin' && Math.abs(inputs.soilPH - 7.0) > 0.5) {
             nutrientWeight *= 1.5; 
        }
        score += Math.abs(avgP - inputs.phosphorus) * nutrientWeight;

        // --- 5. Straw Parameter Scoring ---
        const lenStr = t["Input_Straw length cm"].replace('–', '-').split('-')[1]; 
        const maxLen = parseFloat(lenStr) || 18;
        if (inputs.strawLength > maxLen) score += (inputs.strawLength - maxLen) * weights.straw;

        // --- 6. Advanced Model-Specific Logic ---
        if (inputs.modelKernel === 'AI-Digital-Twin') {
            const isBioActive = t.Temporal_Mode.includes('Decomposer') || t.Temporal_Mode.includes('Mulching');
            
            // Interaction: Moisture & Decomposers
            if (isBioActive) {
                if (inputs.soilMoisture < 18.0) {
                     score += 200; // Penalty: Decomposers fail in dry soil
                } else {
                     score -= 50;  // Bonus: Good condition for biologicals
                }
            }

            // Interaction: Straw Coverage type
            if (inputs.strawCoverage === 'Clumped' || inputs.strawCoverage === 'Row Concentrated') {
                 // Non-mixing techniques fail on clumped straw
                 const homogenizingTech = t.Technique_Name.toLowerCase().includes('rotary') || t.Technique_Name.toLowerCase().includes('spread');
                 if (!homogenizingTech) {
                     score += 100;
                 }
            }
        }

        if (score < minScore) {
            minScore = score;
            bestMatch = t;
        }
      });

      setSimulationResult(bestMatch);
      const newHistoryItem: SimulationHistoryItem = {
        id: Date.now(),
        timestamp: new Date(),
        inputs: { ...inputs },
        result: bestMatch
      };
      setHistory(prev => [newHistoryItem, ...prev]);
      setIsSimulating(false);
    }, 1500);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const json = JSON.parse(e.target?.result as string);
          if (Array.isArray(json)) {
            const importedHistory = json.map(item => ({
              ...item,
              timestamp: new Date(item.timestamp)
            }));
            setHistory(prev => [...importedHistory, ...prev]);
          }
        } catch (err) {
          console.error("Failed to parse history file", err);
          alert("Invalid JSON format");
        }
      };
      reader.readAsText(file);
    }
  };

  const loadHistoryItem = (item: SimulationHistoryItem) => {
    setInputs(item.inputs);
    setSimulationResult(item.result);
    setErrors({});
  };

  const RangeInput = ({ label, value, min, max, step, unit, onChange, error }: {label: string, value: number, min: number, max: number, step: number, unit: string, onChange: (val: number) => void, error?: string}) => (
    <div className="mb-4 last:mb-0">
      <div className="flex justify-between mb-1">
        <label className={`text-xs font-medium ${error ? 'text-red-500' : 'text-slate-600'}`}>{label}</label>
        <span className={`text-xs font-bold ${error ? 'text-red-500' : 'text-blue-600'}`}>{value} {unit}</span>
      </div>
      <input 
        type="range" min={min} max={max} step={step} value={value} 
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className={`w-full h-1.5 rounded-lg appearance-none cursor-pointer focus:outline-none focus:ring-2 ${error ? 'bg-red-200 accent-red-500 focus:ring-red-500/50' : 'bg-slate-200 accent-blue-600 focus:ring-blue-500/50'}`}
      />
      {error && <div className="text-[10px] text-red-500 mt-1 flex items-center gap-1"><AlertCircle size={10} /> {error}</div>}
    </div>
  );

  const NumberInput = ({ label, value, min, max, onChange, error }: {label: string, value: number, min: number, max: number, onChange: (val: number) => void, error?: string}) => (
    <div className="space-y-1">
        <label className={`text-[10px] font-medium ${error ? 'text-red-500' : 'text-slate-500'}`}>{label}</label>
        <input 
            type="number" 
            value={value} 
            min={min} 
            max={max} 
            onChange={(e) => onChange(parseFloat(e.target.value))} 
            className={`w-full p-2 border rounded text-sm text-center focus:ring-1 focus:outline-none ${error ? 'border-red-500 bg-red-50 text-red-700 focus:ring-red-500' : 'bg-slate-50 border-slate-200 focus:ring-blue-500'}`} 
        />
        {error && <div className="text-[9px] text-red-500 text-center leading-tight">{error}</div>}
    </div>
  );

  return (
    <div className="p-8 h-full overflow-y-auto">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-slate-800">Digital Twin Simulator</h2>
        <p className="text-slate-500">Simulate Soil Organic Carbon & Yield responses using Multi-Model Logic</p>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Control Panel */}
        <div className="xl:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-fit">
            <h3 className="text-lg font-bold text-slate-700 mb-4 flex items-center gap-2">
              <span className="w-2 h-8 bg-blue-600 rounded-full"></span>
              Simulation Parameters
            </h3>
            
            <div className="space-y-6">
              {/* Core Settings */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Model Configuration</label>
                <div className="relative">
                  <select 
                    value={inputs.modelKernel}
                    onChange={(e) => setInputs({...inputs, modelKernel: e.target.value})}
                    className="w-full p-2.5 pl-9 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none appearance-none"
                  >
                    <option value="LPJmL-5.0">LPJmL 5.0 (Tillage Feedback)</option>
                    <option value="DSSAT">DSSAT (Water Balance)</option>
                    <option value="APSIM">APSIM (Nitrogen Cycle)</option>
                    <option value="AI-Digital-Twin">AI Power Digital Twin (Integrated)</option>
                  </select>
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                     {inputs.modelKernel === 'AI-Digital-Twin' ? <BrainCircuit size={16} className="text-purple-500" /> : <Settings2 size={16} />}
                  </div>
                </div>
                {inputs.modelKernel === 'AI-Digital-Twin' && (
                  <p className="text-[10px] text-purple-600 mt-1 font-medium animate-pulse">
                    * Integrating SOC, Water, and Nitrogen models
                  </p>
                )}
              </div>

              {/* Tillage Depth - Primary Input */}
              <div>
                 <RangeInput 
                    label="Tillage Depth" 
                    value={inputs.tillageDepth} 
                    min={0} max={50} step={1} unit="cm" 
                    onChange={(v) => setInputs({...inputs, tillageDepth: v})} 
                 />
                 <div className="flex justify-between text-[10px] text-slate-400 -mt-2 px-1">
                    <span>No-Till</span>
                    <span>Deep Plough</span>
                 </div>
              </div>

              {/* Soil Parameters Section */}
              <div className="pt-4 border-t border-slate-100">
                <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                    <Droplets size={16} className="text-blue-500"/> Soil Conditions
                </h4>
                <RangeInput label="Moisture (0-30cm)" value={inputs.soilMoisture} min={15.4} max={28.6} step={0.1} unit="%" onChange={(v) => setInputs({...inputs, soilMoisture: v})} error={errors.soilMoisture} />
                <RangeInput label="Soil pH" value={inputs.soilPH} min={6.5} max={7.8} step={0.1} unit="" onChange={(v) => setInputs({...inputs, soilPH: v})} error={errors.soilPH} />
                <div className="grid grid-cols-2 gap-4">
                     <NumberInput label="Bulk Density (g/cm³)" value={inputs.bulkDensity} min={1.2} max={1.4} onChange={(v) => setInputs({...inputs, bulkDensity: v})} error={errors.bulkDensity} />
                     <NumberInput label="Cone Index (kPa)" value={inputs.coneIndex} min={500} max={1745} onChange={(v) => setInputs({...inputs, coneIndex: v})} error={errors.coneIndex} />
                </div>
              </div>

              {/* Nutrients Section */}
              <div className="pt-4 border-t border-slate-100">
                <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                    <Sprout size={16} className="text-emerald-500"/> Nutrients (0-20cm)
                </h4>
                <div className="grid grid-cols-3 gap-3">
                    <NumberInput label="N (mg/kg)" value={inputs.nitrogen} min={15} max={30} onChange={(v) => setInputs({...inputs, nitrogen: v})} error={errors.nitrogen} />
                    <NumberInput label="P (mg/kg)" value={inputs.phosphorus} min={21} max={36} onChange={(v) => setInputs({...inputs, phosphorus: v})} error={errors.phosphorus} />
                    <NumberInput label="K (mg/kg)" value={inputs.potassium} min={53} max={100} onChange={(v) => setInputs({...inputs, potassium: v})} error={errors.potassium} />
                </div>
              </div>

              {/* Straw Parameters Section */}
              <div className="pt-4 border-t border-slate-100">
                <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2">
                    <Wind size={16} className="text-amber-500"/> Straw Properties
                </h4>
                <RangeInput label="Straw Length" value={inputs.strawLength} min={2} max={18} step={0.5} unit="cm" onChange={(v) => setInputs({...inputs, strawLength: v})} error={errors.strawLength} />
                
                <div className="grid grid-cols-2 gap-3 mb-3">
                     <div className="space-y-1">
                        <label className="text-[10px] font-medium text-slate-500">Density (kg/m³)</label>
                        <input type="number" step="0.001" value={inputs.strawDensity} onChange={(e) => setInputs({...inputs, strawDensity: parseFloat(e.target.value)})} className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-sm text-center" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-medium text-slate-500">Dry Dens. (kg/m³)</label>
                        <input type="number" step="0.001" value={inputs.strawDryDensity} onChange={(e) => setInputs({...inputs, strawDryDensity: parseFloat(e.target.value)})} className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-sm text-center" />
                    </div>
                </div>
                
                <div className="space-y-1">
                    <label className="text-[10px] font-medium text-slate-500">Coverage</label>
                    <select 
                      value={inputs.strawCoverage}
                      onChange={(e) => setInputs({...inputs, strawCoverage: e.target.value})}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded text-sm outline-none"
                    >
                        <option>Evenly distributed</option>
                        <option>Strip distributed</option>
                        <option>Clumped</option>
                        <option>Row Concentrated</option>
                    </select>
                </div>
              </div>

              <button 
                onClick={handleSimulate}
                disabled={isSimulating}
                className={`w-full py-3 bg-gradient-to-r text-white font-bold rounded-lg shadow-lg transition-all disabled:opacity-50 flex justify-center items-center gap-2 mt-4 ${
                  inputs.modelKernel === 'AI-Digital-Twin' 
                  ? 'from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 shadow-purple-500/30' 
                  : 'from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-blue-500/30'
                }`}
              >
                {isSimulating ? (
                  <>
                    <Settings2 className="animate-spin h-5 w-5" />
                    Processing...
                  </>
                ) : (
                  inputs.modelKernel === 'AI-Digital-Twin' ? 'Run AI Simulation' : 'Run Simulation'
                )}
              </button>
            </div>
          </div>

          {/* History Panel */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 max-h-96 overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-bold text-slate-500 uppercase flex items-center gap-2">
                    <History size={16} />
                    Recent Runs
                </h3>
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload} 
                    accept=".json" 
                    className="hidden" 
                />
                <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1 font-medium bg-blue-50 px-2 py-1 rounded"
                >
                    <Upload size={12} /> Import
                </button>
            </div>
            {history.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No simulation history yet. Run a model or import data.</p>
            ) : (
              <div className="space-y-3">
                {history.map(item => (
                  <div 
                    key={item.id} 
                    onClick={() => loadHistoryItem(item)}
                    className="p-3 bg-slate-50 rounded-lg border border-slate-100 hover:bg-slate-100 cursor-pointer transition-colors group"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                         <Clock size={12} />
                         {item.timestamp.toLocaleTimeString()}
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        item.result.Recommendation_Label.includes('Recommended') ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-200 text-gray-600'
                      }`}>
                        {item.result.Recommendation_Label}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-700 line-clamp-1">{item.result.Technique_Name}</div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                      <span title="Model">{item.inputs.modelKernel === 'AI-Digital-Twin' ? 'AI-DT' : item.inputs.modelKernel.split(' ')[0]}</span>
                      <span className="text-slate-300">|</span>
                      <span title="Depth">D: {item.inputs.tillageDepth}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Visualization Area */}
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-slate-900 rounded-xl overflow-hidden shadow-lg border border-slate-700 relative">
            <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-md text-white text-xs px-3 py-1 rounded-full z-10 flex items-center gap-2">
              <Sprout size={12} />
              Visual Feedback: {simulationResult ? simulationResult["Spatial Distribution"] : "Idle"}
            </div>
            <div className="w-full h-[400px] flex items-center justify-center text-slate-600 bg-slate-900">
               {/* Note: D3SoilProfile is assumed to be an existing component. If not, this is a placeholder */}
               <div className="text-center">
                   <Sprout size={48} className="mx-auto mb-2 opacity-50" />
                   <p>3D Soil Profile Visualization Area</p>
                   {simulationResult && <p className="text-xs text-green-400 mt-2">Rendering strategy: {simulationResult.Technique_Name}</p>}
               </div>
            </div>
          </div>

          {simulationResult && (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 animate-fade-in-up">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Predicted Outcome: {simulationResult.Technique_Name}</h3>
                  <p className="text-slate-500 text-sm">Matched Model ID: {simulationResult.ID}</p>
                </div>
                <div className={`px-4 py-1 rounded-full text-sm font-bold ${
                  simulationResult.Recommendation_Label.includes('Recommended') ? 'bg-emerald-100 text-emerald-700' : 
                  simulationResult.Recommendation_Label === 'Restricted' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {simulationResult.Recommendation_Label}
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-100">
                  <div className="text-xs text-emerald-600 font-semibold uppercase">SOC Change</div>
                  <div className="text-2xl font-bold text-emerald-800">{simulationResult["Outcome_SOC_Change_%"]}%</div>
                </div>
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                  <div className="text-xs text-blue-600 font-semibold uppercase">Yield Change</div>
                  <div className="text-2xl font-bold text-blue-800">{simulationResult["Outcome_Yield_Change_%"]}%</div>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-100">
                  <div className="text-xs text-purple-600 font-semibold uppercase">Sust. Score</div>
                  <div className="text-2xl font-bold text-purple-800">{simulationResult.Outcome_Sustainability_Score}</div>
                </div>
                <div className="p-4 bg-orange-50 rounded-lg border border-orange-100">
                  <div className="text-xs text-orange-600 font-semibold uppercase">Net GWP</div>
                  <div className="text-2xl font-bold text-orange-800">{simulationResult.Outcome_Net_GWP_CO2eq}</div>
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
                <h4 className="font-semibold text-slate-700 mb-2">Technical Indicators</h4>
                <p className="text-sm text-slate-600">{simulationResult["Key Technical Indicators"]}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
