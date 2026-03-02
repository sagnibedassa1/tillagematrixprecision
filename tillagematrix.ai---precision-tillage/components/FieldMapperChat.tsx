
import React, { useState, useEffect, useRef } from 'react';
import { Send, Loader2, Bot, X, Maximize2, Minimize2, BookOpen } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { GoogleGenAI, Chat } from "@google/genai";
import { User as FirebaseUser } from 'firebase/auth';
import { FieldFeature, SoilType, WeatherDay } from '../types';
import { SOIL_INFO } from '../constants';

interface Props {
  field: FieldFeature;
  weather?: WeatherDay[];
  onClose?: () => void;
  user?: FirebaseUser | null;
}

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export const FieldMapperChat: React.FC<Props> = ({ field, weather, onClose, user }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  // Initialize Chat Session with Context
  useEffect(() => {
    const initChat = async () => {
      try {
        if (process.env.API_KEY) {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            // Construct context-rich system instruction
            const recentMoisture = field.sensorData.moisture.slice(-3).join(', ');
            const avgMoisture = (field.sensorData.moisture.slice(-3).reduce((a, b) => a + b, 0) / 3).toFixed(1);
            const avgTemp = (field.sensorData.temp.slice(-3).reduce((a, b) => a + b, 0) / 3).toFixed(1);
            const currentStrategy = field.tillageStrategy || "Not specified";
            const soilInfo = field.soilType ? SOIL_INFO[field.soilType as SoilType] : "Unknown Soil Characteristics";
            
            // Calculate Crop Stage based on Month
            const currentMonth = new Date().getMonth() + 1; // 1-12
            let stage = "Unknown Stage";
            if (field.crop === 'Rice') {
                if (currentMonth >= 4 && currentMonth <= 6) stage = "Vegetative (Tillering)";
                else if (currentMonth >= 7 && currentMonth <= 8) stage = "Reproductive (Panicle Initiation)";
                else if (currentMonth >= 9 && currentMonth <= 10) stage = "Ripening / Harvest";
                else stage = "Fallow / Pre-planting";
            } else if (field.crop === 'Wheat') {
                if (currentMonth >= 10 || currentMonth === 12 || currentMonth === 1) stage = "Vegetative (Seedling/Tillering)";
                else if (currentMonth >= 2 && currentMonth <= 3) stage = "Reproductive (Jointing/Booting)";
                else if (currentMonth >= 4 && currentMonth <= 5) stage = "Ripening (Grain Filling)";
                else stage = "Fallow";
            }

            const systemInstruction = `You are Field Mapper AI, a specialized agronomic assistant for the field "${field.name}".
            
            **Field Context:**
            - **Crop:** ${field.crop} (Current Stage: ${stage})
            - **Soil:** ${field.soilType || 'Unknown'} (${soilInfo})
            - **Status:** ${field.status}
            - **Management:** ${currentStrategy} (Tillage)
            - **Recent Conditions:** Avg Temp ${avgTemp}°C, Avg Moisture ${avgMoisture}%
            - **User Notes:** "${field.notes || "None"}"
            
            **Core Directive:**
            1. Analyze the user's questions in the context of the **${stage}** phase.
            2. **CRITICAL:** Evaluate the **Active Tillage Strategy** ("${currentStrategy}") against the **${field.soilType}** properties and current temperature/moisture trends.
            3. If stress is detected (e.g. low moisture during reproductive stage), suggest immediate mitigation.
            4. Keep responses professional, concise, and agronomy-focused.`;

            const session = ai.chats.create({
            model: 'gemini-3-flash-preview',
            config: {
                systemInstruction: systemInstruction,
            }
            });

            if (isMounted.current) {
                setChatSession(session);
                // Initial Message
                setMessages([{
                    id: 'init',
                    role: 'model',
                    text: `Analyzing **${field.name}**... \n\nI have accessed the real-time sensor array. I can help evaluate the suitability of **${currentStrategy}** given the current **${stage}** and soil conditions.`
                }]);
            }
        } else {
             // -----------------
             // DEMO MODE INIT
             // -----------------
             const avgMoisture = (field.sensorData.moisture.reduce((a,b)=>a+b,0)/field.sensorData.moisture.length).toFixed(1);
             const demoText = `**Field Analysis Mode (Demo):** \n\nI've loaded the static profile for **${field.name}**.\n\n- **Crop:** ${field.crop}\n- **Soil:** ${field.soilType}\n- **Moisture Avg:** ${avgMoisture}%\n\nAs I am currently offline (No API Key), I can only provide general best practices derived from the **${field.soilType}** management protocols.`;
             
             if (isMounted.current) {
                 setMessages([{
                    id: 'init',
                    role: 'model',
                    text: demoText
                }]);
             }
        }
      } catch (error) {
        console.error("Failed to init field chat", error);
      }
    };

    initChat();
  }, [field.id, field.tillageStrategy, weather]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userText = input;
    setInput('');
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', text: userText }]);
    setIsLoading(true);

    if (chatSession) {
        try {
            const result = await chatSession.sendMessage({ message: userText });
            if (isMounted.current) {
                setMessages(prev => [...prev, { 
                    id: (Date.now() + 1).toString(), 
                    role: 'model', 
                    text: result.text 
                }]);
            }
        } catch (error) {
            console.error("Chat error", error);
            if (isMounted.current) {
                setMessages(prev => [...prev, { 
                    id: (Date.now() + 1).toString(), 
                    role: 'model', 
                    text: "Sorry, I encountered an error processing your request. Please try again." 
                }]);
            }
        } finally {
            if (isMounted.current) {
                setIsLoading(false);
            }
        }
    } else {
        // -----------------
        // DEMO MODE RESPONDER
        // -----------------
        await new Promise(resolve => setTimeout(resolve, 800));
        
        if (!isMounted.current) return;

        let demoReply = `**Offline Analysis:** \n\nRegarding "${userText}". \n\nFor **${field.soilType}**, maintaining appropriate residue cover is essential. `;
        
        if (userText.toLowerCase().includes('strategy') || userText.toLowerCase().includes('tillage')) {
            demoReply += `Given the **${field.status}** status, I recommend a conservative approach like **Reduced Tillage** to minimize soil disturbance and conserve the ${field.sensorData.moisture[0]}% moisture levels currently observed.`;
        } else if (userText.toLowerCase().includes('moisture') || userText.toLowerCase().includes('water')) {
            demoReply += `The average moisture is ${(field.sensorData.moisture.reduce((a,b)=>a+b,0)/field.sensorData.moisture.length).toFixed(1)}%. This is within a reasonable range for ${field.crop}, but continue to monitor for rapid drying events.`;
        } else {
            demoReply += `Please consult the **Strategy Matrix** in the Data Acquisition tab for specific codes related to ${field.crop}.`;
        }

        setMessages(prev => [...prev, { 
            id: (Date.now() + 1).toString(), 
            role: 'model', 
            text: demoReply
        }]);
        setIsLoading(false);
    }
  };

  const quickActions = [
    "Evaluate Current Strategy",
    "Recommend Tillage Strategy",
    "Analyze Moisture Trends",
    "Explain Stress Causes",
    "Straw Management Advice"
  ];

  return (
    <div className={`flex flex-col bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden transition-all duration-300 ${isExpanded ? 'fixed inset-4 z-50' : 'h-[500px] w-full'}`}>
      
      {/* Header */}
      <div className="bg-emerald-600 text-white p-3 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-2">
            <div className="bg-white/20 p-1.5 rounded-lg">
                <Bot size={18} className="text-white" />
            </div>
            <div>
                <h3 className="font-bold text-sm">Field Mapper AI</h3>
                <p className="text-[10px] text-emerald-100 flex items-center gap-1">
                    {field.name} • {field.crop} {chatSession ? '' : '(Demo Mode)'}
                </p>
            </div>
        </div>
        <div className="flex items-center gap-1">
            <button 
                onClick={() => setIsExpanded(!isExpanded)} 
                className="p-1 hover:bg-white/20 rounded transition-colors"
                title={isExpanded ? "Minimize" : "Maximize"}
            >
                {isExpanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
            {onClose && (
                <button 
                    onClick={onClose} 
                    className="p-1 hover:bg-white/20 rounded transition-colors"
                    title="Close Chat"
                >
                    <X size={16} />
                </button>
            )}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 custom-scrollbar">
        {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-2">
                <Loader2 size={24} className="animate-spin" />
                <span className="text-xs">Initializing Field Context...</span>
            </div>
        )}
        
        {messages.map((msg) => (
            <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'model' && (
                     <div className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                        {chatSession ? <Bot size={14} className="text-emerald-600" /> : <BookOpen size={14} className="text-emerald-600" />}
                     </div>
                )}
                <div className={`max-w-[85%] rounded-lg px-3 py-2 text-sm shadow-sm ${
                    msg.role === 'user' 
                        ? 'bg-emerald-600 text-white rounded-tr-none' 
                        : 'bg-white text-slate-700 border border-slate-200 rounded-tl-none'
                }`}>
                    <div className="prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0 text-inherit">
                        <ReactMarkdown>
                            {msg.text}
                        </ReactMarkdown>
                    </div>
                </div>
            </div>
        ))}
        {isLoading && (
            <div className="flex gap-3 justify-start">
                 <div className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <Bot size={14} className="text-emerald-600" />
                 </div>
                 <div className="bg-white border border-slate-200 rounded-lg rounded-tl-none px-4 py-2 shadow-sm">
                    <Loader2 size={16} className="animate-spin text-emerald-500" />
                 </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Actions (Only if few messages) */}
      {messages.length < 3 && !isLoading && (
         <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 overflow-x-auto whitespace-nowrap custom-scrollbar">
            <div className="flex gap-2">
                {quickActions.map((action, idx) => (
                    <button
                        key={idx}
                        onClick={() => { setInput(action); handleSend(); }}
                        className="px-3 py-1 bg-white border border-slate-200 text-slate-600 text-xs rounded-full hover:bg-emerald-50 hover:border-emerald-200 hover:text-emerald-700 transition-colors"
                    >
                        {action}
                    </button>
                ))}
            </div>
         </div>
      )}

      {/* Input Area */}
      <div className="p-3 bg-white border-t border-slate-200">
        <div className="relative flex items-center gap-2">
            <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask about this field..."
                className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm text-slate-700"
            />
            <button 
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="p-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
                <Send size={16} />
            </button>
        </div>
      </div>
    </div>
  );
};
