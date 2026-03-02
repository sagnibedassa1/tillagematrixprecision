
import React from 'react';
import { X, Linkedin, Globe, Code, ExternalLink } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const DeveloperProfile: React.FC<Props> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 transition-all">
      <div 
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all scale-100 opacity-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Section */}
        <div className="bg-slate-900 p-8 text-white relative flex flex-col items-center">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white bg-white/10 hover:bg-white/20 rounded-full p-1 transition-colors"
          >
            <X size={20} />
          </button>
          
          <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full flex items-center justify-center mb-4 shadow-xl border-4 border-slate-800 ring-2 ring-green-500/50">
            <Code size={40} className="text-white" />
          </div>
          
          <h2 className="text-3xl font-bold tracking-tight">Sagni B. Miressa</h2>
          <div className="flex items-center gap-2 mt-2">
            <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-bold uppercase tracking-wider border border-green-500/30">
              Researcher
            </span>
          </div>
        </div>
        
        {/* Content Section */}
        <div className="p-8 space-y-6">
          <div className="text-center space-y-2">
            <p className="text-slate-600 text-sm leading-relaxed">
              Expert Full Stack Engineer specializing in cloud-native geospatial decision support systems and AI-integrated agricultural technologies.
            </p>
          </div>
          
          <div className="space-y-3 pt-2">
            <a 
              href="https://www.linkedin.com/in/sagni307327275" 
              target="_blank" 
              rel="noopener noreferrer"
              className="group flex items-center justify-center gap-3 w-full py-3.5 px-4 bg-[#0077b5] hover:bg-[#006396] text-white rounded-xl transition-all shadow-md hover:shadow-lg font-medium"
            >
              <Linkedin size={20} className="group-hover:scale-110 transition-transform" />
              <span>Connect on LinkedIn</span>
              <ExternalLink size={14} className="opacity-50" />
            </a>
            
            <a 
              href="https://sagni-miressa-profes-umu5.bolt.host/" 
              target="_blank" 
              rel="noopener noreferrer"
              className="group flex items-center justify-center gap-3 w-full py-3.5 px-4 bg-slate-50 hover:bg-slate-100 text-slate-800 rounded-xl transition-all border border-slate-200 hover:border-slate-300 font-medium"
            >
              <Globe size={20} className="text-slate-500 group-hover:text-slate-700 transition-colors" />
              <span>View Portfolio</span>
              <ExternalLink size={14} className="opacity-50" />
            </a>
          </div>
        </div>
        
        {/* Footer */}
        <div className="bg-slate-50 p-4 text-center border-t border-slate-100">
          <p className="text-xs text-slate-400 font-medium">
            Designed & Developed for TillageMatrix.AI
          </p>
        </div>
      </div>
    </div>
  );
};
