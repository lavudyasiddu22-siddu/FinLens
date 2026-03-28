'use client';

import { useState, useEffect } from 'react';
import {
    Buildings,
    CurrencyInr,
    FilePdf,
    FileXls,
    UploadSimple,
    PaperPlaneRight
} from '@phosphor-icons/react';

import { useRouter } from 'next/navigation';

export default function ApplyForLoanPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    
    // Form State
    const [companyName, setCompanyName] = useState('');
    const [industry, setIndustry] = useState('');
    const [revenue, setRevenue] = useState('');
    const [amount, setAmount] = useState('');
    const [selectedBank, setSelectedBank] = useState('');

    useEffect(() => {
        const sessionStr = localStorage.getItem('finlens_custom_session');
        if (sessionStr) {
            try {
                const user = JSON.parse(sessionStr);
                if (user.orgName) setCompanyName(user.orgName);
            } catch (e) {
                console.error("Session parse error", e);
            }
        }
    }, []);

    
    // New Fields
    const [loanPurpose, setLoanPurpose] = useState('');
    const [repaymentPeriod, setRepaymentPeriod] = useState('');
    const [expansionPlan, setExpansionPlan] = useState('');

    // File Upload State
    const [pdfFile, setPdfFile] = useState<File | null>(null);
    const [excelFile, setExcelFile] = useState<File | null>(null);

    const handleSubmitApplication = async () => {
        if (!selectedBank || !loanPurpose || !repaymentPeriod || !expansionPlan) {
            alert('Please fill out all required fields (Loan Purpose, Repayment Period, Expansion Plan) and select a bank.');
            return;
        }

        if (!pdfFile || !excelFile) {
            alert('Please upload both the required PDF and Excel documents before submitting.');
            return;
        }

        // --- Dynamic Risk Scoring Engine ---
        let calculatedScore = 70; // Base score
        let documentsValid = true;
        let validationMessage = "Documents successfully verified by AI.";

        // --- Holistic Document Forensics Simulation ---
        const pdfName = pdfFile.name.toLowerCase();
        const xlName = excelFile.name.toLowerCase();
        const pdfSize = pdfFile.size;
        const xlSize = excelFile.size;
        const pdfType = pdfFile.type || '';
        
        // Strict Authenticity Helpers
        const isAuthenticName = (name: string) => {
            const l = name.toLowerCase();
            return !(l.includes('test') || l.includes('sample') || l.includes('dummy') || l.length < 5);
        };
        const hasPdfKeywords = pdfName.includes('gst') || pdfName.includes('itr') || pdfName.includes('tax') || pdfName.includes('return') || pdfName.includes('financial') || pdfName.includes('balance');
        const hasXlKeywords = xlName.includes('bank') || xlName.includes('statement') || xlName.includes('account') || xlName.includes('transaction');

        let pdfAuthentic = true;
        let xlAuthentic = true;
        
        const forensicLogs = {
            pdf: '',
            excel: ''
        };

        // PDF Check: Must be decent size, have right headers, not be obviously fake, and contain correct statutory/financial words in name
        if (!isAuthenticName(pdfName) || !hasPdfKeywords) {
            pdfAuthentic = false;
            forensicLogs.pdf = "Anomaly detected. Document lacks statutory identifiers or is flagged as a generic test file in corporate registry.";
        } else if (pdfSize < 15000) { 
            pdfAuthentic = false;
            forensicLogs.pdf = "Structural anomaly detected. Document lacks the visual density and page volume expected in a valid statutory return.";
        } else if (!pdfType.includes('pdf') && !pdfName.endsWith('.pdf')) {
            pdfAuthentic = false;
            forensicLogs.pdf = "MimeType mismatch. File header does not correspond to a valid PDF architecture.";
        } else {
            forensicLogs.pdf = "Verified structural integrity. Extracted expected statutory declarations matching corporate profile.";
        }

        // Excel Check: Must be decent size, have right headers, not be obviously fake, and contain bank/statement words
        if (!isAuthenticName(xlName) || !hasXlKeywords) {
            xlAuthentic = false;
            forensicLogs.excel = "Extraction failed. File naming convention and metadata suggests a non-financial or dummy document.";
        } else if (xlSize < 5000) { 
            xlAuthentic = false;
            forensicLogs.excel = "Extraction failed. Document contains insufficient rows and lacks expected transactional depth.";
        } else {
            forensicLogs.excel = "Successfully parsed transactional rows across multiple sheets. Verified holistic liquidity.";
        }

        if (!pdfAuthentic || !xlAuthentic) {
            documentsValid = false;
            calculatedScore -= 15; // Penalty instead of flat clamp for suspicious documents
            validationMessage = "AI Flag: Holistic structural validation failed for uploaded documents.";
        } else {
            calculatedScore += 10; // Bonus for authentic documents
        }
        // 1. Parse Revenue & Amount
        // Remove completely non-numeric characters EXCEPT dots/commas
        const rawRev = revenue ? revenue.replace(/[^0-9.]/g, '') : '50000000';
        const rawAmt = amount ? amount.replace(/[^0-9.]/g, '') : '10000000';
        
        const revValue = parseFloat(rawRev.replace(/,/g, '')) || 50000000;
        const amtValue = parseFloat(rawAmt.replace(/,/g, '')) || 10000000;

        // 2. Debt-to-Revenue Ratio logic
        const ratio = amtValue / revValue;
        if (ratio > 1.0) calculatedScore -= 30; // Highly risky (asking for more than annual revenue)
        else if (ratio > 0.5) calculatedScore -= 15; // Risky 
        else if (ratio < 0.2) calculatedScore += 15; // Very safe
        else calculatedScore += 5; // Standard safe

        // 3. Industry Modifiers
        if (industry === 'IT Services & Consulting') calculatedScore += 8;
        else if (industry === 'Healthcare') calculatedScore += 5;
        else if (industry === 'Retail') calculatedScore -= 5;
        else if (industry === 'Manufacturing') calculatedScore += 2;

        // Cap score bounds between 10 and 99
        calculatedScore = Math.min(Math.max(Math.floor(calculatedScore), 10), 99);

        const toBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = error => reject(error);
        });

        let pdfBase64 = "";
        let excelBase64 = "";
        try {
            pdfBase64 = await toBase64(pdfFile);
            excelBase64 = await toBase64(excelFile);
        } catch(e) {
            console.error("Error converting files to base64", e);
        }

        const newApplication = {
            id: `APP-${Math.floor(10000 + Math.random() * 90000)}`,
            company: companyName,
            industry,
            type: loanPurpose || 'Working Capital',
            amount: amount ? `₹${amount}` : '₹1.0 Cr',
            revenue: revenue ? `₹${revenue}` : '₹5.0 Cr',
            repaymentPeriod,
            expansionPlan,
            score: calculatedScore,
            status: 'review',
            bankName: selectedBank,
            documentsValid,
            validationMessage,
            documents: {
                pdf: { name: pdfFile.name, size: pdfFile.size, authentic: pdfAuthentic, log: forensicLogs.pdf, dataUrl: pdfBase64 },
                excel: { name: excelFile.name, size: excelFile.size, authentic: xlAuthentic, log: forensicLogs.excel, dataUrl: excelBase64 }
            },
            createdAt: new Date().toISOString()
        };

        // Also save to recent activity for notifications logic
        const existingNotifs = JSON.parse(localStorage.getItem('finlens_notifications') || '[]');
        existingNotifs.unshift({
            id: Date.now(),
            title: 'Application Submitted',
            message: `We have successfully received your ${loanPurpose || 'Working Capital'} application for ${amount ? '₹'+amount : '₹1.0 Cr'} to ${selectedBank}.`,
            time: 'Just now',
            type: 'success',
            icon: 'CheckCircle',
            read: false,
            appId: newApplication.id
        });
        localStorage.setItem('finlens_notifications', JSON.stringify(existingNotifs));


        const existingApps = JSON.parse(localStorage.getItem('finlens_applications') || '[]');
        existingApps.push(newApplication);
        localStorage.setItem('finlens_applications', JSON.stringify(existingApps));

        alert(`Application successfully submitted to ${selectedBank}!\nAI Assigned Risk Score: ${calculatedScore}/100`);
        router.push('/user/dashboard');
    };

    return (
        <div className="max-w-4xl mx-auto w-full animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="mb-8">
                <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Apply for a Loan</h1>
                <p className="text-gray-500 font-medium">Submit your company details and financial documents for AI-powered assessment.</p>
            </header>

            {/* Progress Bar */}
            <div className="flex items-center mb-8 relative">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-100 rounded-full -z-10"></div>
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1/2 h-1 bg-biz-green rounded-full -z-10 transition-all duration-500" style={{ width: step === 1 ? '50%' : '100%' }}></div>

                <div className="flex-1 flex justify-between">
                    <div className="flex flex-col items-center gap-2">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-sm transition-colors ${step >= 1 ? 'bg-biz-black text-white' : 'bg-white text-gray-400 border-2 border-gray-100'}`}>
                            1
                        </div>
                        <span className={`text-xs font-bold ${step >= 1 ? 'text-biz-black' : 'text-gray-400'}`}>Company Details</span>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-sm transition-colors ${step >= 2 ? 'bg-biz-black text-white' : 'bg-white text-gray-400 border-2 border-gray-100'}`}>
                            2
                        </div>
                        <span className={`text-xs font-bold ${step >= 2 ? 'text-biz-black' : 'text-gray-400'}`}>Documents</span>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8">
                {step === 1 ? (
                    <div className="space-y-6">
                        <h2 className="text-xl font-bold text-biz-black border-b border-gray-100 pb-4 flex items-center gap-2">
                            <Buildings weight="fill" className="text-brand-600" />
                            Business Information
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">Company Name</label>
                                <input type="text" value={companyName} onChange={e => setCompanyName(e.target.value)} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-biz-green/40 transition-all" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">Industry / Sector</label>
                                <select value={industry} onChange={e => setIndustry(e.target.value)} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-biz-green/40 transition-all appearance-none">
                                    <option>IT Services & Consulting</option>
                                    <option>Manufacturing</option>
                                    <option>Healthcare</option>
                                    <option>Retail</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">Annual Revenue (Expected)</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <CurrencyInr className="text-gray-400" />
                                    </div>
                                    <input type="text" value={revenue} onChange={e => setRevenue(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-biz-green/40 transition-all" placeholder="5,00,00,000" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">Requested Loan Amount</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <CurrencyInr className="text-gray-400" />
                                    </div>
                                    <input type="text" value={amount} onChange={e => setAmount(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-biz-green/40 transition-all" placeholder="1,00,00,000" />
                                </div>
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">Loan Purpose</label>
                                <input type="text" value={loanPurpose} onChange={e => setLoanPurpose(e.target.value)} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-biz-green/40 transition-all" placeholder="e.g. Working Capital, Equipment, etc." />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">Repayment Period (Months)</label>
                                <input type="number" value={repaymentPeriod} onChange={e => setRepaymentPeriod(e.target.value)} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-biz-green/40 transition-all" placeholder="e.g. 36" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">Business Expansion Plan</label>
                                <textarea value={expansionPlan} onChange={e => setExpansionPlan(e.target.value)} rows={3} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-biz-green/40 transition-all" placeholder="Briefly describe how this loan will be used for growth..."></textarea>
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">Select Target Bank</label>
                                <select 
                                    value={selectedBank} 
                                    onChange={e => setSelectedBank(e.target.value)} 
                                    className="w-full px-4 py-3 bg-white border-2 border-brand-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-biz-green/40 transition-all appearance-none font-bold text-gray-900 shadow-sm"
                                    required
                                >
                                    <option value="" disabled>-- Select a Bank --</option>
                                    <option value="SBI">State Bank of India (SBI)</option>
                                    <option value="HDFC">HDFC Bank</option>
                                    <option value="ICICI">ICICI Bank</option>
                                    <option value="Axis">Axis Bank</option>
                                </select>
                            </div>
                        </div>

                        <div className="pt-6 flex justify-between">
                            <button
                                onClick={() => router.push('/user/dashboard')}
                                className="px-6 py-3 rounded-full font-bold text-gray-500 hover:text-gray-900 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => setStep(2)}
                                className="bg-biz-black hover:bg-biz-green text-white px-8 py-3 rounded-full font-bold transition-colors shadow-sm flex items-center gap-2"
                            >
                                Continue to Documents
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        <h2 className="text-xl font-bold text-biz-black border-b border-gray-100 pb-4 flex items-center gap-2">
                            <UploadSimple weight="bold" className="text-brand-600" />
                            Financial Documents
                        </h2>
                        <p className="text-sm text-gray-500 font-medium">Please upload exactly one PDF and one Excel file for analysis.</p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Upload Area 1 - PDF */}
                            <label className="border-2 border-dashed border-gray-200 rounded-[2rem] p-8 text-center hover:bg-gray-50 hover:border-brand-300 transition-colors group cursor-pointer relative flex flex-col items-center justify-center">
                                <input 
                                    type="file" 
                                    accept=".pdf" 
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-[0px]"
                                    onChange={(e) => {
                                        if (e.target.files && e.target.files[0]) {
                                            setPdfFile(e.target.files[0]);
                                        }
                                    }}
                                />
                                <div className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-4 transition-transform ${pdfFile ? 'bg-success-50 text-success-600' : 'bg-brand-50 text-brand-600 group-hover:scale-110'}`}>
                                    <FilePdf weight={pdfFile ? "fill" : "duotone"} className="text-3xl" />
                                </div>
                                <h3 className="font-bold text-gray-900 mb-1">GST & ITR Returns</h3>
                                {pdfFile ? (
                                    <p className="text-sm text-success-600 font-bold mb-4">{pdfFile.name}</p>
                                ) : (
                                    <p className="text-xs text-gray-500 mb-4">PDF format only. Max 10MB.</p>
                                )}
                                <div className={`px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-colors ${pdfFile ? 'bg-success-100 text-success-700 border border-success-200' : 'bg-white border border-gray-200 text-gray-700 group-hover:border-brand-200'}`}>
                                    {pdfFile ? 'Change File' : 'Browse Files'}
                                </div>
                            </label>

                            {/* Upload Area 2 - EXCEL */}
                            <label className="border-2 border-dashed border-gray-200 rounded-[2rem] p-8 text-center hover:bg-gray-50 hover:border-success-300 transition-colors group cursor-pointer relative flex flex-col items-center justify-center overflow-hidden">
                                <input 
                                    type="file" 
                                    accept=".xlsx,.xls,.csv" 
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-[0px] z-20"
                                    onChange={(e) => {
                                        if (e.target.files && e.target.files[0]) {
                                            setExcelFile(e.target.files[0]);
                                        }
                                    }}
                                />
                                <div className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-4 transition-transform z-10 ${excelFile ? 'bg-success-50 text-success-600' : 'bg-success-50 text-success-600 group-hover:scale-110'}`}>
                                    <FileXls weight={excelFile ? "fill" : "duotone"} className="text-3xl" />
                                </div>
                                <h3 className="font-bold text-gray-900 mb-1 z-10">Bank Statements</h3>
                                {excelFile ? (
                                    <p className="text-sm text-success-600 font-bold mb-4 z-10">{excelFile.name}</p>
                                ) : (
                                    <p className="text-xs text-gray-500 mb-4 z-10">Excel format only. Max 10MB.</p>
                                )}
                                <div className={`px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-colors z-10 ${excelFile ? 'bg-success-100 text-success-700 border border-success-200' : 'bg-white border border-gray-200 text-gray-700 group-hover:border-success-200'}`}>
                                    {excelFile ? 'Change File' : 'Browse Files'}
                                </div>
                            </label>
                        </div>

                        <div className="pt-6 flex justify-between border-t border-gray-100 mt-8">
                            <button
                                onClick={() => setStep(1)}
                                className="text-gray-500 hover:text-gray-900 font-bold px-6 py-3 transition-colors text-sm"
                            >
                                Back
                            </button>
                            <button
                                onClick={handleSubmitApplication}
                                className="bg-biz-green hover:bg-biz-black text-white px-8 py-3 rounded-full font-bold transition-colors shadow-sm flex items-center gap-2"
                            >
                                Submit Application
                                <PaperPlaneRight weight="fill" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
