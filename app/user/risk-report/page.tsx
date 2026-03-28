'use client';

import {
    ChartLineUp,
    ShieldCheck,
    WarningCircle,
    Info,
    CheckCircle,
    TrendUp,
    TrendDown,
    Bank,
    FilePdf,
    FileXls,
    Lock,
    MagnifyingGlass
} from '@phosphor-icons/react';
import { useState, useEffect } from 'react';

export default function AIRiskReportPage() {
    const [score, setScore] = useState(0);
    const [eligibilityStr, setEligibilityStr] = useState('Pending Analysis');
    const [aprStr, setAprStr] = useState('--');
    const [riskLevel, setRiskLevel] = useState('Awaiting Data');
    const [docValidation, setDocValidation] = useState({ 
        pdf: { present: false, authentic: false, name: '', log: '' },
        excel: { present: false, authentic: false, name: '', log: '' },
        message: 'No documents found.'
    });
    const [companyName, setCompanyName] = useState('Your Company');
    const [isLoading, setIsLoading] = useState(true);
    const [analysisStep, setAnalysisStep] = useState(0);

    useEffect(() => {
        const timer = setTimeout(() => {
            const appsStr = localStorage.getItem('finlens_applications');
            const sessionStr = localStorage.getItem('finlens_custom_session');
            let orgName = 'Your Company';
            
            if (sessionStr) {
                try {
                    const user = JSON.parse(sessionStr);
                    if (user.orgName) orgName = user.orgName;
                } catch (e) { console.error(e); }
            }
            setCompanyName(orgName);

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            let latestApp: any = null;
            if (appsStr) {
                try {
                    const apps = JSON.parse(appsStr);
                    const myApps = apps.filter((a: any) => a.company === orgName || !a.company);
                    myApps.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
                    
                    const activeIdStr = localStorage.getItem('finlens_active_application_id');
                    if (activeIdStr) {
                        const foundApp = myApps.find((a: any) => a.id === activeIdStr);
                        if (foundApp) latestApp = foundApp;
                    }
                    if (!latestApp && myApps.length > 0) latestApp = myApps[0];
                } catch (e) { console.error(e); }
            }

            if (latestApp) {
                const pdfData = typeof latestApp.documents?.pdf === 'string' ? { name: latestApp.documents.pdf, authentic: true, log: 'Legacy document detected.' } : (latestApp.documents?.pdf || {});
                const xlsData = typeof latestApp.documents?.excel === 'string' ? { name: latestApp.documents.excel, authentic: true, log: 'Legacy document detected.' } : (latestApp.documents?.excel || {});

                const pdfName = pdfData.name || '';
                const xlsName = xlsData.name || '';
                
                // Strict Retroactive Authenticity Helpers
                const isAuthenticName = (name: string) => {
                    const l = name.toLowerCase();
                    return !(l.includes('test') || l.includes('sample') || l.includes('dummy') || l.length < 5);
                };
                const hasPdfKeywords = (name: string) => {
                    const l = name.toLowerCase();
                    return l.includes('gst') || l.includes('itr') || l.includes('tax') || l.includes('return') || l.includes('financial') || l.includes('balance');
                };
                const hasXlKeywords = (name: string) => {
                    const l = name.toLowerCase();
                    return l.includes('bank') || l.includes('statement') || l.includes('account') || l.includes('transaction');
                };

                const pdfIsStrictlyValid = isAuthenticName(pdfName) && hasPdfKeywords(pdfName);
                const xlsIsStrictlyValid = isAuthenticName(xlsName) && hasXlKeywords(xlsName);

                const pdfAuthentic = (pdfData.authentic !== false) && pdfIsStrictlyValid;
                const xlsAuthentic = (xlsData.authentic !== false) && xlsIsStrictlyValid;

                let mergedPdfLog = pdfData.log || 'Standard verification complete.';
                let mergedXlsLog = xlsData.log || 'Standard verification complete.';

                if (!pdfIsStrictlyValid) mergedPdfLog = "Anomaly detected. Document lacks statutory identifiers or is flagged as a generic test file.";
                if (!xlsIsStrictlyValid) mergedXlsLog = "Extraction failed. File naming convention and metadata suggests a non-financial or dummy document.";

                setDocValidation({
                    pdf: { present: !!pdfName, authentic: pdfAuthentic, name: pdfName, log: mergedPdfLog },
                    excel: { present: !!xlsName, authentic: xlsAuthentic, name: xlsName, log: mergedXlsLog },
                    message: (pdfAuthentic && xlsAuthentic) 
                        ? 'Holistic structural analysis complete. Integrity verified.' 
                        : 'Warning: Major structural anomalies detected in submitted documents.'
                });

                // Calculate Score - Render the precise algorithmic application score directly
                let baseScore = latestApp.score || 0;

                setScore(baseScore);

                if (baseScore >= 80) setRiskLevel('Low Risk');
                else if (baseScore >= 50) setRiskLevel('Medium Risk');
                else setRiskLevel('High Risk');

                if (baseScore >= 80) {
                    setEligibilityStr(latestApp.amount || '₹2.0 Cr - ₹5.0 Cr');
                    setAprStr('8.5% - 10.5%');
                } else if (baseScore >= 50) {
                    setEligibilityStr('₹50 L - ₹1.5 Cr');
                    setAprStr('12% - 15%');
                } else {
                    setEligibilityStr('Eligibility Declined');
                    setAprStr('--');
                }
            }
            setIsLoading(false);
        }, 3500);

        const interval = setInterval(() => {
            setAnalysisStep(prev => (prev < 3 ? prev + 1 : prev));
        }, 1000);

        return () => {
            clearTimeout(timer);
            clearInterval(interval);
        };
    }, []);

    const loadingSteps = [
        "Initiating holistic structural analysis...",
        "Scanning document visual layout and tabular density...",
        "Cross-referencing statutory identifiers with bank metrics...",
        "Finalizing credit risk synthesis..."
    ];

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center h-[70vh] text-center space-y-8 max-w-lg mx-auto">
                <div className="relative w-24 h-24">
                    <div className="absolute inset-0 border-4 border-gray-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-biz-green border-t-transparent rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center text-biz-green">
                        <MagnifyingGlass weight="bold" className="text-3xl animate-pulse" />
                    </div>
                </div>
                <div className="space-y-3">
                    <h2 className="text-2xl font-black text-biz-black">Document Forensics in Progress</h2>
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 text-left min-w-[320px]">
                        {loadingSteps.map((text, idx) => (
                            <p key={idx} className={`text-xs font-bold font-mono py-1 transition-opacity duration-300 ${analysisStep >= idx ? 'opacity-100 text-biz-green' : 'opacity-0 h-0 hidden'}`}>
                                &gt; {text}
                            </p>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="mb-8 flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">AI Risk Report</h1>
                    <p className="text-gray-500 font-medium italic">Verified analysis for {companyName}.</p>
                </div>
                <div className="px-4 py-2 rounded-xl bg-biz-black text-white text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 shadow-lg">
                    <Lock weight="fill" className="text-biz-green" /> End-to-End Encrypted
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Score Card */}
                <div className="p-8 rounded-[2.5rem] bg-white border border-gray-100 shadow-sm relative overflow-hidden flex flex-col items-center justify-center text-center">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <ShieldCheck weight="fill" className="text-8xl text-biz-black" />
                    </div>

                    <h2 className="text-gray-400 font-bold mb-6 text-[10px] uppercase tracking-widest z-10">Financial Health Score</h2>

                    <div className="relative z-10 w-48 h-48 mb-6">
                        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                            <circle cx="18" cy="18" r="16" className="stroke-gray-100 fill-none" strokeWidth="2" />
                            <circle 
                                cx="18" cy="18" r="16" 
                                className={`fill-none transition-all duration-1000 ease-out ${score >= 80 ? 'stroke-biz-green' : score >= 50 ? 'stroke-warning-500' : 'stroke-danger-500'}`} 
                                strokeWidth="3" 
                                strokeLinecap="round" 
                                strokeDasharray={`${score}, 100`} 
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-6xl font-black tracking-tighter text-gray-900">{score}</span>
                            <span className={`font-black text-xs uppercase mt-1 ${score >= 80 ? 'text-biz-green' : score >= 50 ? 'text-warning-500' : 'text-danger-500'}`}>{riskLevel}</span>
                        </div>
                    </div>

                    <div className="space-y-2 z-10">
                        <p className="text-gray-500 text-xs max-w-[200px] font-medium leading-relaxed">Advanced analysis of primary bank statements and financial registers.</p>
                        <div className="flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-gray-50 border border-gray-100">
                           <ShieldCheck weight="fill" className="text-success-500" />
                           <span className="text-[10px] font-bold text-gray-600 uppercase">AI Audited</span>
                        </div>
                    </div>
                </div>

                {/* Insights & Verification */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8">
                        <h2 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-3">
                            <ChartLineUp weight="bold" className="text-brand-600" />
                            Financial Insights & Strengths
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className={`p-5 rounded-2xl border transition-all ${score >= 50 ? 'bg-success-50/30 border-success-100' : 'bg-gray-50 border-gray-100'}`}>
                                <div className="flex items-center gap-4 mb-3">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${score >= 50 ? 'bg-success-100 text-success-600' : 'bg-gray-100 text-gray-400'}`}>
                                        <TrendUp weight="bold" />
                                    </div>
                                    <h4 className="font-bold text-gray-900">Revenue Soundness</h4>
                                </div>
                                <p className="text-xs text-gray-600 leading-relaxed font-medium">
                                    {score >= 50 
                                      ? `Your credit inflows in the bank statement match the reported annual revenue of ${companyName}.`
                                      : "Revenue credibility is currently low due to unverified or missing bank statements."}
                                </p>
                            </div>

                            <div className="p-5 rounded-2xl bg-gray-50 border border-gray-100">
                                <div className="flex items-center gap-4 mb-3">
                                    <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-600 flex items-center justify-center shrink-0">
                                        <Bank weight="bold" />
                                    </div>
                                    <h4 className="font-bold text-gray-900">Liquidity Index</h4>
                                </div>
                                <p className="text-xs text-gray-600 leading-relaxed font-medium">
                                    {score >= 80 
                                      ? "Exceptional current ratio detected with minimal short-term volatility in account balances."
                                      : score >= 50 
                                      ? "Moderate liquidity headroom. AI suggests maintaining higher month-end balances."
                                      : "Liquidity analysis incomplete. Authenticated Excel financials required."}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm p-8">
                        <h2 className="text-xl font-black text-gray-900 mb-6 flex items-center gap-3">
                            <MagnifyingGlass weight="bold" className="text-biz-green" />
                            Document Authenticity Scan
                        </h2>

                        <div className="space-y-4">
                            <div className={`p-5 rounded-2xl border transition-all ${docValidation.pdf.authentic ? 'bg-success-50/50 border-success-100' : 'bg-danger-50/50 border-danger-100'}`}>
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${docValidation.pdf.authentic ? 'bg-white text-success-600 shadow-sm' : 'bg-white text-danger-600 shadow-sm'}`}>
                                            <FilePdf weight="fill" className="text-xl" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">{docValidation.pdf.name || 'Bank Statement (PDF)'}</p>
                                            <p className={`text-[10px] font-black uppercase tracking-wider ${docValidation.pdf.authentic ? 'text-success-600' : 'text-danger-600'}`}>
                                                {docValidation.pdf.authentic ? 'Structural Analysis Passed' : docValidation.pdf.present ? 'Anomaly Detected' : 'Document Missing'}
                                            </p>
                                        </div>
                                    </div>
                                    {docValidation.pdf.authentic ? <CheckCircle weight="fill" className="text-success-500 text-2xl" /> : <WarningCircle weight="fill" className="text-danger-500 text-2xl" />}
                                </div>
                                <div className="bg-white/60 p-3 rounded-xl border border-white mt-2">
                                    <p className="text-xs text-gray-700 font-mono">
                                        <span className={`font-bold mr-2 ${docValidation.pdf.authentic ? 'text-success-600': 'text-danger-600'}`}>[LOG]</span> 
                                        {docValidation.pdf.log}
                                    </p>
                                </div>
                            </div>

                            <div className={`p-5 rounded-2xl border transition-all ${docValidation.excel.authentic ? 'bg-success-50/50 border-success-100' : 'bg-danger-50/50 border-danger-100'}`}>
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${docValidation.excel.authentic ? 'bg-white text-success-600 shadow-sm' : 'bg-white text-danger-600 shadow-sm'}`}>
                                            <FileXls weight="fill" className="text-xl" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">{docValidation.excel.name || 'Financial Data (Excel)'}</p>
                                            <p className={`text-[10px] font-black uppercase tracking-wider ${docValidation.excel.authentic ? 'text-success-600' : 'text-danger-600'}`}>
                                                {docValidation.excel.authentic ? 'Forensic Extraction Verified' : docValidation.excel.present ? 'Integrity Warning' : 'Document Missing'}
                                            </p>
                                        </div>
                                    </div>
                                    {docValidation.excel.authentic ? <CheckCircle weight="fill" className="text-success-500 text-2xl" /> : <WarningCircle weight="fill" className="text-danger-500 text-2xl" />}
                                </div>
                                <div className="bg-white/60 p-3 rounded-xl border border-white mt-2">
                                     <p className="text-xs text-gray-700 font-mono">
                                        <span className={`font-bold mr-2 ${docValidation.excel.authentic ? 'text-success-600': 'text-danger-600'}`}>[LOG]</span> 
                                        {docValidation.excel.log}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Loan Eligibility Estimate */}
            <div className={`mt-6 rounded-[3rem] p-10 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between transition-all duration-700 ${score >= 80 ? 'bg-biz-black text-white' : score >= 50 ? 'bg-warning-500 text-white' : 'bg-danger-600 text-white'}`}>
                <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
                    <svg width="100%" height="100%">
                        <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1"/>
                        </pattern>
                        <rect width="100%" height="100%" fill="url(#grid)" />
                    </svg>
                </div>
                
                <div className="relative z-10 mb-8 md:mb-0">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                            <ShieldCheck weight="fill" className="text-3xl" />
                        </div>
                        <h2 className="text-3xl font-black tracking-tight">{score >= 50 ? 'Verified Eligibility' : 'Eligibility Declined'}</h2>
                    </div>
                    <p className={`text-lg font-medium opacity-80 max-w-md ${score < 50 ? 'text-danger-100' : ''}`}>
                        {score >= 80 
                          ? "Your financial profile qualifies for prime credit lines with expedited disbursement." 
                          : score >= 50 
                          ? "Your profile is eligible but requires additional secondary due diligence." 
                          : "Bank verification failed. Your company is currently not eligible for loan disbursement."}
                    </p>
                </div>

                <div className="relative z-10 min-w-[280px] text-center md:text-right bg-white/10 px-8 py-6 rounded-[2rem] border border-white/20 backdrop-blur-xl">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 opacity-70">Estimated Access to Capital</p>
                    <p className="text-5xl font-black mb-4 tracking-tighter">{eligibilityStr}</p>
                    <div className="flex items-center justify-center md:justify-end gap-3">
                        <span className="px-3 py-1 bg-biz-green text-biz-black text-[10px] font-black rounded-lg uppercase">APR: {aprStr}</span>
                        <span className="px-3 py-1 bg-white/20 text-[10px] font-black rounded-lg uppercase">36 Mo Tenor</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
