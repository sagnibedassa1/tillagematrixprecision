
import React, { useState } from 'react';
import { SimulationResult } from '../types';
import { FileText, Download, Filter, Calendar, BarChart3, FileSpreadsheet, Clock, ArrowRight } from 'lucide-react';

interface Props {
  lastResult: SimulationResult | null;
}

// Mock Audit Logs
const AUDIT_LOGS = [
    { id: 1, action: "Simulation Run", details: "Rice-Wheat Rotation (5 yrs) - Clay Loam", user: "Dr. Zhang", time: "2 mins ago", status: "Success" },
    { id: 2, action: "Field Update", details: "North Block - Geometry updated", user: "Dr. Zhang", time: "4 hours ago", status: "Success" },
    { id: 3, action: "Report Export", details: "Q3 Sustainability Report.pdf", user: "Admin", time: "Yesterday", status: "Success" },
    { id: 4, action: "Data Ingest", details: "Sensor Array #442 Sync", user: "System", time: "Yesterday", status: "Warning" },
];

export const ReportsDashboard: React.FC<Props> = ({ lastResult }) => {
  const [reportType, setReportType] = useState<'simulation' | 'field' | 'audit'>('simulation');

  const handleExport = (format: 'PDF' | 'CSV') => {
      if (format === 'CSV') {
        if (!lastResult) {
            alert("No simulation data available to export.");
            return;
        }

        // Generate CSV content
        const headers = ["Year", "Rice Yield (kg/ha)", "Wheat Yield (kg/ha)", "SOC (t/ha)", "GHG (kg CO2e/ha)"].join(",");
        const rows = lastResult.timeSeries.map(row => 
            [row.year, row.yieldRice.toFixed(1), row.yieldWheat.toFixed(1), row.soc.toFixed(2), row.ghg.toFixed(1)].join(",")
        ).join("\n");
        
        const csvContent = `Simulation ID: ${lastResult.id}\nTillage: ${lastResult.params.tillage}\nResidue: ${lastResult.params.residue}\n\n${headers}\n${rows}`;
        
        // Create download blob
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `tillage_sim_${lastResult.id}_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        // PDF Export would typically happen via a library like jsPDF or server-side
        alert(`Preparing PDF Report for ${lastResult ? lastResult.params.tillage : 'System'}... \n(Feature available in Enterprise Tier)`);
      }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Reports & Analytics</h2>
          <p className="text-slate-500">Generate insights, export datasets, and review system audit logs.</p>
        </div>
        <div className="flex gap-2">
            <button 
                onClick={() => handleExport('CSV')}
                disabled={!lastResult && reportType === 'simulation'}
                className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-bold transition-colors shadow-sm ${!lastResult && reportType === 'simulation' ? 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}`}
            >
                <FileSpreadsheet size={16} /> Export CSV
            </button>
            <button 
                onClick={() => handleExport('PDF')}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg text-sm font-bold hover:bg-slate-700 transition-colors shadow-md"
            >
                <Download size={16} /> Generate Report
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1 space-y-2">
              <button 
                onClick={() => setReportType('simulation')}
                className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all ${reportType === 'simulation' ? 'bg-blue-50 border-blue-200 text-blue-700 font-bold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                  <div className="flex items-center gap-3">
                      <BarChart3 size={18} />
                      <span>Simulation Outcomes</span>
                  </div>
                  {lastResult && <span className="w-2 h-2 rounded-full bg-blue-500"></span>}
              </button>
              <button 
                onClick={() => setReportType('field')}
                className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all ${reportType === 'field' ? 'bg-blue-50 border-blue-200 text-blue-700 font-bold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                  <div className="flex items-center gap-3">
                      <FileText size={18} />
                      <span>Field Analysis Logs</span>
                  </div>
              </button>
              <button 
                onClick={() => setReportType('audit')}
                className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all ${reportType === 'audit' ? 'bg-blue-50 border-blue-200 text-blue-700 font-bold' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
              >
                  <div className="flex items-center gap-3">
                      <Clock size={18} />
                      <span>System Audit Trail</span>
                  </div>
              </button>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3">
              {reportType === 'simulation' && (
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 min-h-[400px]">
                      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                          <BarChart3 className="text-blue-500" />
                          Recent Simulation Results
                      </h3>
                      
                      {lastResult ? (
                          <div className="space-y-6">
                              <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                                  <div className="flex justify-between items-start mb-4">
                                      <div>
                                          <h4 className="font-bold text-slate-700">Latest Run: {lastResult.params.tillage}</h4>
                                          <p className="text-xs text-slate-500 mt-1">
                                              Strategy: {lastResult.params.priority} • Soil: {lastResult.params.soil} • Area: {lastResult.params.areaHa}ha
                                          </p>
                                      </div>
                                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-bold rounded">Completed</span>
                                  </div>
                                  
                                  <div className="grid grid-cols-3 gap-4 mb-4">
                                      <div className="p-3 bg-white rounded border border-slate-100">
                                          <span className="text-[10px] uppercase text-slate-400 font-bold">Total Yield</span>
                                          <div className="text-lg font-bold text-slate-800">{(lastResult.aggregateMetrics.totalYield/1000).toFixed(1)}t</div>
                                      </div>
                                      <div className="p-3 bg-white rounded border border-slate-100">
                                          <span className="text-[10px] uppercase text-slate-400 font-bold">Net Carbon</span>
                                          <div className={`text-lg font-bold ${lastResult.aggregateMetrics.netCarbonSequestration >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                                              {lastResult.aggregateMetrics.netCarbonSequestration.toFixed(2)} t/ha
                                          </div>
                                      </div>
                                      <div className="p-3 bg-white rounded border border-slate-100">
                                          <span className="text-[10px] uppercase text-slate-400 font-bold">Water Efficiency</span>
                                          <div className="text-lg font-bold text-blue-600">{lastResult.aggregateMetrics.avgWaterUseEfficiency}</div>
                                      </div>
                                  </div>

                                  <div className="border-t border-slate-200 pt-4">
                                      <h5 className="text-xs font-bold text-slate-500 mb-2">AI Recommendations Summary</h5>
                                      <ul className="space-y-1">
                                          {lastResult.aiRecommendations.map((rec, i) => (
                                              <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                                                  <span className="mt-1 w-1 h-1 bg-slate-400 rounded-full shrink-0"></span>
                                                  {rec}
                                              </li>
                                          ))}
                                      </ul>
                                  </div>
                              </div>
                              
                              <div className="flex justify-center">
                                  <button className="text-sm text-blue-600 font-medium hover:underline flex items-center gap-1">
                                      View Historic Simulations <ArrowRight size={14} />
                                  </button>
                              </div>
                          </div>
                      ) : (
                          <div className="flex flex-col items-center justify-center h-[300px] text-slate-400 border-2 border-dashed border-slate-100 rounded-lg">
                              <BarChart3 size={48} className="mb-3 opacity-50" />
                              <p>No active simulation results found.</p>
                              <p className="text-xs">Run a simulation in the "Tillage Simulator" to generate a report.</p>
                          </div>
                      )}
                  </div>
              )}

              {reportType === 'field' && (
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 min-h-[400px]">
                      <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                          <FileText className="text-green-500" />
                          Field Analysis Logs
                      </h3>
                      <p className="text-sm text-slate-500 mb-6">Archive of AI-generated crop scouting and agronomic analysis reports.</p>
                      
                      <div className="overflow-hidden border border-slate-200 rounded-lg">
                          <table className="w-full text-sm text-left">
                              <thead className="bg-slate-50 text-slate-600 font-medium">
                                  <tr>
                                      <th className="px-4 py-3">Field Name</th>
                                      <th className="px-4 py-3">Date</th>
                                      <th className="px-4 py-3">Analysis Type</th>
                                      <th className="px-4 py-3 text-right">Action</th>
                                  </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                  <tr>
                                      <td className="px-4 py-3 font-medium">North Block - Rice A</td>
                                      <td className="px-4 py-3 text-slate-500">Jun 29, 2024</td>
                                      <td className="px-4 py-3"><span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs font-bold">Crop Scouting</span></td>
                                      <td className="px-4 py-3 text-right"><button className="text-blue-600 hover:underline text-xs font-bold">View</button></td>
                                  </tr>
                                  <tr>
                                      <td className="px-4 py-3 font-medium">East Block - Wheat B</td>
                                      <td className="px-4 py-3 text-slate-500">Nov 29, 2024</td>
                                      <td className="px-4 py-3"><span className="px-2 py-0.5 bg-amber-100 text-amber-700 rounded text-xs font-bold">Stress Alert</span></td>
                                      <td className="px-4 py-3 text-right"><button className="text-blue-600 hover:underline text-xs font-bold">View</button></td>
                                  </tr>
                                   <tr>
                                      <td className="px-4 py-3 font-medium">South Block - Fallow</td>
                                      <td className="px-4 py-3 text-slate-500">Mar 15, 2024</td>
                                      <td className="px-4 py-3"><span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-bold">Soil Test</span></td>
                                      <td className="px-4 py-3 text-right"><button className="text-blue-600 hover:underline text-xs font-bold">View</button></td>
                                  </tr>
                              </tbody>
                          </table>
                      </div>
                  </div>
              )}

              {reportType === 'audit' && (
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 min-h-[400px]">
                      <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                            <Clock className="text-orange-500" />
                            System Audit Trail
                        </h3>
                         <div className="flex gap-2">
                             <button className="p-1.5 hover:bg-slate-100 rounded text-slate-500"><Filter size={16}/></button>
                             <button className="p-1.5 hover:bg-slate-100 rounded text-slate-500"><Calendar size={16}/></button>
                         </div>
                      </div>
                      
                      <div className="space-y-4">
                          {AUDIT_LOGS.map((log) => (
                              <div key={log.id} className="flex items-start gap-4 p-3 hover:bg-slate-50 rounded-lg transition-colors border-b border-slate-50 last:border-0">
                                  <div className={`mt-1 w-2 h-2 rounded-full shrink-0 ${log.status === 'Success' ? 'bg-green-500' : 'bg-amber-500'}`}></div>
                                  <div className="flex-1">
                                      <div className="flex justify-between">
                                          <h5 className="text-sm font-bold text-slate-800">{log.action}</h5>
                                          <span className="text-xs text-slate-400">{log.time}</span>
                                      </div>
                                      <p className="text-xs text-slate-600 mt-0.5">{log.details}</p>
                                      <p className="text-[10px] text-slate-400 mt-1">User: {log.user}</p>
                                  </div>
                              </div>
                          ))}
                      </div>
                  </div>
              )}
          </div>
      </div>
    </div>
  );
};
