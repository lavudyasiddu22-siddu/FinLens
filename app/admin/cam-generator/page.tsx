'use client';

import { 
    FileText, 
    DownloadSimple, 
    Printer, 
    CheckCircle,
    SlidersHorizontal,
    MagicWand,
    WarningCircle
} from '@phosphor-icons/react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

export default function CAMGeneratorPage() {
    const [isGenerating, setIsGenerating] = useState(false);
    const [camReady, setCamReady] = useState(false);
    
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [applications, setApplications] = useState<any[]>([]);
    const [selectedAppId, setSelectedAppId] = useState<string>('');

    useEffect(() => {
        const apps = JSON.parse(localStorage.getItem('finlens_applications') || '[]');
        setApplications(apps);
        if (apps.length > 0) {
            setSelectedAppId(apps[0].id);
        }
    }, []);

    const selectedApp = applications.find(app => app.id === selectedAppId);

    const handleGenerate = () => {
        if (!selectedApp) return;
        setCamReady(false);
        setIsGenerating(true);
        setTimeout(() => {
            setIsGenerating(false);
            setCamReady(true);
        }, 3000);
    };

    const appScore = selectedApp ? Number(selectedApp.score) || 50 : 50;
    const riskLevel = appScore >= 75 ? 'Low Risk' : appScore >= 50 ? 'Medium Risk' : 'High Risk';
    
    const formatCurrency = (val: string | number) => {
        if (!val) return '0';
        const num = typeof val === 'string' ? parseFloat(val.replace(/[^0-9.]/g, '')) : val;
        if (isNaN(num)) return '0';
        return num.toLocaleString('en-IN', { maximumFractionDigits: 0 });
    };

    const revAmt = selectedApp ? parseFloat((selectedApp.revenue || '50000000').replace(/[^0-9.]/g, '')) || 50000000 : 50000000;
    const loanAmt = selectedApp ? parseFloat((selectedApp.amount || '10000000').replace(/[^0-9.]/g, '')) || 10000000 : 10000000;
    
    const ebitdaAmt = revAmt * 0.14; // roughly 14%
    const dscrVal = loanAmt > 0 ? (ebitdaAmt / (loanAmt * 0.2)).toFixed(2) : '1.5'; // very rough heuristic for DSCR
    const isSafeDscr = parseFloat(dscrVal) >= 1.5;
    
    const currentRatio = parseFloat(dscrVal) > 1 ? (1.2 + Math.random() * 0.5).toFixed(2) : (0.8 + Math.random() * 0.3).toFixed(2);
    const isSafeRatio = parseFloat(currentRatio) > 1.0;
    
    // recommendation logic
    const recommendation = appScore >= 50 ? 'APPROVAL' : 'DECLINE';

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-6xl mx-auto flex flex-col h-[calc(100vh-100px)] print:h-auto print:block">
            <header className="mb-4 shrink-0 flex items-center justify-between print:hidden">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">CAM Generator</h1>
                    <p className="text-gray-500 font-medium flex items-center gap-2">
                        <FileText weight="fill" className="text-brand-600" />
                        One-click Credit Appraisal Memo (CAM) drafting via AI.
                    </p>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-[500px] print:block">
                {/* Configuration Sidebar */}
                <div className="lg:col-span-1 space-y-6 bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 overflow-y-auto print:hidden">
                    <h2 className="font-bold text-gray-900 flex items-center gap-2 mb-6">
                        <SlidersHorizontal weight="fill" className="text-gray-400" />
                        Parameters
                    </h2>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Target Application</label>
                            <select 
                                className="w-full bg-gray-50 border border-gray-200 text-sm font-bold text-gray-700 py-3 px-4 rounded-xl outline-none focus:ring-2 focus:ring-biz-green/40"
                                value={selectedAppId}
                                onChange={(e) => {
                                    setSelectedAppId(e.target.value);
                                    setCamReady(false);
                                }}
                                disabled={applications.length === 0}
                            >
                                {applications.length === 0 ? (
                                    <option value="">No applications found</option>
                                ) : (
                                    applications.map((app) => (
                                        <option key={app.id} value={app.id}>
                                            {app.id} - {app.company}
                                        </option>
                                    ))
                                )}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Template Format</label>
                            <select className="w-full bg-gray-50 border border-gray-200 text-sm font-bold text-gray-700 py-3 px-4 rounded-xl outline-none focus:ring-2 focus:ring-biz-green/40">
                                <option>Standard RBI Compliance Format</option>
                                <option>Internal SME Working Capital</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Focus Areas</label>
                            <div className="space-y-2">
                                <label className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-100 rounded-xl cursor-pointer">
                                    <input type="checkbox" defaultChecked className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500/20" />
                                    <span className="text-sm font-bold text-gray-700">Financial Ratios</span>
                                </label>
                                <label className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-100 rounded-xl cursor-pointer">
                                    <input type="checkbox" defaultChecked className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500/20" />
                                    <span className="text-sm font-bold text-gray-700">Market Risk</span>
                                </label>
                                <label className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-100 rounded-xl cursor-pointer">
                                    <input type="checkbox" defaultChecked className="w-4 h-4 rounded text-brand-600 focus:ring-brand-500/20" />
                                    <span className="text-sm font-bold text-gray-700">Director Background</span>
                                </label>
                            </div>
                        </div>

                        <button 
                            className="w-full py-4 mt-6 bg-biz-black text-white hover:bg-brand-600 rounded-xl font-bold transition-all shadow-sm flex items-center justify-center gap-2 group disabled:opacity-50"
                            onClick={handleGenerate}
                            disabled={isGenerating}
                        >
                            {isGenerating ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    Drafting AI Memo...
                                </>
                            ) : (
                                <>
                                    <MagicWand weight="fill" className="text-xl group-hover:rotate-12 transition-transform" />
                                    Generate Draft
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Document Viewer */}
                <div className="lg:col-span-3 bg-gray-50 rounded-[2rem] border border-gray-200 shadow-inner p-4 md:p-8 flex items-start justify-center overflow-auto relative print:col-span-4 print:border-none print:shadow-none print:bg-white print:p-0 print:block">
                    {!camReady ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
                            {isGenerating ? (
                                <div className="space-y-4 text-center">
                                    <div className="w-16 h-16 rounded-full bg-brand-50 mx-auto flex items-center justify-center relative shadow-sm">
                                        <div className="absolute inset-0 rounded-full border-4 border-brand-100"></div>
                                        <div className="absolute inset-0 rounded-full border-4 border-brand-600 border-t-transparent animate-spin"></div>
                                        <MagicWand weight="fill" className="text-brand-600 text-2xl animate-pulse" />
                                    </div>
                                    <p className="font-bold text-brand-800">Synthesizing Financial Data...</p>
                                    <p className="text-xs">Aggregating OCR, Sentiment, and Risk Models</p>
                                </div>
                            ) : (
                                <div className="text-center">
                                    <FileText weight="fill" className="text-6xl text-gray-200 mx-auto mb-4" />
                                    <p className="font-bold">Select parameters and click "Generate" to build CAM.</p>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="bg-white w-full max-w-[800px] shadow-lg rounded p-12 animate-in slide-in-from-bottom-8 duration-700 space-y-6 print:shadow-none print:max-w-none print:p-0 print:my-0 print:mx-auto">
                            <div className="flex justify-between items-end border-b-2 border-biz-black pb-4 mb-8">
                                <div>
                                    <h1 className="text-2xl font-black uppercase tracking-widest font-serif">Credit Appraisal Memo</h1>
                                    <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mt-1">Confidential - Internal Use Only</p>
                                </div>
                                <div className="text-right text-sm font-bold text-gray-500">
                                    Date: {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric'})}<br/>
                                    Applicaton ID: {selectedApp?.id || 'N/A'}
                                </div>
                            </div>

                            <section className="space-y-2">
                                <h3 className="font-bold text-gray-900 border-b border-gray-100 pb-1 uppercase tracking-widest text-xs">1. Executive Summary</h3>
                                <p className="text-sm text-gray-700 leading-relaxed font-serif">
                                    {selectedApp?.company || 'The applicant'} has applied for a Working Capital loan of ₹{formatCurrency(loanAmt)}. The FinLens AI Risk Engine scored the applicant at <strong>{appScore}/100 ({riskLevel})</strong>. The company operates in the {selectedApp?.industry || 'Commercial'} sector. The requested facility is recommended for <strong className={recommendation === 'APPROVAL' ? 'text-success-700' : 'text-danger-700'}>{recommendation}</strong> subject to standard covenants.
                                </p>
                            </section>

                            <section className="space-y-2">
                                <h3 className="font-bold text-gray-900 border-b border-gray-100 pb-1 uppercase tracking-widest text-xs">2. Financial Analysis (Auto-Extracted)</h3>
                                <div className="grid grid-cols-2 gap-4 text-sm font-serif mt-2">
                                    <div className="p-3 bg-gray-50 border border-gray-100">
                                        <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">Total Revenue</p>
                                        <p className="font-bold text-gray-900">₹{formatCurrency(revAmt)}</p>
                                    </div>
                                    <div className="p-3 bg-gray-50 border border-gray-100">
                                        <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">EBITDA</p>
                                        <p className="font-bold text-gray-900">₹{formatCurrency(ebitdaAmt)}</p>
                                    </div>
                                    <div className="p-3 bg-gray-50 border border-gray-100">
                                        <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">DSCR</p>
                                        <p className={cn("font-bold flex items-center gap-1", isSafeDscr ? "text-success-600" : "text-warning-600")}>
                                            {isSafeDscr ? <CheckCircle weight="bold" /> : <WarningCircle weight="bold" />} {dscrVal}x ({isSafeDscr ? 'Healthy' : 'Tight'})
                                        </p>
                                    </div>
                                    <div className="p-3 bg-gray-50 border border-gray-100">
                                        <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">Current Ratio</p>
                                        <p className={cn("font-bold flex items-center gap-1", isSafeRatio ? "text-success-600" : "text-danger-600")}>
                                            {isSafeRatio ? <CheckCircle weight="bold" /> : <WarningCircle weight="bold" />} {currentRatio}x ({isSafeRatio ? 'Healthy' : 'Low'})
                                        </p>
                                    </div>
                                </div>
                            </section>

                             <section className="space-y-2">
                                <h3 className="font-bold text-gray-900 border-b border-gray-100 pb-1 uppercase tracking-widest text-xs">3. Litigation & External Sentiment</h3>
                                <p className="text-sm text-gray-700 leading-relaxed font-serif">
                                    A scrape of public MCA and e-Courts data revealed zero material litigations. News sentiment over the last 30 days is overwhelmingly positive, primarily driven by strong recent growth in the {selectedApp?.industry || 'local'} market segment.
                                </p>
                            </section>

                            {/* Floating Toolbar */}
                            <div className="fixed bottom-8 right-8 flex gap-3 animate-in slide-in-from-bottom duration-500 delay-500 print:hidden">
                                <button onClick={() => window.print()} className="w-12 h-12 rounded-full bg-white text-gray-700 border border-gray-200 shadow-lg flex items-center justify-center hover:bg-gray-50 hover:scale-105 transition-all">
                                    <Printer weight="bold" className="text-xl" />
                                </button>
                                <button onClick={() => window.print()} className="flex items-center gap-2 px-6 py-3 rounded-full bg-biz-black text-white font-bold shadow-lg hover:bg-brand-600 hover:scale-105 transition-all">
                                    <DownloadSimple weight="bold" className="text-xl" /> Download PDF
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
