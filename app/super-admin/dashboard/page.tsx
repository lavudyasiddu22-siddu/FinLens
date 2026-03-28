'use client';

import {
    Bank,
    UsersThree,
    Files,
    ChartLineUp,
    ShieldCheck,
    Cpu,
    Briefcase,
    WarningCircle
} from '@phosphor-icons/react';
import { useState, useEffect } from 'react';

export default function SuperAdminDashboardPage() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [topBanks, setTopBanks] = useState<any[]>([]);
    const [totalApps, setTotalApps] = useState(0);
    const [activeCompanies, setActiveCompanies] = useState(0);
    const [registeredBanks, setRegisteredBanks] = useState(0);
    
    const [outcomes, setOutcomes] = useState({
        approved: 0,
        approvedPct: 0,
        rejected: 0,
        rejectedPct: 0,
        review: 0,
        reviewPct: 0,
    });

    useEffect(() => {
        const appsStr = localStorage.getItem('finlens_applications');
        const usersStr = localStorage.getItem('finlens_custom_users');
        
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let apps: any[] = [];
        if (appsStr) {
            try { apps = JSON.parse(appsStr); } catch (e) { console.error(e); }
        }
        
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let users: any[] = [];
        if (usersStr) {
            try { users = JSON.parse(usersStr); } catch (e) { console.error(e); }
        }

        // 1. Identify active entities in the network
        const activeCompaniesSet = new Set<string>();
        const activeBanksSet = new Set<string>();
        
        users.forEach((u: any) => {
            if (u.status === 'deleted') return;
            if (u.role === 'user' && (u.orgName || u.companyName)) {
                activeCompaniesSet.add(u.orgName || u.companyName);
            }
            if (u.role === 'admin' && u.bankName) {
                activeBanksSet.add(u.bankName);
            }
        });

        // 2. Filter applications based on current ecosystem state
        // Only show apps from active companies AND directed to active banks
        const activeApps = apps.filter((a: any) => {
            const isCompanyActive = a.company ? activeCompaniesSet.has(a.company) : false;
            const isBankActive = a.bankName ? activeBanksSet.has(a.bankName) : false;
            return isCompanyActive && isBankActive;
        });

        // Top Level Global Stats
        setTotalApps(activeApps.length);
        
        // Count only active companies that have actually submitted something (or we can just use activeCompaniesSet.size)
        // Let's stick to the unique companies present in the filtered active apps for accuracy
        const companiesWithApps = new Set();
        activeApps.forEach((a: any) => { if (a.company) companiesWithApps.add(a.company); });
        setActiveCompanies(companiesWithApps.size);

        const banksWithApps = new Set();
        activeApps.forEach((a: any) => { if (a.bankName) banksWithApps.add(a.bankName); });
        setRegisteredBanks(banksWithApps.size);

        // Outcomes calculation
        let appCount = 0, rejCount = 0, revCount = 0;
        activeApps.forEach(a => {
            const rawStatus = (a.status || '').toLowerCase();
            if (rawStatus === 'approved') appCount++;
            else if (rawStatus === 'rejected') rejCount++;
            else revCount++; // Processing / Pending / RFI
        });

        const totalOptions = activeApps.length || 1; // Prevent division by zero visually
        setOutcomes({
            approved: appCount,
            approvedPct: Math.round((appCount / totalOptions) * 100),
            rejected: rejCount,
            rejectedPct: Math.round((rejCount / totalOptions) * 100),
            review: revCount,
            reviewPct: Math.round((revCount / totalOptions) * 100),
        });

        // Top Performing Banks
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const bankMap: any = {};
        
        activeApps.forEach(a => {
            const b = a.bankName || 'Unknown Bank';
            if (!bankMap[b]) bankMap[b] = 0;
            bankMap[b]++;
        });

        // Ensure all active banks are at least represented in the map if they are in the filtered set
        banksWithApps.forEach(b => {
            if (!bankMap[b as string]) bankMap[b as string] = 0;
        });

        const bankList = Object.keys(bankMap).map(b => ({
            name: b,
            type: b.toLowerCase().includes('sbi') || b.toLowerCase().includes('state') ? 'Public Sector' : 'Private Sector',
            apps: bankMap[b],
            active: true
        })).sort((a,b) => b.apps - a.apps).slice(0, 4); // Show top 4

        setTopBanks(bankList);
    }, []);

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-7xl mx-auto">
            <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Master Terminal</h1>
                    <p className="text-gray-500 font-medium">Global system overview and AI monitoring.</p>
                </div>
                <div className="flex gap-2">
                    <button className="px-5 py-2 rounded-xl bg-white border border-gray-200 font-bold text-sm text-gray-700 shadow-sm hover:bg-gray-50 transition-colors flex items-center gap-2">
                        <ChartLineUp weight="bold" /> Export Report
                    </button>
                    <button className="px-5 py-2 rounded-xl bg-blue-600 text-white font-bold text-sm shadow-sm hover:bg-blue-700 transition-colors flex items-center gap-2">
                        <Cpu weight="fill" /> Run Diagnostics
                    </button>
                </div>
            </header>

            {/* Top Level Global Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="p-6 rounded-[2rem] bg-white border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                            <Bank weight="duotone" className="text-2xl" />
                        </div>
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">Live</span>
                    </div>
                    <div>
                        <div className="text-3xl font-black text-gray-900 mb-1">{registeredBanks}</div>
                        <div className="text-sm font-bold text-gray-500 uppercase tracking-wider">Registered Banks</div>
                    </div>
                </div>

                <div className="p-6 rounded-[2rem] bg-white border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                            <Briefcase weight="duotone" className="text-2xl" />
                        </div>
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">Live</span>
                    </div>
                    <div>
                        <div className="text-3xl font-black text-gray-900 mb-1">{activeCompanies}</div>
                        <div className="text-sm font-bold text-gray-500 uppercase tracking-wider">Active Companies</div>
                    </div>
                </div>

                <div className="p-6 rounded-[2rem] bg-white border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                        <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                            <Files weight="duotone" className="text-2xl" />
                        </div>
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">Total</span>
                    </div>
                    <div>
                        <div className="text-3xl font-black text-gray-900 mb-1">{totalApps}</div>
                        <div className="text-sm font-bold text-gray-500 uppercase tracking-wider">Total Applications</div>
                    </div>
                </div>

                <div className="p-6 rounded-[2rem] bg-biz-black border border-gray-800 shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <Cpu weight="fill" className="text-6xl text-blue-400" />
                    </div>
                    <div className="relative z-10 flex justify-between items-start mb-4">
                        <div className="w-12 h-12 rounded-2xl bg-gray-800 border border-gray-700 text-blue-400 flex items-center justify-center">
                            <ShieldCheck weight="duotone" className="text-2xl" />
                        </div>
                        <span className="text-xs font-bold text-blue-400 bg-blue-900/50 border border-blue-500/30 px-2 py-1 rounded-md flex items-center gap-1">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></div>
                            Online
                        </span>
                    </div>
                    <div className="relative z-10">
                        <div className="text-3xl font-black text-white mb-1">99.9%</div>
                        <div className="text-sm font-bold text-gray-400 uppercase tracking-wider">AI System Health</div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Decision Ratio Chart Area */}
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Platform Approval Outcomes</h2>
                            <p className="text-sm text-gray-500 font-medium">Global AI vs Human decision spread</p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <div className="flex justify-between text-sm font-bold mb-2">
                                <span className="text-emerald-700">Approved ({outcomes.approvedPct}%)</span>
                                <span className="text-gray-900">{outcomes.approved}</span>
                            </div>
                            <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-500 transition-all duration-1000" style={{ width: `${outcomes.approvedPct}%` }}></div>
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between text-sm font-bold mb-2">
                                <span className="text-red-700">Rejected ({outcomes.rejectedPct}%)</span>
                                <span className="text-gray-900">{outcomes.rejected}</span>
                            </div>
                            <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-red-500 transition-all duration-1000" style={{ width: `${outcomes.rejectedPct}%` }}></div>
                            </div>
                        </div>

                        <div>
                            <div className="flex justify-between text-sm font-bold mb-2">
                                <span className="text-amber-700">Under Review / RFI ({outcomes.reviewPct}%)</span>
                                <span className="text-gray-900">{outcomes.review}</span>
                            </div>
                            <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-amber-500 transition-all duration-1000" style={{ width: `${outcomes.reviewPct}%` }}></div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 p-4 bg-blue-50 rounded-xl border border-blue-100 flex items-start gap-3">
                        <WarningCircle className="text-blue-600 text-xl shrink-0 mt-0.5" weight="fill" />
                        <p className="text-sm text-blue-800 font-medium leading-relaxed">
                            <strong className="font-bold">AI Insight:</strong> Based on the {outcomes.approvedPct}% approval rate, the platform is maintaining a highly balanced risk profile globally across all {totalApps} active applications.
                        </p>
                    </div>
                </div>

                {/* Recent Registered Banks */}
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                        <h2 className="text-xl font-bold text-gray-900">Top Performing Banks</h2>
                        <button className="text-sm font-bold text-blue-600 hover:text-blue-700">View Network</button>
                    </div>

                    <div className="divide-y divide-gray-100">
                        {topBanks.length === 0 ? (
                            <div className="p-8 text-center text-gray-500 font-bold text-sm">
                                No banks registered on the platform yet.
                            </div>
                        ) : (
                            topBanks.map((bank, i) => (
                                <div key={i} className="p-6 hover:bg-gray-50/50 transition-colors flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-gray-100 border border-gray-200 flex items-center justify-center font-bold text-gray-500 shrink-0 shadow-sm">
                                            {bank.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2)}
                                        </div>
                                        <div>
                                            <div className="font-bold text-gray-900 flex items-center gap-2">
                                                {bank.name}
                                                {bank.active && (
                                                    <span className="w-2 h-2 rounded-full bg-emerald-500" title="Online"></span>
                                                )}
                                            </div>
                                            <div className="text-xs font-medium text-gray-500">{bank.type}</div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-black text-gray-900">{bank.apps}</div>
                                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{bank.apps === 1 ? 'Application' : 'Applications'}</div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
