'use client';

import { useState, useEffect } from 'react';
import { Gear, ShieldCheck, Database, BellRinging, CheckCircle, WarningDiamond } from '@phosphor-icons/react';

export default function SystemSettingsPage() {
    const [settings, setSettings] = useState({
        strictAI: true,
        allowBankReg: true,
        allowCompanyReg: true,
        globalEmailAlerts: false
    });
    
    const [isSaving, setIsSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        const stored = localStorage.getItem('finlens_platform_settings');
        if (stored) {
            try { setSettings(JSON.parse(stored)); } catch(e){}
        }
    }, []);

    const toggle = (key: keyof typeof settings) => {
        setSettings(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleSave = () => {
        setIsSaving(true);
        setTimeout(() => {
            localStorage.setItem('finlens_platform_settings', JSON.stringify(settings));
            setIsSaving(false);
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        }, 1000);
    };

    const handleFactoryReset = () => {
        if (!window.confirm("CRITICAL WARNING: This will instantly purge all stored Banks, Custom Users, and Application Data from this exact browser instance. Are you completely sure?")) return;
        localStorage.removeItem('finlens_applications');
        localStorage.removeItem('finlens_custom_users');
        localStorage.removeItem('finlens_platform_settings');
        window.location.reload();
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-7xl mx-auto">
            <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Platform Configuration</h1>
                    <p className="text-gray-500 font-medium">Master command controls governing the FinLens infrastructure.</p>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={handleSave}
                        disabled={isSaving}
                        className={`px-8 py-3 rounded-full font-bold shadow-sm flex items-center gap-2 transition-all
                            ${saved ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 
                            'bg-biz-black hover:bg-gray-800 text-white disabled:bg-gray-400'}`}
                    >
                        {isSaving ? (
                            'Committing to Matrix...'
                        ) : saved ? (
                            <><CheckCircle weight="bold" className="text-xl" /> Settings Enforced</>
                        ) : (
                            'Save Configuration'
                        )}
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    {/* Security & Access Box */}
                    <div className="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-6 opacity-5">
                            <ShieldCheck weight="fill" className="text-9xl text-biz-black" />
                        </div>
                        <h2 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-3 relative z-10">
                            <ShieldCheck className="text-blue-500 text-2xl" weight="duotone" /> 
                            Security & Routing
                        </h2>
                        
                        <div className="space-y-6 relative z-10">
                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                                <div>
                                    <div className="font-bold text-gray-900">Strict AI Anomaly Modeling</div>
                                    <div className="text-xs text-gray-500 font-medium mt-1">Force AI engine to reject applications with any missing structured OCR data fields.</div>
                                </div>
                                <button onClick={() => toggle('strictAI')} className={`w-14 h-8 rounded-full transition-colors flex items-center px-1 shadow-inner ${settings.strictAI ? 'bg-emerald-500' : 'bg-gray-300'}`}>
                                    <div className={`w-6 h-6 rounded-full bg-white shadow-sm transform transition-transform ${settings.strictAI ? 'translate-x-6' : 'translate-x-0'}`}></div>
                                </button>
                            </div>

                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                                <div>
                                    <div className="font-bold text-gray-900">Allow Independent Bank Registration</div>
                                    <div className="text-xs text-gray-500 font-medium mt-1">Permit new banking institutions to self-onboard onto the network unassisted.</div>
                                </div>
                                <button onClick={() => toggle('allowBankReg')} className={`w-14 h-8 rounded-full transition-colors flex items-center px-1 shadow-inner ${settings.allowBankReg ? 'bg-emerald-500' : 'bg-gray-300'}`}>
                                    <div className={`w-6 h-6 rounded-full bg-white shadow-sm transform transition-transform ${settings.allowBankReg ? 'translate-x-6' : 'translate-x-0'}`}></div>
                                </button>
                            </div>

                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                                <div>
                                    <div className="font-bold text-gray-900">Allow Corporate Borrowing Registrations</div>
                                    <div className="text-xs text-gray-500 font-medium mt-1">Open public pipelines for new companies to route loans through the system.</div>
                                </div>
                                <button onClick={() => toggle('allowCompanyReg')} className={`w-14 h-8 rounded-full transition-colors flex items-center px-1 shadow-inner ${settings.allowCompanyReg ? 'bg-emerald-500' : 'bg-gray-300'}`}>
                                    <div className={`w-6 h-6 rounded-full bg-white shadow-sm transform transition-transform ${settings.allowCompanyReg ? 'translate-x-6' : 'translate-x-0'}`}></div>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Infrastructure Box */}
                    <div className="bg-white rounded-[2rem] p-8 border border-gray-100 shadow-sm relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-6 opacity-5">
                            <BellRinging weight="fill" className="text-9xl text-biz-black" />
                        </div>
                        <h2 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-3 relative z-10">
                            <BellRinging className="text-blue-500 text-2xl" weight="duotone" /> 
                            System Communications
                        </h2>
                        
                        <div className="space-y-6 relative z-10">
                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                                <div>
                                    <div className="font-bold text-gray-900">Global Notification Feed</div>
                                    <div className="text-xs text-gray-500 font-medium mt-1">Dispatch SMS/Email events dynamically upon successful application approval globally.</div>
                                </div>
                                <button onClick={() => toggle('globalEmailAlerts')} className={`w-14 h-8 rounded-full transition-colors flex items-center px-1 shadow-inner ${settings.globalEmailAlerts ? 'bg-biz-green' : 'bg-gray-300'}`}>
                                    <div className={`w-6 h-6 rounded-full bg-white shadow-sm transform transition-transform ${settings.globalEmailAlerts ? 'translate-x-6' : 'translate-x-0'}`}></div>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Nuclear Action Box */}
                <div className="lg:col-span-1">
                    <div className="bg-red-50 rounded-[2rem] p-8 border-2 border-red-200 shadow-sm flex flex-col items-center justify-center py-16 text-center">
                        <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center border-4 border-red-100 mb-4 animate-pulse">
                            <WarningDiamond className="text-red-500 text-4xl" weight="fill" />
                        </div>
                        <h3 className="text-xl text-red-900 font-black mb-2">Nuclear Reset</h3>
                        <p className="text-red-700 font-bold text-xs mb-8">Wipe all FinLens data, applications, and corporate users from local storage permanently.</p>
                        
                        <button 
                            onClick={handleFactoryReset}
                            className="bg-red-600 hover:bg-red-700 text-white px-8 py-3.5 rounded-full font-bold shadow-md transition-colors w-full"
                        >
                            Factory Reset System
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
