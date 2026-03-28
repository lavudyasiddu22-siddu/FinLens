'use client';

import { 
    TrendUp,
    Bank,
    CurrencyInr,
    ChartBar,
    CalendarBlank,
    CheckCircle,
    XCircle,
    Clock,
    Files,
    X
} from '@phosphor-icons/react';
import { useState, useEffect, useCallback } from 'react';

type FilterPeriod = 'all' | 'month' | 'quarter' | 'year' | 'custom';

export default function ReportsAnalyticsPage() {
    const [adminBank, setAdminBank] = useState('All Banks');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [allAppsRaw, setAllAppsRaw] = useState<any[]>([]);

    const [filterPeriod, setFilterPeriod] = useState<FilterPeriod>('all');
    const [customFrom, setCustomFrom] = useState('');
    const [customTo, setCustomTo] = useState('');
    const [showDatePicker, setShowDatePicker] = useState(false);

    const [kpis, setKpis] = useState({
        totalAmountStr: '₹0',
        totalApps: 0,
        approved: 0,
        rejected: 0,
        pending: 0,
        avgScoreStr: '0',
        approvalRate: '0',
        rejectionRate: '0',
        pendingRate: '0',
        uniqueCompanies: 0,
    });

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [monthlyData, setMonthlyData] = useState<any[]>([]);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [recentApps, setRecentApps] = useState<any[]>([]);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const computeKpis = useCallback((apps: any[]) => {
        if (apps.length === 0) {
            setKpis({ totalAmountStr: '₹0', totalApps: 0, approved: 0, rejected: 0, pending: 0, avgScoreStr: '0', approvalRate: '0', rejectionRate: '0', pendingRate: '0', uniqueCompanies: 0 });
            setMonthlyData([]);
            setRecentApps([]);
            return;
        }

        const approved = apps.filter((a: any) => a.status === 'approved');
        const rejected = apps.filter((a: any) => a.status === 'rejected');
        const pending = apps.filter((a: any) => a.status === 'review' || a.status === 'info_requested');
        const avgScore = Math.round(apps.reduce((s: number, a: any) => s + (a.score || 0), 0) / apps.length);

        let totalCrore = 0;
        apps.forEach((a: any) => {
            if (a.amount) {
                const cleaned = a.amount.toString().replace(/[₹,]/g, '').trim();
                const croreMatch = cleaned.match(/([\d.]+)\s*[Cc]r/);
                const lakhMatch = cleaned.match(/([\d.]+)\s*[Ll]/);
                if (croreMatch) totalCrore += parseFloat(croreMatch[1]);
                else if (lakhMatch) totalCrore += parseFloat(lakhMatch[1]) / 100;
                else { const num = parseFloat(cleaned); if (!isNaN(num)) totalCrore += num / 10000000; }
            }
        });
        const totalAmountStr = totalCrore >= 100 ? `₹${(totalCrore / 100).toFixed(1)}K Cr`
            : totalCrore >= 1 ? `₹${totalCrore.toFixed(1)} Cr` : `₹${(totalCrore * 100).toFixed(1)} L`;

        const uniqueCompanies = new Set(apps.map((a: any) => a.company)).size;

        setKpis({
            totalAmountStr,
            totalApps: apps.length,
            approved: approved.length,
            rejected: rejected.length,
            pending: pending.length,
            avgScoreStr: avgScore.toString(),
            approvalRate: apps.length > 0 ? ((approved.length / apps.length) * 100).toFixed(0) : '0',
            rejectionRate: apps.length > 0 ? ((rejected.length / apps.length) * 100).toFixed(0) : '0',
            pendingRate: apps.length > 0 ? ((pending.length / apps.length) * 100).toFixed(0) : '0',
            uniqueCompanies,
        });

        // Smart bar chart — auto-detect granularity based on data date spread
        {
            const datedApps = apps.filter((a: any) => a.createdAt);
            const timestamps = datedApps.map((a: any) => new Date(a.createdAt).getTime());
            const minTs = timestamps.length > 0 ? Math.min(...timestamps) : Date.now();
            const maxTs = timestamps.length > 0 ? Math.max(...timestamps) : Date.now();
            const spanDays = (maxTs - minTs) / (1000 * 60 * 60 * 24);

            // Build bucket map based on span
            let bucketFn: (d: Date) => string;
            let granularityLabel: string;
            let buckets: string[] = [];

            if (spanDays <= 14) {
                // Daily — last 14 days or span of data
                granularityLabel = 'Daily';
                const startDate = new Date(Math.min(minTs, Date.now() - 13 * 86400000));
                for (let i = 0; i <= 13; i++) {
                    const d = new Date(startDate);
                    d.setDate(d.getDate() + i);
                    buckets.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
                }
                bucketFn = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            } else if (spanDays <= 90) {
                // Weekly — last 8 weeks
                granularityLabel = 'Weekly';
                const today = new Date();
                for (let w = 7; w >= 0; w--) {
                    const d = new Date(today);
                    d.setDate(d.getDate() - w * 7);
                    const weekStart = new Date(d);
                    weekStart.setDate(d.getDate() - d.getDay());
                    buckets.push('W/' + weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
                }
                bucketFn = (d: Date) => {
                    const ws = new Date(d);
                    ws.setDate(d.getDate() - d.getDay());
                    return 'W/' + ws.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                };
            } else {
                // Monthly — last 7 months
                granularityLabel = 'Monthly';
                const today = new Date();
                for (let i = 6; i >= 0; i--) {
                    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
                    buckets.push(d.toLocaleString('en-US', { month: 'short', year: '2-digit' }));
                }
                bucketFn = (d: Date) => d.toLocaleString('en-US', { month: 'short', year: '2-digit' });
            }

            const bucketMap: Record<string, { count: number; companies: string[] }> = {};
            buckets.forEach(b => { bucketMap[b] = { count: 0, companies: [] }; });

            datedApps.forEach((a: any) => {
                const key = bucketFn(new Date(a.createdAt));
                if (bucketMap[key]) {
                    bucketMap[key].count++;
                    if (a.company) bucketMap[key].companies.push(a.company);
                }
            });

            const maxCount = Math.max(1, ...Object.values(bucketMap).map(v => v.count));
            const monthly = buckets.map(key => ({
                month: key,
                count: bucketMap[key]?.count || 0,
                heightPct: Math.max(4, Math.round(((bucketMap[key]?.count || 0) / maxCount) * 100)),
                companies: bucketMap[key]?.companies || [],
                empty: (bucketMap[key]?.count || 0) === 0,
                granularityLabel,
            }));
            setMonthlyData(monthly);
        }

        const sorted = [...apps].sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setRecentApps(sorted.slice(0, 5));
    }, []);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filterApps = useCallback((allApps: any[], period: FilterPeriod, from: string, to: string) => {
        const now = new Date();
        let cutoff: Date | null = null;
        let cutoffEnd: Date | null = null;

        if (period === 'month') {
            cutoff = new Date(now.getFullYear(), now.getMonth(), 1);
        } else if (period === 'quarter') {
            cutoff = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
        } else if (period === 'year') {
            cutoff = new Date(now.getFullYear(), 0, 1);
        } else if (period === 'custom' && from && to) {
            cutoff = new Date(from);
            cutoffEnd = new Date(to);
            cutoffEnd.setHours(23, 59, 59, 999);
        }

        if (!cutoff) return allApps;
        return allApps.filter((a: any) => {
            if (!a.createdAt) return false;
            const d = new Date(a.createdAt);
            if (cutoffEnd) return d >= cutoff! && d <= cutoffEnd;
            return d >= cutoff!;
        });
    }, []);

    // Load raw apps once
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
        let raw: any[] = JSON.parse(localStorage.getItem('finlens_applications') || '[]');
        if (bankName !== 'All Banks') {
            raw = raw.filter((a: any) => a.bankName === bankName);
        }
        setAllAppsRaw(raw);
    }, []);

    // Re-compute whenever filter changes
    useEffect(() => {
        const filtered = filterApps(allAppsRaw, filterPeriod, customFrom, customTo);
        computeKpis(filtered);
    }, [allAppsRaw, filterPeriod, customFrom, customTo, filterApps, computeKpis]);

    const handleCustomApply = () => {
        if (customFrom && customTo) {
            setFilterPeriod('custom');
            setShowDatePicker(false);
        }
    };

    const periodLabel: Record<FilterPeriod, string> = {
        all: 'All Time',
        month: 'This Month',
        quarter: 'Last 3 Months',
        year: 'This Year',
        custom: `${customFrom} → ${customTo}`,
    };

    const statusIcon = (status: string) => {
        if (status === 'approved') return <CheckCircle weight="fill" className="text-emerald-500" />;
        if (status === 'rejected') return <XCircle weight="fill" className="text-red-500" />;
        return <Clock weight="fill" className="text-amber-500" />;
    };

    const statusLabel = (status: string) => {
        if (status === 'approved') return 'Approved';
        if (status === 'rejected') return 'Rejected';
        if (status === 'info_requested') return 'Info Requested';
        return 'Under Review';
    };

    const hasData = allAppsRaw.length > 0;

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Reports &amp; Analytics</h1>
                    <p className="text-gray-500 font-medium flex items-center gap-2">
                        <TrendUp weight="bold" className="text-biz-green" />
                        Live metrics for <span className="text-biz-green font-bold ml-1">{adminBank}</span>
                        {filterPeriod !== 'all' && (
                            <span className="ml-1 text-gray-400">— <span className="font-bold text-biz-black">{periodLabel[filterPeriod]}</span></span>
                        )}
                    </p>
                </div>

                {/* Filter Controls */}
                <div className="relative flex items-center gap-2">
                    <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1 shadow-sm">
                        {(['all', 'month', 'quarter', 'year'] as FilterPeriod[]).map((p) => (
                            <button
                                key={p}
                                onClick={() => { setFilterPeriod(p); setShowDatePicker(false); }}
                                className={`px-4 py-2 text-sm font-bold rounded-lg transition-all ${filterPeriod === p ? 'bg-biz-black text-white shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                            >
                                {p === 'all' ? 'All Time' : p === 'month' ? 'Month' : p === 'quarter' ? 'Quarter' : 'Year'}
                            </button>
                        ))}
                        <div className="w-px h-6 bg-gray-200 mx-1"></div>
                        <button
                            onClick={() => setShowDatePicker(prev => !prev)}
                            className={`px-3 py-2 rounded-lg transition-colors ${showDatePicker || filterPeriod === 'custom' ? 'text-biz-green bg-biz-green-light' : 'text-gray-500 hover:text-gray-900'}`}
                            title="Custom date range"
                        >
                            <CalendarBlank weight="bold" className="text-lg" />
                        </button>
                    </div>

                    {/* Custom Date Picker Dropdown */}
                    {showDatePicker && (
                        <div className="absolute right-0 top-12 z-50 bg-white border border-gray-200 rounded-2xl shadow-xl p-5 w-72 animate-in fade-in slide-in-from-top-2 duration-200">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="font-bold text-gray-900 text-sm">Custom Date Range</h3>
                                <button onClick={() => setShowDatePicker(false)} className="text-gray-400 hover:text-gray-700">
                                    <X weight="bold" />
                                </button>
                            </div>
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1">From</label>
                                    <input
                                        type="date"
                                        value={customFrom}
                                        onChange={e => setCustomFrom(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-biz-green/40"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1">To</label>
                                    <input
                                        type="date"
                                        value={customTo}
                                        min={customFrom}
                                        onChange={e => setCustomTo(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-biz-green/40"
                                    />
                                </div>
                                <button
                                    onClick={handleCustomApply}
                                    disabled={!customFrom || !customTo}
                                    className="w-full py-2 bg-biz-black text-white text-sm font-bold rounded-lg hover:bg-biz-green transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    Apply Filter
                                </button>
                                {filterPeriod === 'custom' && (
                                    <button
                                        onClick={() => { setFilterPeriod('all'); setCustomFrom(''); setCustomTo(''); setShowDatePicker(false); }}
                                        className="w-full py-2 text-gray-500 text-xs font-bold hover:text-red-500 transition-colors"
                                    >
                                        Clear custom filter
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </header>

            {!hasData ? (
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-12 text-center">
                    <ChartBar className="text-6xl text-gray-300 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-gray-700 mb-2">No Report Data Yet</h2>
                    <p className="text-gray-500 text-sm">Reports will populate as applications are submitted to {adminBank}.</p>
                </div>
            ) : (
                <>
                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                <CurrencyInr weight="fill" className="text-6xl text-biz-green" />
                            </div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Total Loan Volume</p>
                            <h3 className="text-3xl font-black text-gray-900 mb-2">{kpis.totalAmountStr}</h3>
                            <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500">
                                <span>from {kpis.uniqueCompanies} unique compan{kpis.uniqueCompanies !== 1 ? 'ies' : 'y'}</span>
                            </div>
                        </div>

                        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                <Files weight="fill" className="text-6xl text-blue-500" />
                            </div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Applications Processed</p>
                            <h3 className="text-3xl font-black text-gray-900 mb-2">{kpis.totalApps}</h3>
                            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                                <CheckCircle weight="bold" /> <span>{kpis.approved} approved · {kpis.pending} pending</span>
                            </div>
                        </div>

                        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                <Bank weight="fill" className="text-6xl text-biz-green" />
                            </div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Approval Rate</p>
                            <h3 className="text-3xl font-black text-gray-900 mb-2">{kpis.approvalRate}%</h3>
                            <div className="flex items-center gap-1.5 text-xs font-bold text-gray-500">
                                <span>{kpis.rejectionRate}% rejected · {kpis.pendingRate}% pending</span>
                            </div>
                        </div>

                        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                <ChartBar weight="fill" className="text-6xl text-purple-500" />
                            </div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Avg Risk Score</p>
                            <h3 className={`text-3xl font-black mb-2 ${parseInt(kpis.avgScoreStr) >= 75 ? 'text-emerald-600' : parseInt(kpis.avgScoreStr) >= 50 ? 'text-amber-600' : 'text-red-600'}`}>{kpis.avgScoreStr}/100</h3>
                            <div className={`flex items-center gap-1.5 text-xs font-bold ${parseInt(kpis.avgScoreStr) >= 75 ? 'text-emerald-600' : parseInt(kpis.avgScoreStr) >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                                <span>{parseInt(kpis.avgScoreStr) >= 75 ? 'Low Risk Portfolio' : parseInt(kpis.avgScoreStr) >= 50 ? 'Moderate Risk' : 'High Risk Portfolio'}</span>
                            </div>
                        </div>
                    </div>

                    {/* Charts Area */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8 flex flex-col">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-lg font-bold text-gray-900">
                                        Application Volume
                                        {monthlyData[0]?.granularityLabel && (
                                            <span className="ml-2 text-xs font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{monthlyData[0].granularityLabel}</span>
                                        )}
                                    </h2>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        Applications to <span className="font-bold text-gray-700">{adminBank}</span> — <span className="font-bold text-biz-green">{periodLabel[filterPeriod]}</span>
                                    </p>
                                </div>
                                {kpis.totalApps === 0 && <span className="text-xs font-bold text-amber-600 bg-amber-50 px-3 py-1 rounded-lg">No data for this period</span>}
                                {kpis.totalApps > 0 && <span className="text-xs font-bold text-gray-400 bg-gray-100 px-3 py-1.5 rounded-lg">{kpis.totalApps} total</span>}
                            </div>
                            <div className="relative flex-1 bg-gray-50 rounded-xl border border-gray-100 flex items-end justify-between p-4 px-6 h-[240px]">
                                {monthlyData.length === 0 ? (
                                    <div className="w-full flex items-center justify-center text-gray-400 text-sm">No applications in this period</div>
                                ) : monthlyData.map((m, i) => (
                                    <div key={i} className="relative flex flex-col items-center gap-1 group cursor-pointer flex-1">
                                        {/* Hover tooltip */}
                                        {m.count > 0 && (
                                            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none">
                                                <div className="bg-biz-black text-white text-[10px] font-bold rounded-lg px-3 py-2 shadow-xl whitespace-nowrap">
                                                    <div className="mb-1 text-white/60">{m.month}</div>
                                                    <div className="text-biz-green text-sm">{m.count} app{m.count !== 1 ? 's' : ''}</div>
                                                    {m.companies.slice(0, 3).map((c: string, ci: number) => (
                                                        <div key={ci} className="text-white/70 truncate max-w-[120px]">· {c}</div>
                                                    ))}
                                                    {m.companies.length > 3 && <div className="text-white/40">+{m.companies.length - 3} more</div>}
                                                </div>
                                                <div className="w-2 h-2 bg-biz-black rotate-45 mx-auto -mt-1"></div>
                                            </div>
                                        )}
                                        <div
                                            className={`w-full max-w-[32px] rounded-t-lg transition-all duration-300 ${m.empty ? 'bg-gray-200' : 'bg-biz-green group-hover:bg-biz-black'}`}
                                            style={{ height: `${m.heightPct}%` }}
                                        ></div>
                                        <span className="text-[9px] font-bold text-gray-500 text-center leading-tight">{m.month}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="flex gap-6 mt-4 ml-2">
                                <div className="flex items-center gap-2 text-xs font-bold text-gray-600">
                                    <span className="w-3 h-3 rounded-full bg-biz-green"></span> Applications to {adminBank}
                                </div>
                                <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
                                    <span className="w-3 h-3 rounded-full bg-gray-200"></span> No submissions
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8 flex flex-col">
                            <h2 className="text-lg font-bold text-gray-900 mb-1">Decision Breakdown</h2>
                            <p className="text-xs text-gray-500 mb-6">Real-time split for <span className="font-bold text-biz-black">{periodLabel[filterPeriod]}</span></p>

                            <div className="flex-1 flex flex-col justify-center gap-6">
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm font-bold">
                                        <span className="text-gray-700 flex items-center gap-2"><CheckCircle weight="fill" className="text-emerald-500" />Approved</span>
                                        <span className="text-emerald-600">{kpis.approvalRate}%</span>
                                    </div>
                                    <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                                        <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${kpis.approvalRate}%` }}></div>
                                    </div>
                                    <p className="text-xs text-gray-500">{kpis.approved} application{kpis.approved !== 1 ? 's' : ''} approved.</p>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm font-bold">
                                        <span className="text-gray-700 flex items-center gap-2"><Clock weight="fill" className="text-amber-500" />Under Review</span>
                                        <span className="text-amber-600">{kpis.pendingRate}%</span>
                                    </div>
                                    <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                                        <div className="bg-amber-400 h-full rounded-full transition-all duration-500" style={{ width: `${kpis.pendingRate}%` }}></div>
                                    </div>
                                    <p className="text-xs text-gray-500">{kpis.pending} application{kpis.pending !== 1 ? 's' : ''} awaiting decision.</p>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm font-bold">
                                        <span className="text-gray-700 flex items-center gap-2"><XCircle weight="fill" className="text-red-500" />Rejected</span>
                                        <span className="text-red-600">{kpis.rejectionRate}%</span>
                                    </div>
                                    <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                                        <div className="bg-red-500 h-full rounded-full transition-all duration-500" style={{ width: `${kpis.rejectionRate}%` }}></div>
                                    </div>
                                    <p className="text-xs text-gray-500">{kpis.rejected} application{kpis.rejected !== 1 ? 's' : ''} declined.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900">Recent Applications</h2>
                                <p className="text-xs text-gray-500 mt-0.5">Showing latest for <span className="font-bold">{periodLabel[filterPeriod]}</span></p>
                            </div>
                            <span className="text-xs font-bold text-gray-400 bg-gray-100 px-3 py-1.5 rounded-lg">{recentApps.length} shown</span>
                        </div>
                        {recentApps.length === 0 ? (
                            <div className="text-center py-8 text-gray-400 italic text-sm">No applications found for this period.</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-gray-100">
                                            <th className="py-3 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Company</th>
                                            <th className="py-3 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Loan Type</th>
                                            <th className="py-3 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Amount</th>
                                            <th className="py-3 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Risk Score</th>
                                            <th className="py-3 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                                            <th className="py-3 px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {recentApps.map((app) => (
                                            <tr key={app.id} className="hover:bg-gray-50/60 transition-colors">
                                                <td className="py-4 px-4">
                                                    <div className="font-bold text-gray-900 text-sm">{app.company}</div>
                                                    <div className="text-[11px] text-gray-400 font-mono">{app.id}</div>
                                                </td>
                                                <td className="py-4 px-4 text-sm font-medium text-gray-700">{app.type || 'Working Capital'}</td>
                                                <td className="py-4 px-4 font-black text-gray-900 text-sm">{app.amount}</td>
                                                <td className="py-4 px-4">
                                                    <span className={`font-black text-sm ${app.score >= 75 ? 'text-emerald-600' : app.score >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                                                        {app.score}/100
                                                    </span>
                                                </td>
                                                <td className="py-4 px-4 text-xs text-gray-500 font-medium">
                                                    {app.createdAt ? new Date(app.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                                                </td>
                                                <td className="py-4 px-4">
                                                    <span className="flex items-center gap-1.5 text-xs font-bold text-gray-600">
                                                        {statusIcon(app.status)} {statusLabel(app.status)}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
