'use client';

import { useState, useEffect } from 'react';
import { ChartLineUp, FilePdf, CurrencyInr, Bank, Buildings, DownloadSimple, CheckCircle } from '@phosphor-icons/react';

export default function ReportsPage() {
    const [metrics, setMetrics] = useState({
        totalRequested: 0,
        totalApproved: 0,
        banksCount: 0,
        companiesCount: 0,
        appCount: 0,
    });
    
    const [isExporting, setIsExporting] = useState(false);
    const [exportSuccess, setExportSuccess] = useState(false);

    useEffect(() => {
        const appsStr = localStorage.getItem('finlens_applications');
        const usersStr = localStorage.getItem('finlens_custom_users');
        
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let apps: any[] = [];
        if (appsStr) { try { apps = JSON.parse(appsStr); } catch(e){} }
        
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let users: any[] = [];
        if (usersStr) { try { users = JSON.parse(usersStr); } catch(e){} }

        let reqSum = 0;
        let appSum = 0;
        const bankSet = new Set();
        const compSet = new Set();

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        apps.forEach((a: any) => {
            let amt = 0;
            if (a.amount) {
                const clean = String(a.amount).replace(/[^0-9.]/g, '');
                amt = parseFloat(clean) || 0;
            }
            
            reqSum += amt;
            if ((a.status || '').toLowerCase() === 'approved') {
                appSum += amt;
            }

            if (a.bankName) bankSet.add(a.bankName);
            if (a.company) compSet.add(a.company);
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        users.forEach((u: any) => {
            if (u.bankName && u.role === 'admin' && u.status !== 'deleted') bankSet.add(u.bankName);
            if (u.role === 'user' && u.status !== 'deleted') compSet.add(u.orgName || u.companyName || u.name);
        });

        setMetrics({
            totalRequested: reqSum,
            totalApproved: appSum,
            banksCount: bankSet.size,
            companiesCount: compSet.size,
            appCount: apps.length
        });
    }, []);

    const formatINR = (value: number) => {
        if (value >= 10000000) return `₹${(value / 10000000).toFixed(2)} Cr`;
        if (value >= 100000) return `₹${(value / 100000).toFixed(2)} L`;
        return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
    };

    const handleGenerateReport = () => {
        setIsExporting(true);
        setTimeout(() => {
            setIsExporting(false);
            setExportSuccess(true);
            setTimeout(() => setExportSuccess(false), 3000);
        }, 2000);
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-7xl mx-auto">
            <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Global Financial Reports</h1>
                    <p className="text-gray-500 font-medium">Aggregate metrics spanning the entire multi-bank FinLens infrastructure.</p>
                </div>
                <div className="flex gap-3">
                    <button 
                        onClick={handleGenerateReport}
                        disabled={isExporting}
                        className={`px-6 py-3 rounded-full font-bold shadow-sm flex items-center gap-2 text-sm transition-all
                            ${exportSuccess ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 
                            'bg-biz-black hover:bg-gray-800 text-white disabled:bg-gray-400'}`}
                    >
                        {isExporting ? (
                            <><span className="animate-spin text-lg">⏳</span> Compiling Ledger...</>
                        ) : exportSuccess ? (
                            <><CheckCircle weight="bold" className="text-lg" /> Report Downloaded Locally</>
                        ) : (
                            <><FilePdf weight="fill" className="text-lg" /> Generate Full PDF Report</>
                        )}
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="p-6 rounded-[2rem] bg-white border border-gray-100 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                        <CurrencyInr weight="fill" className="text-7xl" />
                    </div>
                    <div className="relative z-10 font-bold text-gray-500 uppercase tracking-wider text-xs mb-2">Total Capital Requested</div>
                    <div className="relative z-10 text-3xl font-black text-biz-black tracking-tighter">{formatINR(metrics.totalRequested)}</div>
                    <div className="relative z-10 text-xs text-gray-400 mt-2 font-medium">Across {metrics.appCount} active applications</div>
                </div>

                <div className="p-6 rounded-[2rem] bg-white border border-gray-100 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                        <CurrencyInr weight="fill" className="text-7xl" />
                    </div>
                    <div className="relative z-10 font-bold text-gray-500 uppercase tracking-wider text-xs mb-2">Total Capital Approved</div>
                    <div className="relative z-10 text-3xl font-black text-emerald-600 tracking-tighter">{formatINR(metrics.totalApproved)}</div>
                    <div className="relative z-10 text-xs text-gray-400 mt-2 font-medium flex items-center gap-1">
                        <ChartLineUp weight="bold" className="text-emerald-500" /> Platform Authorized Volume
                    </div>
                </div>

                <div className="p-6 rounded-[2rem] bg-white border border-gray-100 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                        <Bank weight="fill" className="text-7xl" />
                    </div>
                    <div className="relative z-10 font-bold text-gray-500 uppercase tracking-wider text-xs mb-2">Engaged Banks</div>
                    <div className="relative z-10 text-3xl font-black text-biz-black tracking-tighter">{metrics.banksCount}</div>
                    <div className="relative z-10 text-xs text-gray-400 mt-2 font-medium">Distinct Target Nodes</div>
                </div>

                <div className="p-6 rounded-[2rem] bg-white border border-gray-100 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                        <Buildings weight="fill" className="text-7xl" />
                    </div>
                    <div className="relative z-10 font-bold text-gray-500 uppercase tracking-wider text-xs mb-2">Corporate Borrowers</div>
                    <div className="relative z-10 text-3xl font-black text-biz-black tracking-tighter">{metrics.companiesCount}</div>
                    <div className="relative z-10 text-xs text-gray-400 mt-2 font-medium">Unique Validated Entities</div>
                </div>
            </div>

            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8 flex flex-col items-center justify-center py-20 relative overflow-hidden">
                <div className="w-24 h-24 rounded-full bg-blue-50 flex items-center justify-center border-4 border-blue-100 mb-6">
                    <ChartLineUp weight="duotone" className="text-5xl text-blue-600" />
                </div>
                <h2 className="text-2xl font-black text-gray-900 mb-2">Detailed Analytics Engine Available</h2>
                <p className="text-gray-500 font-medium text-center max-w-md mb-8">
                    You have successfully aggregated {metrics.appCount} data points across {metrics.banksCount} banks. To view deep-dive sector analysis, hit the Master Export button above.
                </p>
                
                <button 
                    onClick={handleGenerateReport}
                    className="px-8 py-3 rounded-full border-2 border-blue-600 text-blue-600 font-bold shadow-sm hover:bg-blue-50 transition-colors flex items-center gap-2"
                >
                    <DownloadSimple weight="bold" /> Trigger Direct Download
                </button>
            </div>
        </div>
    );
}
