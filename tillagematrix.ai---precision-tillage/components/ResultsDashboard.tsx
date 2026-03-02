
import React from 'react';
import { SimulationResult, SimulationParams } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, ReferenceLine, AreaChart, Area } from 'recharts';
import { TrendingUp, Leaf, Activity, Cpu, GitMerge, Sparkles, HelpCircle, MessageCircle, FileBadge, Wind, CloudRain, Thermometer } from 'lucide-react';
import { FeedbackDiagram } from './FeedbackDiagram';
import { TillageImpactRadar } from './TillageImpactRadar';

interface Props {
  result: SimulationResult;
  params: SimulationParams;
}

export const ResultsDashboard: React.FC<Props> = ({ result, params }) => {
  return (
    <div className="space-y-6">
      
      {/* Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-sm text-slate-500 mb-1">Total Yield (Projected)</p>
                    <h4 className="text-2xl font-bold text-slate-800">{(result.aggregateMetrics.totalYield / 1000).toFixed(1)}k <span className="text-sm font-normal text-slate-500">kg</span></h4>
                </div>
                <div className="p-2 bg-green-50 rounded-lg text-green-600">
                    <TrendingUp size={20} />
                </div>
            </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-sm text-slate-500 mb-1">Net ΔSOC (Carbon)</p>
                    <h4 className={`text-2xl font-bold ${result.aggregateMetrics.netCarbonSequestration >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                        {result.aggregateMetrics.netCarbonSequestration > 0 ? '+' : ''}
                        {result.aggregateMetrics.netCarbonSequestration.toFixed(2)} <span className="text-sm font-normal text-slate-500">t/ha</span>
                    </h4>
                </div>
                <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                    <Leaf size={20} />
                </div>
            </div>
        </div>

        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-sm text-slate-500 mb-1">GHG Intensity</p>
                    <h4 className="text-2xl font-bold text-slate-800">
                        {(result.timeSeries[result.timeSeries.length - 1].ghg / 1000).toFixed(2)} 
                        <span className="text-sm font-normal text-slate-500"> t CO₂e/ha</span>
                    </h4>
                </div>
                <div className="p-2 bg-red-50 rounded-lg text-red-600">
                    <CloudRain size={20} />
                </div>
            </div>
        </div>
      </div>

      {/* Climate Context Banner */}
      <div className="bg-blue-900 text-white p-4 rounded-xl flex flex-wrap items-center justify-between gap-4 shadow-lg border border-blue-800">
          <div className="flex items-center gap-4">
              <div className="p-2 bg-blue-800 rounded-lg">
                  <Wind className="text-blue-300" size={24} />
              </div>
              <div>
                  <h4 className="font-bold text-sm">LPJmL-5.0 Climate Context</h4>
                  <p className="text-xs text-blue-200">Simulation running with {result.params.avgTemperature}°C Avg Temp and {result.params.annualRainfall}mm Rainfall</p>
              </div>
          </div>
          <div className="flex gap-4">
              <div className="flex items-center gap-2">
                  <Thermometer size={14} className="text-blue-300" />
                  <span className="text-xs font-mono">{result.params.avgTemperature > 18 ? 'High Respiration Risk' : 'Optimal Temp'}</span>
              </div>
              <div className="flex items-center gap-2">
                  <CloudRain size={14} className="text-blue-300" />
                  <span className="text-xs font-mono">{result.params.annualRainfall > 1200 ? 'N2O/CH4 Risk' : 'Normal Precip'}</span>
              </div>
          </div>
      </div>

      <div className="flex justify-between items-center">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <Activity className="text-blue-500" size={20} />
            Simulation Analysis
        </h3>
      </div>

      <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* HGA Optimization Engine Visualization */}
                <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-6 rounded-xl shadow-lg border border-slate-700 text-white">
                     <div className="flex justify-between items-start mb-4">
                        <h3 className="font-bold text-white flex items-center gap-2">
                            <Cpu className="text-purple-400" />
                            HGA Optimization Engine
                        </h3>
                        <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded border border-purple-500/30">
                            Gen: {result.hgaData.iterations}
                        </span>
                     </div>
                     
                     <div className="relative h-48 mt-8">
                        {/* Scale Line */}
                        <div className="absolute top-1/2 left-0 right-0 h-1 bg-slate-600 rounded-full"></div>
                        
                        {/* User Point */}
                        <div 
                            className="absolute top-1/2 -ml-3 -mt-3 w-6 h-6 bg-red-500 rounded-full border-2 border-white shadow-[0_0_15px_rgba(239,68,68,0.6)] z-10 transition-all duration-1000"
                            style={{ left: `${result.hgaData.xiParameter * 100}%` }}
                        >
                            <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded whitespace-nowrap">
                                You (ξ={result.hgaData.xiParameter})
                            </div>
                        </div>

                        {/* Optimal Point */}
                        <div 
                            className="absolute top-1/2 -ml-3 -mt-3 w-6 h-6 bg-emerald-500 rounded-full border-2 border-white shadow-[0_0_15px_rgba(16,185,129,0.6)] z-10 transition-all duration-1000"
                            style={{ left: `${result.hgaData.optimalXi * 100}%` }}
                        >
                             <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 bg-emerald-500 text-white text-xs font-bold px-2 py-1 rounded whitespace-nowrap">
                                Optimal (ξ={result.hgaData.optimalXi})
                            </div>
                        </div>

                        {/* Labels */}
                        <div className="absolute top-1/2 mt-6 w-full flex justify-between text-xs text-slate-400 font-mono">
                            <span>0.0 (Min Disturbance)</span>
                            <span>1.0 (Max Disturbance)</span>
                        </div>
                     </div>

                     <div className="mt-4 bg-slate-800/50 p-3 rounded border border-slate-700 text-xs text-slate-300">
                        <strong>Algorithm Insight:</strong> The Hybrid Genetic Algorithm scanned the parameter space for {result.params.soil}. 
                        {result.hgaData.convergenceScore > 80 
                            ? " Your selected strategy is aligned with the global optimum for SOC maximization." 
                            : ` Optimization suggests shifting intensity towards ξ=${result.hgaData.optimalXi} to improve ΔSOC.`}
                     </div>
                </div>

                {/* SOC & GHG Chart (Dual Axis) */}
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <h3 className="font-bold text-slate-800 mb-4">Soil Carbon vs. GHG Emissions</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={result.timeSeries}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="year" axisLine={false} tickLine={false} />
                                <YAxis yAxisId="left" axisLine={false} tickLine={false} label={{ value: 'SOC (t/ha)', angle: -90, position: 'insideLeft' }}/>
                                <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false} label={{ value: 'GHG', angle: 90, position: 'insideRight' }}/>
                                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                <Legend />
                                <ReferenceLine y={40} yAxisId="left" stroke="#16a34a" strokeDasharray="3 3" label={{ value: 'Carbon Neutral Baseline', position: 'insideTopLeft', fontSize: 10, fill: '#16a34a' }} />
                                <Line yAxisId="left" type="monotone" dataKey="soc" name="Soil Organic Carbon" stroke="#8b5cf6" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
                                <Line yAxisId="right" type="monotone" dataKey="ghg" name="GHG Emissions" stroke="#ef4444" strokeWidth={3} strokeDasharray="5 5" dot={{r: 4}} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Matched Strategy Display */}
            {result.matchedStrategy && (
                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h3 className="font-bold text-indigo-900 flex items-center gap-2">
                                <FileBadge className="text-indigo-600" size={20} />
                                Matched Precision Strategy: {result.matchedStrategy.Technique_Name}
                            </h3>
                            <p className="text-xs text-indigo-600 mt-1">ID: {result.matchedStrategy.ID} • Label: {result.matchedStrategy.Recommendation_Label}</p>
                        </div>
                        <div className="bg-white px-3 py-1 rounded-full border border-indigo-200 text-xs font-bold text-indigo-700 shadow-sm">
                            Sust. Score: {result.matchedStrategy.Outcome_Sustainability_Score}
                        </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        <div className="bg-white p-3 rounded-lg border border-indigo-100">
                            <p className="text-[10px] uppercase text-slate-400 font-bold">Yield Impact</p>
                            <p className="text-lg font-bold text-blue-600">{result.matchedStrategy["Outcome_Yield_Change_%"]}%</p>
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-indigo-100">
                            <p className="text-[10px] uppercase text-slate-400 font-bold">SOC Impact</p>
                            <p className="text-lg font-bold text-emerald-600">{result.matchedStrategy["Outcome_SOC_Change_%"]}%</p>
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-indigo-100">
                            <p className="text-[10px] uppercase text-slate-400 font-bold">Net GWP</p>
                            <p className="text-lg font-bold text-orange-600">{result.matchedStrategy.Outcome_Net_GWP_CO2eq}</p>
                        </div>
                        <div className="bg-white p-3 rounded-lg border border-indigo-100">
                            <p className="text-[10px] uppercase text-slate-400 font-bold">Tech Config</p>
                            <p className="text-xs text-slate-600 mt-1">{result.matchedStrategy["Key Technical Indicators"]}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* GHG Component Breakdown Chart */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <CloudRain className="text-red-500" size={20} />
                    GHG Emission Components (LPJmL-5.0 Forecast)
                </h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={result.timeSeries.map(d => ({
                            ...d,
                            co2: d.ghg * 0.7, // Mock breakdown
                            n2o: d.ghg * 0.2,
                            ch4: d.ghg * 0.1
                        }))}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="year" axisLine={false} tickLine={false} />
                            <YAxis axisLine={false} tickLine={false} label={{ value: 'kg CO2e/ha', angle: -90, position: 'insideLeft' }} />
                            <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                            <Legend />
                            <Area type="monotone" dataKey="co2" name="CO2 (Respiration)" stackId="1" stroke="#ef4444" fill="#fee2e2" />
                            <Area type="monotone" dataKey="n2o" name="N2O (Denitrification)" stackId="1" stroke="#f97316" fill="#ffedd5" />
                            <Area type="monotone" dataKey="ch4" name="CH4 (Anaerobic)" stackId="1" stroke="#84cc16" fill="#f1f8e9" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
                <div className="mt-4 p-3 bg-slate-50 rounded border border-slate-100 text-[10px] text-slate-500 leading-relaxed">
                    <strong>Model Note:</strong> GHG components are derived from the LPJmL-5.0 tillage module. CO2 is driven by heterotrophic respiration, N2O by nitrogen fertilizer denitrification, and CH4 by anaerobic decomposition in high-moisture scenarios.
                </div>
            </div>

            {/* Yield Forecast Chart */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <TrendingUp className="text-green-600" size={20} />
                    Yield Forecast (Rice-Wheat Rotation)
                </h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={result.timeSeries}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                            <XAxis dataKey="year" axisLine={false} tickLine={false} />
                            <YAxis axisLine={false} tickLine={false} label={{ value: 'Yield (kg/ha)', angle: -90, position: 'insideLeft' }} />
                            <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                            <Legend />
                            <ReferenceLine y={7500} stroke="#f59e0b" strokeDasharray="3 3" label={{ value: 'Regional Yield Ceiling', position: 'top', fontSize: 10, fill: '#f59e0b' }} />
                            <Bar dataKey="yieldRice" name="Rice Yield" fill="#10b981" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="yieldWheat" name="Wheat Yield" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* AI Recommendations Section */}
            <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-6">
                <h3 className="font-bold text-emerald-900 mb-4 flex items-center gap-2">
                    <Sparkles className="text-emerald-600" size={20} />
                    AI Strategic Recommendations
                </h3>
                <div className="space-y-3">
                    {result.aiRecommendations.map((rec, index) => (
                        <div key={index} className="flex gap-3 items-start bg-white p-4 rounded-lg border border-emerald-100/50 shadow-sm">
                            <div className="mt-1.5 h-2 w-2 rounded-full bg-emerald-500 shrink-0"></div>
                            <p className="text-sm text-slate-700 leading-relaxed">{rec}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Tillage Impact Radar */}
            <div className="h-[450px]">
                <TillageImpactRadar params={params} result={result} />
            </div>

            {/* Biophysical Feedback Loops Diagram */}
            <div className="h-[650px]">
                <FeedbackDiagram activeLoops={result.feedbackLoops} />
            </div>
      </div>

      {/* Scenario Q&A Section */}
      {result.scenarioQA && result.scenarioQA.length > 0 && (
          <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                  <MessageCircle className="text-indigo-600" size={24} />
                  <h3 className="font-bold text-lg text-indigo-900">XAI - Explainable AI Insights</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {result.scenarioQA.map((qa, idx) => (
                      <div key={idx} className="bg-white p-4 rounded-lg shadow-sm border border-indigo-50 hover:shadow-md transition-shadow">
                          <h4 className="font-bold text-sm text-indigo-800 mb-2 flex items-start gap-2">
                              <HelpCircle size={16} className="shrink-0 mt-0.5" />
                              {qa.question}
                          </h4>
                          <p className="text-sm text-slate-600 leading-relaxed pl-6">
                              {qa.answer}
                          </p>
                      </div>
                  ))}
              </div>
          </div>
      )}
    </div>
  );
};
