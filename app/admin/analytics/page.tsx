'use client';

import {
    ChartPieSlice,
    TrendUp,
    WarningCircle,
    CheckCircle,
    Buildings,
    CurrencyInr,
    PresentationChart,
    XCircle,
    Clock
} from '@phosphor-icons/react';
import { useState, useEffect } from 'react';

export default function PortfolioAnalyticsPage() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [apps, setApps] = useState<any[]>([]);
    const [adminBank, setAdminBank] = useState('All Banks');

    // Computed KPIs
    const [kpis, setKpis] = useState({
        totalApproved: 0,
        totalPending: 0,
        totalApps: 0,
        avgScore: 0,
        highRiskCount: 0,
        performingPct: '0',
        npaPct: '0',
        totalAmount: '₹0',
    });

    // Sector breakdown (map of sector -> count)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [sectors, setSectors] = useState<any[]>([]);

    // Per-company ratios list
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [companyRatios, setCompanyRatios] = useState<any[]>([]);

    useEffect(() => {
        const session = localStorage.getItem('finlens_custom_session');
        let bankName = 'All Banks';
        if (session) {
            const user = JSON.parse(session);
            if (user.role === 'admin' && user.orgName) {
                bankName = user.orgName;
                setAdminBank(bankName);
            }
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let allApps: any[] = JSON.parse(localStorage.getItem('finlens_applications') || '[]');
        if (bankName !== 'All Banks') {
            allApps = allApps.filter((a: any) => a.bankName === bankName);
        }
        setApps(allApps);

        if (allApps.length === 0) return;

        // KPI calculations
        const approved = allApps.filter((a: any) => a.status === 'approved');
        const rejected = allApps.filter((a: any) => a.status === 'rejected');
        const highRisk = allApps.filter((a: any) => a.score < 50);
        const avgScore = Math.round(allApps.reduce((sum: number, a: any) => sum + (a.score || 0), 0) / allApps.length);
        const npaPct = ((rejected.length / allApps.length) * 100).toFixed(1);
        const performingPct = (((allApps.length - rejected.length) / allApps.length) * 100).toFixed(1);

        // Total loan amount (rough parse – remove currency symbol/commas)
        let totalCrore = 0;
        allApps.forEach((a: any) => {
            if (a.amount) {
                const cleaned = a.amount.toString().replace(/[₹,]/g, '').trim();
                const croreMatch = cleaned.match(/([\d.]+)\s*[Cc]r/);
                const lakhMatch = cleaned.match(/([\d.]+)\s*[Ll]/);
                if (croreMatch) totalCrore += parseFloat(croreMatch[1]);
                else if (lakhMatch) totalCrore += parseFloat(lakhMatch[1]) / 100;
                else {
                    const num = parseFloat(cleaned);
                    if (!isNaN(num)) totalCrore += num / 10000000;
                }
            }
        });
        const totalAmountStr = totalCrore >= 100
            ? `₹${(totalCrore / 100).toFixed(1)}K Cr`
            : totalCrore >= 1
                ? `₹${totalCrore.toFixed(1)} Cr`
                : `₹${(totalCrore * 100).toFixed(1)} L`;

        setKpis({
            totalApproved: approved.length,
            totalPending: allApps.filter((a: any) => a.status === 'review' || a.status === 'info_requested').length,
            totalApps: allApps.length,
            avgScore,
            highRiskCount: highRisk.length,
            performingPct,
            npaPct,
            totalAmount: totalAmountStr,
        });

        // Sector distribution
        const sectorMap: Record<string, number> = {};
        allApps.forEach((a: any) => {
            const s = a.industry || 'Other';
            sectorMap[s] = (sectorMap[s] || 0) + 1;
        });
        const sortedSectors = Object.entries(sectorMap)
            .sort(([, a], [, b]) => b - a)
            .map(([name, count]) => ({
                name,
                count,
                pct: Math.round((count / allApps.length) * 100),
            }));
        setSectors(sortedSectors);

        // Per-company ratio signals (derive from score)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const ratios = allApps.slice(0, 5).map((a: any) => {
            const s = a.score || 50;
            const dscr = (1.0 + (s / 100) * 1.5).toFixed(2);
            const deRatio = (3.5 - (s / 100) * 2).toFixed(2);
            const currentRatio = (1.0 + (s / 100) * 1.2).toFixed(2);
            const profitMargin = ((s / 100) * 22).toFixed(1);
            return {
                company: a.company || 'Unknown',
                score: s,
                dscr,
                deRatio,
                currentRatio,
                profitMargin,
                status: a.status,
            };
        });
        setCompanyRatios(ratios);
    }, []);

    const scoreColor = (score: number) => score >= 75 ? 'text-emerald-600' : score >= 50 ? 'text-amber-600' : 'text-red-600';
    const barColor = (score: number) => score >= 75 ? 'bg-emerald-500' : score >= 50 ? 'bg-amber-400' : 'bg-red-500';

    const sectorColors = ['bg-biz-green', 'bg-blue-500', 'bg-amber-400', 'bg-purple-500', 'bg-red-400', 'bg-cyan-500'];

    if (apps.length === 0) {
        return (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-7xl mx-auto">
                <header className="mb-8">
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Portfolio &amp; Ratio Analytics</h1>
                    <p className="text-gray-500 font-medium">Comprehensive view of portfolio health for <span className="text-biz-green font-bold">{adminBank}</span>.</p>
                </header>
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-12 text-center">
                    <ChartPieSlice className="text-6xl text-gray-300 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-gray-700 mb-2">No Application Data Yet</h2>
                    <p className="text-gray-500 text-sm">Portfolio analytics will populate once companies submit applications to {adminBank}.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-7xl mx-auto">
            <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Portfolio &amp; Ratio Analytics</h1>
                    <p className="text-gray-500 font-medium flex items-center gap-2">
                        <PresentationChart weight="bold" className="text-biz-green" />
                        Live portfolio health for <span className="text-biz-green font-bold ml-1">{adminBank}</span> — {kpis.totalApps} application{kpis.totalApps !== 1 ? 's' : ''}
                    </p>
                </div>
            </header>

            {/* High-Level Portfolio KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <CurrencyInr weight="fill" className="text-6xl text-biz-green" />
                    </div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Total Loan Volume</p>
                    <h3 className="text-3xl font-black text-gray-900 mb-2">{kpis.totalAmount}</h3>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500">
                        <span>{kpis.totalApps} applications across {sectors.length} sector{sectors.length !== 1 ? 's' : ''}</span>
                    </div>
                </div>

                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <CheckCircle weight="fill" className="text-6xl text-emerald-500" />
                    </div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Performing Assets</p>
                    <h3 className="text-3xl font-black text-gray-900 mb-2">{kpis.performingPct}%</h3>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                        <CheckCircle weight="bold" /> <span>{kpis.totalApproved} approved, {kpis.totalPending} pending</span>
                    </div>
                </div>

                <div className={`bg-white rounded-[2rem] border shadow-sm p-6 relative overflow-hidden group ${parseFloat(kpis.npaPct) > 10 ? 'border-red-200 bg-red-50/30' : 'border-gray-100'}`}>
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <WarningCircle weight="fill" className="text-6xl text-red-600" />
                    </div>
                    <p className={`text-xs font-bold uppercase tracking-widest mb-1 ${parseFloat(kpis.npaPct) > 10 ? 'text-red-400' : 'text-gray-400'}`}>Non-Performing / Rejected</p>
                    <h3 className={`text-3xl font-black mb-2 ${parseFloat(kpis.npaPct) > 10 ? 'text-red-900' : 'text-gray-900'}`}>{kpis.npaPct}%</h3>
                    <div className={`flex items-center gap-1.5 text-xs font-bold ${parseFloat(kpis.npaPct) > 10 ? 'text-red-600' : 'text-gray-500'}`}>
                        <XCircle weight="bold" /> <span>{kpis.highRiskCount} high-risk flagged</span>
                    </div>
                </div>

                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <ChartPieSlice weight="fill" className="text-6xl text-biz-green" />
                    </div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Average Risk Score</p>
                    <h3 className={`text-3xl font-black mb-2 ${scoreColor(kpis.avgScore)}`}>{kpis.avgScore}/100</h3>
                    <div className={`flex items-center gap-1.5 text-xs font-bold ${scoreColor(kpis.avgScore)}`}>
                        <span>{kpis.avgScore >= 75 ? 'Low Risk Average' : kpis.avgScore >= 50 ? 'Moderate Risk Average' : 'High Risk Average'}</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Per-company financial ratios */}
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8 flex flex-col">
                    <h2 className="text-xl font-bold text-gray-900 mb-1">Company-Level Financial Ratios</h2>
                    <p className="text-sm text-gray-500 mb-6">Estimated ratios derived from AI risk scoring for each applicant company.</p>

                    <div className="space-y-4 flex-1">
                        {companyRatios.map((c, idx) => (
                            <div key={idx} className="bg-gray-50 p-5 rounded-2xl border border-gray-100 hover:border-biz-green/30 transition-colors">
                                <div className="flex justify-between items-center mb-3">
                                    <div>
                                        <h3 className="font-bold text-gray-900 text-sm truncate max-w-[160px]">{c.company}</h3>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            {c.status === 'approved' && <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Approved</span>}
                                            {c.status === 'review' && <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full flex items-center gap-1"><Clock weight="bold" />Under Review</span>}
                                            {c.status === 'rejected' && <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">Rejected</span>}
                                        </div>
                                    </div>
                                    <div className={`text-xl font-black ${scoreColor(c.score)}`}>{c.score}/100</div>
                                </div>
                                <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden mb-3">
                                    <div className={`${barColor(c.score)} h-full rounded-full`} style={{ width: `${c.score}%` }}></div>
                                </div>
                                <div className="grid grid-cols-4 gap-2 text-center">
                                    <div>
                                        <div className="text-[10px] font-bold text-gray-400 uppercase">DSCR</div>
                                        <div className="font-black text-gray-900 text-sm">{c.dscr}x</div>
                                    </div>
                                    <div>
                                        <div className="text-[10px] font-bold text-gray-400 uppercase">D/E</div>
                                        <div className="font-black text-gray-900 text-sm">{c.deRatio}x</div>
                                    </div>
                                    <div>
                                        <div className="text-[10px] font-bold text-gray-400 uppercase">CR</div>
                                        <div className="font-black text-gray-900 text-sm">{c.currentRatio}x</div>
                                    </div>
                                    <div>
                                        <div className="text-[10px] font-bold text-gray-400 uppercase">Margin</div>
                                        <div className="font-black text-gray-900 text-sm">{c.profitMargin}%</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {companyRatios.length === 0 && (
                            <p className="text-gray-400 italic text-sm text-center py-8">No companies found.</p>
                        )}
                    </div>
                </div>

                {/* Sector Distribution */}
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8 flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900 mb-1">Sector Distribution &amp; Loan Volume</h2>
                            <p className="text-sm text-gray-500">Distribution of {kpis.totalApps} application{kpis.totalApps !== 1 ? 's' : ''} by industry sector.</p>
                        </div>
                        <Buildings className="text-2xl text-gray-400" weight="duotone" />
                    </div>

                    <div className="flex-1 flex flex-col justify-center gap-5">
                        {sectors.length === 0 && (
                            <p className="text-gray-400 italic text-sm text-center py-8">No sector data available.</p>
                        )}
                        {sectors.slice(0, 6).map((sector, idx) => {
                            const isHighRisk = sector.name.toLowerCase().includes('retail') || sector.name.toLowerCase().includes('real estate');
                            return (
                                <div key={idx} className="space-y-2">
                                    <div className="flex justify-between text-sm font-bold">
                                        <span className="text-gray-700 flex items-center gap-2">
                                            {sector.name}
                                            {isHighRisk && <span className="px-2 py-0.5 bg-amber-50 text-amber-700 text-[10px] rounded-full">Monitor</span>}
                                        </span>
                                        <span className="text-gray-900">{sector.pct}% <span className="text-gray-400 text-xs font-medium">({sector.count} app{sector.count !== 1 ? 's' : ''})</span></span>
                                    </div>
                                    <div className="w-full bg-gray-100 h-4 rounded-full overflow-hidden flex">
                                        <div 
                                            className={`${sectorColors[idx % sectorColors.length]} h-full rounded-full transition-all`}
                                            style={{ width: `${sector.pct}%` }}
                                        ></div>
                                    </div>
                                    {isHighRisk && (
                                        <p className="text-xs text-amber-600 font-medium">Elevated sector risk — monitor closely.</p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* EWS / Risk Summary Banner */}
            <div className={`${kpis.highRiskCount > 0 ? 'bg-red-900' : 'bg-biz-black'} rounded-[2rem] p-8 text-white relative overflow-hidden shadow-lg`}>
                <div className="absolute -top-12 -right-12 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>

                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div>
                        <h2 className="text-2xl font-black mb-2 flex items-center gap-2">
                            <WarningCircle weight="fill" className="text-amber-400" />
                            {kpis.highRiskCount > 0 ? 'Early Warning Signals (EWS)' : 'Portfolio Health Summary'}
                        </h2>
                        <p className="text-white/70 font-medium max-w-2xl">
                            {kpis.highRiskCount > 0
                                ? `AI has flagged ${kpis.highRiskCount} high-risk account${kpis.highRiskCount !== 1 ? 's' : ''} out of ${kpis.totalApps} applications submitted to ${adminBank}. Immediate review of liquidity and repayment capacity is recommended.`
                                : `All ${kpis.totalApps} application${kpis.totalApps !== 1 ? 's' : ''} submitted to ${adminBank} are within acceptable risk parameters. Average credit score is ${kpis.avgScore}/100 — portfolio health is stable.`
                            }
                        </p>
                    </div>
                    <div className="text-right shrink-0 bg-white/10 px-6 py-4 rounded-2xl border border-white/20">
                        <div className="text-xs font-bold text-white/50 uppercase tracking-widest mb-1">High-Risk Accounts</div>
                        <div className="text-4xl font-black text-amber-400">{kpis.highRiskCount}</div>
                        <div className="text-xs text-white/50 mt-1">of {kpis.totalApps} total</div>
                    </div>
                </div>
            </div>
        </div>
    );
}
