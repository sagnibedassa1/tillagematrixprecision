
import React, { useState } from 'react';
import { Settings, User, Bell, Shield, Database, Save, RotateCcw, ToggleLeft, ToggleRight, Smartphone, Mail, Globe, Lock, BookOpen } from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { KnowledgeBase } from './KnowledgeBase';

interface Props {
  user?: FirebaseUser | null;
}

export const ConfigurationPanel: React.FC<Props> = ({ user }) => {
  const [activeSection, setActiveSection] = useState<'profile' | 'system' | 'notifications' | 'knowledge'>('profile');
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [dataSharing, setDataSharing] = useState(false);
  const [unitSystem, setUnitSystem] = useState('metric');
  const [autoSave, setAutoSave] = useState(true);

  const handleSave = () => {
      alert("Settings saved successfully!");
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
        <div>
            <h2 className="text-2xl font-bold text-slate-800">System Configuration</h2>
            <p className="text-slate-500">Manage user profile, application preferences, and documentation resources.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Settings Nav */}
            <div className="md:col-span-3 space-y-1">
                <button 
                    onClick={() => setActiveSection('profile')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors text-left ${activeSection === 'profile' ? 'bg-slate-800 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
                >
                    <User size={18} /> Profile & Account
                </button>
                <button 
                    onClick={() => setActiveSection('system')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors text-left ${activeSection === 'system' ? 'bg-slate-800 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
                >
                    <Settings size={18} /> System Preferences
                </button>
                <button 
                    onClick={() => setActiveSection('notifications')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors text-left ${activeSection === 'notifications' ? 'bg-slate-800 text-white' : 'text-slate-600 hover:bg-slate-100'}`}
                >
                    <Bell size={18} /> Notifications
                </button>
                <div className="pt-4 mt-2 border-t border-slate-200">
                    <button 
                        onClick={() => setActiveSection('knowledge')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors text-left ${activeSection === 'knowledge' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'}`}
                    >
                        <BookOpen size={18} /> Knowledge Base
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="md:col-span-9">
                {activeSection === 'knowledge' ? (
                    <KnowledgeBase />
                ) : (
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 min-h-[500px]">
                        
                        {activeSection === 'profile' && (
                            <div className="space-y-6">
                                <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-2">Profile Settings</h3>
                                
                                <div className="flex items-center gap-4 mb-6">
                                    <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 text-xl font-bold">
                                        {user?.email?.[0].toUpperCase() || 'U'}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800">{user?.displayName || 'Research User'}</h4>
                                        <p className="text-sm text-slate-500">{user?.email}</p>
                                        <span className="inline-block mt-1 px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold uppercase rounded">Researcher Level 2</span>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                                        <input type="text" defaultValue="Dr. Sagni B. Miressa" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Organization</label>
                                        <input type="text" defaultValue="Yangtze Agricultural Research Inst." className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                                        <input type="text" disabled defaultValue="Senior Agronomist" className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-500" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Region</label>
                                        <select className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none">
                                            <option>Asia / Pacific</option>
                                            <option>North America</option>
                                            <option>Europe</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-100">
                                    <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                                        <Shield size={16} className="text-slate-500"/> Security
                                    </h4>
                                    <button className="text-sm text-blue-600 font-medium hover:underline flex items-center gap-2">
                                        <Lock size={14} /> Change Password
                                    </button>
                                </div>
                            </div>
                        )}

                        {activeSection === 'system' && (
                            <div className="space-y-6">
                                <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-2">System Preferences</h3>
                                
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                                        <div className="flex items-center gap-3">
                                            <Globe size={20} className="text-slate-500" />
                                            <div>
                                                <p className="font-bold text-slate-700 text-sm">Measurement Units</p>
                                                <p className="text-xs text-slate-500">Select preferred unit system for outputs</p>
                                            </div>
                                        </div>
                                        <div className="flex bg-white rounded-lg p-1 border border-slate-200">
                                            <button 
                                                onClick={() => setUnitSystem('metric')}
                                                className={`px-3 py-1 text-xs font-bold rounded ${unitSystem === 'metric' ? 'bg-slate-800 text-white shadow' : 'text-slate-500 hover:bg-slate-100'}`}
                                            >
                                                Metric
                                            </button>
                                            <button 
                                                onClick={() => setUnitSystem('imperial')}
                                                className={`px-3 py-1 text-xs font-bold rounded ${unitSystem === 'imperial' ? 'bg-slate-800 text-white shadow' : 'text-slate-500 hover:bg-slate-100'}`}
                                            >
                                                Imperial
                                            </button>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                                        <div className="flex items-center gap-3">
                                            <Database size={20} className="text-slate-500" />
                                            <div>
                                                <p className="font-bold text-slate-700 text-sm">Auto-Save Simulations</p>
                                                <p className="text-xs text-slate-500">Automatically persist simulation runs to history</p>
                                            </div>
                                        </div>
                                        <button onClick={() => setAutoSave(!autoSave)} className={`text-slate-400 hover:text-green-600 transition-colors`}>
                                            {autoSave ? <ToggleRight size={32} className="text-green-600" /> : <ToggleLeft size={32} />}
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                                        <div className="flex items-center gap-3">
                                            <Database size={20} className="text-slate-500" />
                                            <div>
                                                <p className="font-bold text-slate-700 text-sm">Anonymous Data Sharing</p>
                                                <p className="text-xs text-slate-500">Share aggregated data to improve global models</p>
                                            </div>
                                        </div>
                                        <button onClick={() => setDataSharing(!dataSharing)} className={`text-slate-400 hover:text-green-600 transition-colors`}>
                                            {dataSharing ? <ToggleRight size={32} className="text-green-600" /> : <ToggleLeft size={32} />}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeSection === 'notifications' && (
                            <div className="space-y-6">
                                <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-2">Notification Settings</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
                                        <div className="flex items-center gap-3">
                                            <Mail size={20} className="text-slate-500" />
                                            <div>
                                                <p className="font-bold text-slate-700 text-sm">Email Alerts</p>
                                                <p className="text-xs text-slate-500">Receive reports and critical alerts via email</p>
                                            </div>
                                        </div>
                                        <button onClick={() => setEmailNotifications(!emailNotifications)} className={`text-slate-400 hover:text-green-600 transition-colors`}>
                                            {emailNotifications ? <ToggleRight size={32} className="text-green-600" /> : <ToggleLeft size={32} />}
                                        </button>
                                    </div>
                                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200 opacity-60">
                                        <div className="flex items-center gap-3">
                                            <Smartphone size={20} className="text-slate-500" />
                                            <div>
                                                <p className="font-bold text-slate-700 text-sm">Push Notifications</p>
                                                <p className="text-xs text-slate-500">Mobile app alerts (App not connected)</p>
                                            </div>
                                        </div>
                                        <ToggleLeft size={32} className="text-slate-300 cursor-not-allowed" />
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="mt-8 pt-4 border-t border-slate-100 flex justify-end gap-3">
                            <button className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg flex items-center gap-2">
                                <RotateCcw size={16} /> Reset
                            </button>
                            <button 
                                onClick={handleSave}
                                className="px-6 py-2 text-sm font-bold text-white bg-slate-800 hover:bg-slate-700 rounded-lg flex items-center gap-2 shadow-sm"
                            >
                                <Save size={16} /> Save Changes
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
};
