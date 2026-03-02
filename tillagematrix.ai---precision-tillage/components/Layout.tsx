
import React, { useState } from 'react';
import { Sprout, LayoutDashboard, Settings, FileText, Database, Map as MapIcon, Menu, X, LogOut, User, Code, Box, GitBranch } from 'lucide-react';
import { ViewState } from '../types';
import { User as FirebaseUser } from 'firebase/auth';
import { DeveloperProfile } from './DeveloperProfile';

interface LayoutProps {
  children: React.ReactNode;
  activeView: ViewState;
  onNavigate: (view: ViewState) => void;
  user?: FirebaseUser | null;
  onSignOut?: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeView, onNavigate, user, onSignOut }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showDevProfile, setShowDevProfile] = useState(false);

  const handleNav = (view: ViewState) => {
    onNavigate(view);
    setIsMobileMenuOpen(false);
  };

  const NavContent = () => (
    <>
      <div className="p-6 border-b border-slate-700 flex items-center gap-3">
          <Sprout className="text-green-400 h-8 w-8" />
          <div>
            <h1 className="font-bold text-lg tracking-tight">3D Digital Twin</h1>
            <p className="text-xs text-slate-400">Engine v5.1-hybrid</p>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar" role="navigation" aria-label="Main Navigation">
            <button 
                onClick={() => handleNav('simulator')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${activeView === 'simulator' ? 'bg-slate-800 text-green-400' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                aria-current={activeView === 'simulator' ? 'page' : undefined}
            >
                <LayoutDashboard size={20} />
                <span className="font-medium">Tillage Simulator</span>
            </button>

            <button 
                onClick={() => handleNav('digital-twin-engine')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${activeView === 'digital-twin-engine' ? 'bg-slate-800 text-cyan-400' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                aria-current={activeView === 'digital-twin-engine' ? 'page' : undefined}
            >
                <GitBranch size={20} />
                <span className="font-medium">Digital Twin Engine</span>
            </button>

            <button 
                onClick={() => handleNav('field-mapper')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${activeView === 'field-mapper' ? 'bg-slate-800 text-green-400' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                aria-current={activeView === 'field-mapper' ? 'page' : undefined}
            >
                <MapIcon size={20} />
                <span className="font-medium">Field Mapper AI</span>
            </button>

            <button 
                onClick={() => handleNav('data-acquisition')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${activeView === 'data-acquisition' ? 'bg-slate-800 text-green-400' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                aria-current={activeView === 'data-acquisition' ? 'page' : undefined}
            >
                <Database size={20} />
                <span className="font-medium">Data Acquisition</span>
            </button>

            <div className="pt-4 mt-4 border-t border-slate-800" role="group" aria-label="System Menu">
                <button 
                    onClick={() => handleNav('reports')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${activeView === 'reports' ? 'bg-slate-800 text-green-400' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                    aria-current={activeView === 'reports' ? 'page' : undefined}
                >
                    <FileText size={20} />
                    <span>Reports & Export</span>
                </button>
                <button 
                    onClick={() => handleNav('configuration')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left ${activeView === 'configuration' ? 'bg-slate-800 text-green-400' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                    aria-current={activeView === 'configuration' ? 'page' : undefined}
                >
                    <Settings size={20} />
                    <span>Configuration</span>
                </button>
            </div>
        </nav>

        <div className="p-4 border-t border-slate-700 space-y-3">
          <div className="bg-slate-800 p-3 rounded-lg" title="Connection Status">
            <p className="text-xs text-slate-400 uppercase font-semibold mb-1">System Status</p>
            <div className="flex items-center gap-2" role="status">
              <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>
              <span className="text-xs font-mono">LPJmL-Hybrid: Online</span>
            </div>
          </div>
          
          {user && (
            <div className="flex items-center justify-between p-2 rounded-lg bg-slate-800/50">
                <div className="flex items-center gap-2 overflow-hidden">
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center shrink-0">
                        <User size={14} className="text-slate-300" />
                    </div>
                    <div className="flex flex-col overflow-hidden">
                        <span className="text-xs font-bold text-slate-200 truncate max-w-[110px]">Sagni B. Miressa</span>
                        <span className="text-[10px] text-slate-500 truncate max-w-[110px]">Researcher</span>
                    </div>
                </div>
                <button 
                    onClick={onSignOut}
                    className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition-colors" 
                    title="Sign Out"
                    aria-label="Sign Out"
                >
                    <LogOut size={16} />
                </button>
            </div>
          )}

          <button 
            onClick={() => setShowDevProfile(true)}
            className="w-full flex items-center justify-center gap-2 py-2 text-[10px] text-slate-500 hover:text-green-400 transition-colors border-t border-slate-700/50 mt-1"
            aria-label="View Developer Profile"
          >
            <Code size={12} />
            <span>Developer Info</span>
          </button>
        </div>
    </>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans text-slate-800">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-slate-900 text-white z-40 px-4 py-3 flex justify-between items-center shadow-md">
          <div className="flex items-center gap-2">
            <Sprout className="text-green-400 h-6 w-6" />
            <h1 className="font-bold text-md tracking-tight">3D Digital Twin Engine</h1>
          </div>
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
            className="p-1 hover:bg-slate-800 rounded transition-colors"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-30 bg-black/50" onClick={() => setIsMobileMenuOpen(false)}>
            <div className="absolute top-14 left-0 w-64 h-[calc(100vh-3.5rem)] bg-slate-900 shadow-xl flex flex-col" onClick={e => e.stopPropagation()}>
                <NavContent />
            </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="w-64 bg-slate-900 text-white hidden md:flex flex-col fixed h-full z-10">
         <NavContent />
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 overflow-y-auto mt-14 md:mt-0">
        {children}
      </main>

      {/* Developer Profile Modal */}
      <DeveloperProfile isOpen={showDevProfile} onClose={() => setShowDevProfile(false)} />
    </div>
  );
};
