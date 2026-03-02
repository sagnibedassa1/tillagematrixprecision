import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, Loader2, Globe, AlertTriangle, Database } from 'lucide-react';
import { GoogleGenAI, Chat } from "@google/genai";
import ReactMarkdown from 'react-markdown';

interface Source {
    title: string;
    uri: string;
}

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  sources?: Source[];
}

// Fallback "Knowledge Base" data for Demo Mode (General Internet-style summaries)
const FALLBACK_KNOWLEDGE = [
    {
        keywords: ['tillage', 'plowing', 'rotary', 'conservation'],
        response: "### Tillage Methods Overview\n\n" +
        "**Tillage** is the agricultural preparation of soil by mechanical agitation.\n\n" +
        "*   **Conventional Tillage:** Involves intensive soil manipulation (e.g., plowing). It prepares a fine seedbed but can lead to moisture loss.\n" +
        "*   **Conservation Tillage:** Reduces soil disturbance (e.g., No-Till). This approach helps reduce erosion and conserve soil moisture.\n\n" +
        "**Digital Twin Context:** In the LPJmL model, tillage intensity directly affects the soil respiration rate coefficient."
    },
    {
        keywords: ['hga', 'algorithm', 'genetic', 'optimize'],
        response: "### Hybrid Genetic Algorithm (HGA)\n\n" +
        "The HGA is used within this framework to find the optimal tillage intensity parameter.\n\n" +
        "1.  **Selection:** Selects high-performing tillage parameters that yield high SOC.\n" +
        "2.  **Crossover & Mutation:** Explores new parameter combinations.\n" +
        "3.  **Objective:** Maximize Net Carbon Sequestration (delta SOC) while maintaining yield stability.\n\n" +
        "**Outcome:** It suggests a specific intensity (0.0 - 1.0) best suited for your soil type."
    },
    {
        keywords: ['soc', 'carbon', 'sequestration', 'delta'],
        response: "### Soil Organic Carbon (Delta SOC)\n\n" +
        "**Delta SOC** measures the change in carbon stock over the simulation period.\n\n" +
        "*   **Positive Delta SOC:** Indicates carbon sequestration (Regenerative).\n" +
        "*   **Negative Delta SOC:** Indicates carbon loss to the atmosphere (Emission source).\n\n" +
        "**LPJmL Logic:** Tillage increases the decomposition rate of the fast soil carbon pool, often reducing SOC unless straw return is high."
    }
];

const GENERAL_FALLBACK = "### Knowledge Base Search\n\n" +
"I am currently running in **Demo Mode** (Offline).\n\n" +
"I don't have access to the live internet right now. However, I can explain the internal logic of:\n\n" +
"*   **LPJmL-Tillage Coupling**\n" +
"*   **HGA Optimization**\n" +
"*   **The 6x6 Straw Return Matrix**\n\n" +
"Please try asking about one of these topics.";

export const Chatbot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { 
        id: 'init', 
        role: 'model', 
        text: "**Hello!** I am the **XAI (Explainable AI)** assistant for this Digital Twin.\n\n" +
        "I can explain:\n" +
        "*   Why the **HGA** recommended a specific strategy.\n" +
        "*   How the **LPJmL** model calculates Carbon (Delta SOC).\n" +
        "*   The trade-offs in the **6x6 Precision Matrix**.\n\n" +
        "Ask me to interpret your simulation results."
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  useEffect(() => {
    const initChat = async () => {
        try {
            if (process.env.API_KEY) {
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
                const session = ai.chats.create({
                    model: 'gemini-3-flash-preview',
                    config: {
                        tools: [{googleSearch: {}}],
                        systemInstruction: "You are an XAI (Explainable AI) Assistant for the 'TillageMatrix.AI' Digital Twin.\n\n" +
                        "**Core Knowledge Base:**\n" +
                        "1. **LPJmL-Tillage Coupling:** You understand that tillage intensity modifies the soil decomposition rate in the LPJmL 5.0 model. Higher intensity = faster carbon loss.\n" +
                        "2. **HGA (Hybrid Genetic Algorithm):** You explain that the system uses HGA to find the optimal tillage intensity to maximize SOC.\n" +
                        "3. **6x6 Matrix:** You understand the framework of 36 straw return models (Spatial Depth vs Temporal Mode).\n\n" +
                        "**Behavior:**\n" +
                        "1.  **Explain, Don't Just Answer:** When a user asks \"Why?\", explain the underlying biophysical mechanism (e.g., oxidation, mineralization).\n" +
                        "2.  **Context Aware:** Refer to the \"Digital Twin\" and \"Simulation\" frequently.\n" +
                        "3.  **Search:** Use Google Search for real-world agronomic validation if needed.\n\n" +
                        "**Goal:** Transparently explain the AI's decision-making process to researchers and farmers.",
                    }
                });
                if (isMounted.current) {
                    setChatSession(session);
                    setError(null);
                }
            } else {
                console.log("Chatbot running in Demo Mode (No API Key)");
            }
        } catch (e) {
            console.error("Failed to init AI", e);
        }
    };

    initChat();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim()) return;

    // Add user message
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // ---------------------------------------------------------
    // DEMO MODE HANDLER (No API Key)
    // ---------------------------------------------------------
    if (!chatSession) {
         // Simulate network delay
         await new Promise(resolve => setTimeout(resolve, 600));
         
         if (!isMounted.current) return;

         const lowerInput = userMsg.text.toLowerCase();
         const match = FALLBACK_KNOWLEDGE.find(k => k.keywords.some(kw => lowerInput.includes(kw)));
         
         const responseText = match ? match.response : GENERAL_FALLBACK;

         const modelMsg: Message = { 
            id: (Date.now() + 1).toString(), 
            role: 'model', 
            text: responseText 
        };
        setMessages(prev => [...prev, modelMsg]);
        setIsLoading(false);
        return;
    }

    // ---------------------------------------------------------
    // LIVE AI HANDLER
    // ---------------------------------------------------------
    try {
        const result = await chatSession.sendMessage({ message: userMsg.text });
        const responseText = result.text;
        
        // Extract Grounding Metadata (Sources)
        let sources: Source[] = [];
        const groundingChunks = result.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (groundingChunks) {
            const rawSources = groundingChunks.map((chunk: any) => {
                if (chunk.web) {
                    return { title: chunk.web.title, uri: chunk.web.uri };
                }
                return null;
            }).filter((s: any) => s !== null);
            
            // Deduplicate sources
            sources = rawSources.filter((v: Source, i: number, a: Source[]) => 
                a.findIndex(v2 => (v2.uri === v.uri)) === i
            );
        }

        if (isMounted.current) {
            const modelMsg: Message = { 
                id: (Date.now() + 1).toString(), 
                role: 'model', 
                text: responseText,
                sources: sources.length > 0 ? sources : undefined
            };
            
            setMessages(prev => [...prev, modelMsg]);
        }

    } catch (error) {
        console.error("Chat API error:", error);
        if (isMounted.current) {
            setMessages(prev => [...prev, { 
                id: (Date.now() + 1).toString(), 
                role: 'model', 
                text: "I'm having trouble connecting to the internet right now. Please try again later." 
            }]);
        }
    } finally {
        if (isMounted.current) {
            setIsLoading(false);
        }
    }
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 h-14 w-14 bg-slate-900 hover:bg-slate-800 text-white rounded-full shadow-lg flex items-center justify-center transition-all z-50 hover:scale-110"
      >
        <MessageSquare size={24} />
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-2xl shadow-2xl flex flex-col border border-slate-200 z-50 font-sans">
      {/* Header */}
      <div className="bg-slate-900 text-white p-4 rounded-t-2xl flex justify-between items-center shadow-md">
        <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-blue-500">
                <Bot size={20} className="text-white" />
            </div>
            <div>
                <h3 className="font-bold text-sm">XAI Assistant</h3>
                <p className="text-[10px] flex items-center gap-1 text-slate-300">
                    <span className={`w-1.5 h-1.5 rounded-full ${chatSession ? 'bg-green-400' : 'bg-amber-400'}`}></span> 
                    {chatSession ? 'Online' : 'Demo Mode'}
                </p>
            </div>
        </div>
        <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white transition-colors">
            <X size={20} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 custom-scrollbar">
        {messages.map((msg) => (
            <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[90%] rounded-2xl p-3 text-sm shadow-sm ${
                    msg.role === 'user' 
                        ? 'bg-blue-600 text-white rounded-tr-none' 
                        : 'bg-white text-slate-700 border border-slate-200 rounded-tl-none'
                }`}>
                    {msg.role === 'model' && (
                        <div className="flex items-center gap-1 text-xs font-bold mb-2 opacity-70 border-b border-slate-100 pb-1">
                             <span className="flex items-center gap-1 text-blue-600">
                                {chatSession ? <Globe size={12} /> : <Database size={12} />}
                                {chatSession ? 'XAI Logic' : 'Offline Library'}
                             </span>
                        </div>
                    )}
                    <div className="prose prose-sm max-w-none prose-p:my-2 prose-ul:my-2 prose-li:my-0 text-inherit prose-headings:font-bold prose-headings:text-inherit prose-strong:text-inherit">
                        <ReactMarkdown>
                            {msg.text}
                        </ReactMarkdown>
                    </div>
                </div>
                
                {/* Grounding Sources (Citation) */}
                {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-1 ml-1 max-w-[90%]">
                        <div className="flex flex-wrap gap-1.5">
                            {msg.sources.map((src, idx) => (
                                <a 
                                    key={idx} 
                                    href={src.uri} 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="flex items-center gap-1 px-2 py-0.5 bg-slate-200 hover:bg-slate-300 text-[9px] text-slate-600 rounded-md transition-colors font-medium truncate max-w-[150px]"
                                    title={src.title}
                                >
                                    <Globe size={9} />
                                    <span className="truncate">{src.title}</span>
                                </a>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        ))}
        {isLoading && (
            <div className="flex justify-start">
                <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none p-4 shadow-sm">
                    <Loader2 size={20} className="animate-spin text-blue-600" />
                </div>
            </div>
        )}
        {error && (
            <div className="flex justify-center">
                 <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2 rounded-lg flex items-center gap-2">
                    <AlertTriangle size={12} />
                    {error}
                 </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-white border-t border-slate-100 rounded-b-2xl">
        <div className="relative flex items-center">
            <input
                type="text"
                maxLength={500}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask 'Why did HGA choose this?'..."
                className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-slate-700"
            />
            <button 
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="absolute right-2 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
                <Send size={16} />
            </button>
        </div>
        <div className="text-[10px] text-center text-slate-400 mt-2">
            {chatSession ? 'XAI explanations powered by Google GenAI.' : 'Demo Mode: Limited offline knowledge base active.'}
        </div>
      </div>
    </div>
  );
};
