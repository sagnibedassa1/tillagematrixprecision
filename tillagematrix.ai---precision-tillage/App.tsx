
import React, { useState, useEffect, useRef } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth } from './services/firebase';
import { Auth } from './components/Auth';
import { Layout } from './components/Layout';
import { SimulationForm, DEFAULT_PARAMS } from './components/SimulationForm';
import { ResultsDashboard } from './components/ResultsDashboard';
import { AIAdvisor } from './components/AIAdvisor';
import { DataAcquisitionDashboard } from './components/DataAcquisitionDashboard';
import { FieldMapperDashboard } from './components/FieldMapperDashboard';
import { ReportsDashboard } from './components/ReportsDashboard';
import { ConfigurationPanel } from './components/ConfigurationPanel';
import { DigitalTwinEngine } from './components/DigitalTwinEngine';
import { Chatbot } from './components/Chatbot';
import { runSimulation } from './services/simulationService';
import { SimulationResult, SimulationParams, ViewState } from './types';
import { Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  const [currentView, setCurrentView] = useState<ViewState>('simulator');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [initialSimParams, setInitialSimParams] = useState<SimulationParams | null>(null);
  
  const hasAutoRun = useRef(false);

  // Monitor Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleRunSimulation = async (params: SimulationParams) => {
    setLoading(true);
    try {
      const data = await runSimulation(params);
      setResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Auto-run simulation on first load
  useEffect(() => {
    if (user && !hasAutoRun.current) {
        hasAutoRun.current = true;
        handleRunSimulation(DEFAULT_PARAMS);
    }
  }, [user]);

  const handleScenarioSetup = (params: SimulationParams) => {
    setInitialSimParams(params);
    setCurrentView('simulator');
  };

  const renderSimulator = () => (
    <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
                <h2 className="text-2xl font-bold text-slate-800">Digital Twin of Tillage and Straw Return Practice Simulation Module</h2>
                <p className="text-slate-500">A Digital Twin Framework with integrated Machine Learning for simulating the effects of tillage and spatiotemporal straw return practices in rice–wheat rotations with AI decision support.</p>
            </div>
            {result && (
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold uppercase tracking-wider">
                    Simulation Active
                </span>
            )}
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Left Column: Config & Advisory */}
            <div className="space-y-6 xl:col-span-1">
                <SimulationForm 
                    onRun={handleRunSimulation} 
                    loading={loading} 
                    initialParams={initialSimParams}
                />
                {result && <AIAdvisor recommendations={result.aiRecommendations} />}
            </div>

            {/* Right Column: Visualization */}
            <div className="xl:col-span-2 space-y-6">
                {result ? (
                    <ResultsDashboard result={result} params={initialSimParams || DEFAULT_PARAMS} />
                ) : (
                    <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-white border border-dashed border-slate-300 rounded-xl text-slate-400 p-8 text-center">
                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                            <span className="text-3xl">🌱</span>
                        </div>
                        <h3 className="font-semibold text-slate-600">Ready to Simulate</h3>
                        <p className="max-w-md mt-2">Configure the simulation parameters on the left and click "Run Simulation" to generate biophysical feedback analysis and GHG forecasts.</p>
                    </div>
                )}
            </div>
        </div>
    </div>
  );

  // Authentication Loading State
  if (authLoading) {
    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
            <Loader2 className="animate-spin text-green-600 h-8 w-8" />
        </div>
    );
  }

  // Not Authenticated -> Show Auth Screen
  if (!user) {
    return <Auth />;
  }

  // Authenticated -> Show Main App
  return (
    <Layout 
        activeView={currentView} 
        onNavigate={setCurrentView} 
        user={user}
        onSignOut={() => auth.signOut()}
    >
      {currentView === 'simulator' && renderSimulator()}
      {currentView === 'digital-twin-engine' && <DigitalTwinEngine initialParams={initialSimParams || undefined} />}
      {currentView === 'data-acquisition' && <DataAcquisitionDashboard />}
      {currentView === 'field-mapper' && <FieldMapperDashboard onSimulate={handleScenarioSetup} user={user} />}
      {currentView === 'reports' && <ReportsDashboard lastResult={result} />}
      {currentView === 'configuration' && <ConfigurationPanel user={user} />}
      <Chatbot />
    </Layout>
  );
};

export default App;
