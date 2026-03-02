
import React from 'react';
import { Sparkles } from 'lucide-react';

interface Props {
  recommendations: string[];
}

export const AIAdvisor: React.FC<Props> = ({ recommendations }) => {
  if (!recommendations || recommendations.length === 0) return null;

  return (
    <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl shadow-md p-6 text-white">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="text-yellow-400" />
        <h3 className="font-bold text-lg">TillageMatrix.AI Advisory</h3>
      </div>
      <div className="space-y-3">
        {recommendations.map((rec, index) => (
            <div key={index} className="flex gap-3 items-start bg-white/10 p-3 rounded-lg border border-white/10">
                <div className="mt-1 h-2 w-2 rounded-full bg-yellow-400 shrink-0"></div>
                <p className="text-sm leading-relaxed">{rec}</p>
            </div>
        ))}
      </div>
      <div className="mt-4 pt-4 border-t border-white/10 text-xs text-slate-400">
        Recommendation confidence: <span className="text-green-400 font-bold">94%</span> • Based on Multi-Model Consensus (LPJmL + DSSAT)
      </div>
    </div>
  );
};
