
import React, { useState } from 'react';
import { Book, FileText, ChevronRight, Search, Bookmark } from 'lucide-react';

const ARTICLES = [
  {
    id: 'framework-architecture',
    title: 'AI-Powered Digital Twin Framework',
    subtitle: 'Simulating Tillage and Spatiotemporal Straw Return in Rice–Wheat Rotation Systems',
    category: 'Core Architecture',
    readTime: '10 min read',
    content: (
      <div className="space-y-8 text-slate-700 leading-relaxed">
        <section>
          <h3 className="text-xl font-bold text-slate-900 mb-3">1. Introduction</h3>
          <p>
            Sustainable intensification of rice–wheat rotation systems requires a comprehensive understanding of how tillage practices and straw return strategies influence soil physical properties, carbon dynamics, water balance, and crop productivity across space and time. Traditional experimental approaches, while essential, are constrained by cost, duration, and limited spatiotemporal coverage. Process-based crop and ecosystem models offer mechanistic insight but are computationally intensive and often difficult to integrate into decision-making workflows.
          </p>
          <p className="mt-3">
            To address these challenges, this Digital Twin Simulator implements an AI-powered digital twin framework that couples process-based simulation models, machine learning surrogate models, and optimization algorithms within a unified web-based platform. The framework enables interactive, reproducible, and explainable simulation of tillage intensity and spatiotemporal straw return practices in rice–wheat rotation systems.
          </p>
          <p className="mt-3">
            This Knowledge Base article documents the scientific rationale, system architecture, model integration strategy, and decision-support logic underpinning the Digital Twin Simulator.
          </p>
        </section>

        <section>
          <h3 className="text-xl font-bold text-slate-900 mb-3">2. Conceptual Framework of the Digital Twin</h3>
          <p>
            A digital twin is defined as a virtual representation of a physical system that evolves synchronously with real-world processes through data, models, and feedback mechanisms. In the context of agricultural systems, the digital twin integrates:
          </p>
          <ul className="list-disc pl-6 mt-3 space-y-1">
            <li><strong>Physical system representation:</strong> Soil–crop–management interactions.</li>
            <li><strong>Process-based simulation models:</strong> Ecosystem and crop models.</li>
            <li><strong>Data-driven learning components:</strong> Machine learning surrogates.</li>
            <li><strong>Optimization and decision support:</strong> Multi-objective analysis.</li>
            <li><strong>Human–machine interaction:</strong> Web-based visualization and explanation.</li>
          </ul>
          <p className="mt-3">
            In this framework, the digital twin continuously simulates system responses to tillage intensity, straw incorporation depth, spatial distribution, and temporal scheduling across cropping seasons.
          </p>
        </section>

        <section>
          <h3 className="text-xl font-bold text-slate-900 mb-3">3. Knowledge Base Architecture</h3>
          <p>
            The Knowledge Base component serves as the scientific and technical backbone of the web application. It fulfills four primary roles:
          </p>
          <ol className="list-decimal pl-6 mt-3 space-y-1">
            <li>Documentation of theoretical foundations.</li>
            <li>Description of integrated models and assumptions.</li>
            <li>Explanation of AI-driven decision support logic.</li>
            <li>Guidance for reproducibility and interpretation of results.</li>
          </ol>
          <p className="mt-3">
            The Knowledge Base is organized into modular articles that correspond directly to backend simulation modules and frontend visualization components, ensuring transparency and traceability.
          </p>
        </section>

        <section>
          <h3 className="text-xl font-bold text-slate-900 mb-3">4. Process-Based Model Integration</h3>
          
          <h4 className="text-lg font-bold text-slate-800 mt-4 mb-2">4.1 Ecosystem and Soil Carbon Dynamics</h4>
          <p>
            The digital twin incorporates ecosystem-level representations inspired by global managed land models that explicitly simulate tillage effects on soil organic carbon (SOC), bulk density, and residue decomposition. Tillage intensity is parameterized using a disturbance coefficient that modifies carbon turnover rates and soil structural properties.
          </p>
          <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 mt-3">
            <span className="text-sm font-bold text-slate-600 block mb-2">Key Modeled Processes:</span>
            <ul className="list-disc pl-5 text-sm">
                <li>Tillage-induced SOC mineralization</li>
                <li>Vertical redistribution of residues</li>
                <li>Changes in soil bulk density and porosity</li>
                <li>Feedbacks between soil structure and carbon cycling</li>
            </ul>
          </div>

          <h4 className="text-lg font-bold text-slate-800 mt-4 mb-2">4.2 Crop–Soil–Water Interactions</h4>
          <p>
            Crop growth and soil water balance are simulated through simplified crop–soil interaction modules consistent with established crop system models. The framework captures root zone soil moisture dynamics, residue effects on evaporation and infiltration, yield response to soil physical constraints, and drought sensitivity under reduced and conventional tillage.
          </p>
        </section>

        <section>
          <h3 className="text-xl font-bold text-slate-900 mb-3">5. Machine Learning Surrogate Modeling</h3>
          <p>
            Process-based models, while mechanistically robust, are computationally expensive when used for large scenario ensembles or real-time optimization. To overcome this limitation, the digital twin employs machine learning surrogate models trained on simulation outputs.
          </p>
          
          <h4 className="text-lg font-bold text-slate-800 mt-4 mb-2">5.1 Role of Surrogate Models</h4>
          <p>
            Surrogate models approximate the response surface of complex simulations, enabling rapid prediction of SOC change and yield outcomes, real-time scenario exploration via the web interface, and efficient optimization across management parameter spaces. Random forest and ensemble regression techniques are used due to their robustness, interpretability, and ability to handle nonlinear interactions.
          </p>

          <h4 className="text-lg font-bold text-slate-800 mt-4 mb-2">5.2 Feature Engineering and Inputs</h4>
          <p>
            Input features include tillage depth and intensity index, straw return rate and spatial distribution, initial soil properties, and climatic/seasonal indicators. Outputs include predicted SOC change, yield, and soil water indicators, forming the basis for AI-driven recommendations.
          </p>
        </section>

        <section>
          <h3 className="text-xl font-bold text-slate-900 mb-3">6. AI-Powered Decision Support</h3>
          
          <h4 className="text-lg font-bold text-slate-800 mt-4 mb-2">6.1 Hybrid Optimization Strategy</h4>
          <p>
            The Digital Twin Simulator integrates a hybrid optimization engine combining evolutionary algorithms with machine learning predictions. This approach enables multi-objective optimization across competing goals such as maximizing soil carbon sequestration, maintaining crop yield, reducing soil compaction risk, and improving drought resilience.
          </p>

          <h4 className="text-lg font-bold text-slate-800 mt-4 mb-2">6.2 Explainable AI (XAI)</h4>
          <p>
            To ensure transparency and user trust, the decision support system includes an explainable AI layer that translates model outputs into human-interpretable recommendations. Each recommendation is accompanied by a ranked list of contributing factors, quantitative trade-off explanations, and management rationale grounded in soil and crop science.
          </p>
        </section>

        <section>
          <h3 className="text-xl font-bold text-slate-900 mb-3">7. Spatiotemporal Analysis Capability</h3>
          <p>
            The framework supports spatiotemporal simulation by linking management practices with spatially explicit soil and climate data. Users can explore field-scale heterogeneity in soil response, temporal trajectories across cropping cycles, and scenario comparisons across seasons and locations.
          </p>
        </section>

        <section>
          <h3 className="text-xl font-bold text-slate-900 mb-3">8. Reproducibility and Scientific Transparency</h3>
          <p>
            All components of the Digital Twin Simulator are designed to ensure full reproducibility:
          </p>
          <ul className="list-disc pl-6 mt-3 space-y-1">
            <li>Version-controlled source code.</li>
            <li>Containerized execution environments.</li>
            <li>Explicit parameter documentation.</li>
            <li>Deterministic model execution where applicable.</li>
          </ul>
        </section>

        <section>
          <h3 className="text-xl font-bold text-slate-900 mb-3">9. Intended Use and Limitations</h3>
          <p>
            The Digital Twin Simulator is intended for research hypothesis testing, scenario analysis and decision support, and educational purposes. While the framework integrates established modeling concepts, users should recognize that outcomes depend on model assumptions, parameterization quality, and data availability. Results should be interpreted as decision support rather than absolute predictions.
          </p>
        </section>

        <section className="bg-blue-50 p-6 rounded-xl border-l-4 border-blue-500">
          <h3 className="text-xl font-bold text-blue-900 mb-2">10. Conclusion</h3>
          <p className="text-blue-800">
            The AI-powered Digital Twin Framework presented in this Knowledge Base represents a novel integration of process-based simulation, machine learning, and web-based decision support for rice–wheat rotation systems. By combining scientific rigor with computational efficiency and transparency, the framework provides a powerful tool for evaluating tillage and straw management strategies under diverse environmental conditions.
          </p>
        </section>
      </div>
    )
  }
];

export const KnowledgeBase: React.FC = () => {
  const [selectedArticleId, setSelectedArticleId] = useState<string>(ARTICLES[0].id);
  const [searchTerm, setSearchTerm] = useState('');

  const selectedArticle = ARTICLES.find(a => a.id === selectedArticleId);

  return (
    <div className="flex flex-col md:flex-row h-[700px] bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      
      {/* Sidebar - Article List */}
      <div className="w-full md:w-80 bg-slate-50 border-r border-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-200">
           <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-3">
             <Book size={18} className="text-blue-600"/> Knowledge Base
           </h3>
           <div className="relative">
             <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
             <input 
               type="text" 
               placeholder="Search documentation..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
             />
           </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
           <div className="px-3 py-2 text-[10px] font-bold uppercase text-slate-400 tracking-wider">
             Documentation
           </div>
           {ARTICLES.map(article => (
             <button
               key={article.id}
               onClick={() => setSelectedArticleId(article.id)}
               className={`w-full text-left p-3 rounded-lg text-sm transition-all flex items-start gap-3 group ${selectedArticleId === article.id ? 'bg-white shadow-sm border border-slate-200 ring-1 ring-blue-500/20' : 'hover:bg-slate-100 hover:text-slate-900 text-slate-600'}`}
             >
               <div className={`mt-0.5 shrink-0 ${selectedArticleId === article.id ? 'text-blue-600' : 'text-slate-400'}`}>
                 <FileText size={16} />
               </div>
               <div>
                 <p className={`font-semibold ${selectedArticleId === article.id ? 'text-blue-700' : 'text-slate-700'}`}>
                    {article.title}
                 </p>
                 <p className="text-xs text-slate-400 mt-1 truncate">{article.category}</p>
               </div>
               {selectedArticleId === article.id && (
                 <ChevronRight size={16} className="ml-auto text-blue-500 self-center" />
               )}
             </button>
           ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar bg-white relative">
         {selectedArticle ? (
            <div className="max-w-4xl mx-auto p-8 md:p-12">
               <div className="mb-8 border-b border-slate-100 pb-8">
                  <div className="flex items-center gap-2 text-xs text-blue-600 font-bold uppercase tracking-wider mb-3">
                    <span className="bg-blue-50 px-2 py-1 rounded">{selectedArticle.category}</span>
                    <span className="text-slate-300">•</span>
                    <span className="text-slate-500">{selectedArticle.readTime}</span>
                  </div>
                  <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4 leading-tight">
                    {selectedArticle.title}
                  </h1>
                  <p className="text-lg text-slate-500 font-medium">
                    {selectedArticle.subtitle}
                  </p>
               </div>
               
               <article className="prose prose-slate max-w-none prose-headings:font-bold prose-a:text-blue-600">
                  {selectedArticle.content}
               </article>

               <div className="mt-12 pt-8 border-t border-slate-100 flex justify-between items-center">
                  <p className="text-xs text-slate-400">
                    Last updated: October 2024 • Version 1.2
                  </p>
                  <button className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 transition-colors">
                    <Bookmark size={16} /> Save Article
                  </button>
               </div>
            </div>
         ) : (
           <div className="flex flex-col items-center justify-center h-full text-slate-400">
             <Book size={48} className="mb-4 opacity-20" />
             <p>Select an article to view details</p>
           </div>
         )}
      </div>
    </div>
  );
};
