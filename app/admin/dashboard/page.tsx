'use client';
import { useState, useEffect } from 'react';
import {
    Files,
    CheckCircle,
    XCircle,
    ShieldCheck,
    TrendUp,
    Users,
    Lightning,
    Clock
} from '@phosphor-icons/react';



export default function AdminDashboardPage() {
    const [stats, setStats] = useState({ total: 0, approved: 0, rejected: 0, underReview: 0 });
    const [adminBank, setAdminBank] = useState('All Banks');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [recentApps, setRecentApps] = useState<any[]>([]);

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

        const localApps = JSON.parse(localStorage.getItem('finlens_applications') || '[]');
        let combinedApps = [...localApps];

        if (bankName !== 'All Banks') {
            combinedApps = combinedApps.filter(app => app.bankName === bankName);
        }

        const total = combinedApps.length;
        const approved = combinedApps.filter(a => a.status === 'approved').length;
        const rejected = combinedApps.filter(a => a.status === 'rejected').length;
        const underReview = combinedApps.filter(a => a.status === 'review').length;

        setStats({ total, approved, rejected, underReview });
        setRecentApps(combinedApps.slice(-3).reverse());
    }, []);
    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="mb-8">
                <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Credit Officer Dashboard</h1>
                <p className="text-gray-500 font-medium">Platform overview and high-level risk analytics for <span className="text-biz-green font-bold">{adminBank}</span>.</p>
            </header>

            {/* Top Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm relative overflow-hidden group hover:border-biz-black transition-colors">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                        <Files weight="fill" className="text-6xl text-biz-black" />
                    </div>
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 rounded-lg bg-gray-50 text-gray-700 flex items-center justify-center">
                            <Files weight="duotone" />
                        </div>
                        <span className="font-bold text-gray-500 text-sm">Total Applications</span>
                    </div>
                    <div className="text-3xl font-black text-gray-900">{stats.total}</div>
                    <div className="mt-2 text-xs font-bold text-success-600 flex items-center gap-1">
                        <TrendUp weight="bold" /> Tracking live
                    </div>
                </div>

                <div className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm relative overflow-hidden group hover:border-success-300 transition-colors">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                        <CheckCircle weight="fill" className="text-6xl text-success-600" />
                    </div>
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 rounded-lg bg-success-50 text-success-600 flex items-center justify-center">
                            <CheckCircle weight="duotone" />
                        </div>
                        <span className="font-bold text-gray-500 text-sm">Approved Loans</span>
                    </div>
                    <div className="text-3xl font-black text-gray-900">{stats.approved}</div>
                    <div className="mt-2 text-xs font-bold text-gray-400">
                      {stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0}% approval rate
                    </div>
                </div>

                <div className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm relative overflow-hidden group hover:border-danger-300 transition-colors">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                        <XCircle weight="fill" className="text-6xl text-danger-600" />
                    </div>
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 rounded-lg bg-danger-50 text-danger-600 flex items-center justify-center">
                            <XCircle weight="duotone" />
                        </div>
                        <span className="font-bold text-gray-500 text-sm">Rejected Loans</span>
                    </div>
                    <div className="text-3xl font-black text-gray-900">{stats.rejected}</div>
                    <div className="mt-2 text-xs font-bold text-gray-400">
                      {stats.total > 0 ? Math.round((stats.rejected / stats.total) * 100) : 0}% rejection rate
                    </div>
                </div>

                <div className="p-6 rounded-3xl bg-white border border-gray-100 shadow-sm relative overflow-hidden group hover:border-warning-300 transition-colors">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                        <Clock weight="fill" className="text-6xl text-warning-600" />
                    </div>
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 rounded-lg bg-warning-50 text-warning-600 flex items-center justify-center">
                            <Clock weight="duotone" />
                        </div>
                        <span className="font-bold text-gray-500 text-sm">Under Review</span>
                    </div>
                    <div className="text-3xl font-black text-gray-900">{stats.underReview}</div>
                    <div className="mt-2 text-xs font-bold text-warning-600">
                        Awaiting your decision
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                {/* Risk Distribution Chart (Mock) */}
                <div className="p-6 rounded-[2rem] bg-white border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-gray-900">Risk Distribution</h2>
                        <button className="text-xs font-bold text-gray-500 hover:text-gray-900">This Month</button>
                    </div>

                    <div className="h-64 flex items-end gap-2 pb-4 border-b border-gray-100">
                        {/* Mock bars */}
                        <div className="flex-1 flex flex-col items-center gap-2 group">
                            <div className="w-full bg-success-200 group-hover:bg-success-300 transition-colors rounded-t-xl" style={{ height: '30%' }}></div>
                            <span className="text-[10px] font-bold text-gray-400">A (90+)</span>
                        </div>
                        <div className="flex-1 flex flex-col items-center gap-2 group">
                            <div className="w-full bg-success-400 group-hover:bg-success-500 transition-colors rounded-t-xl" style={{ height: '60%' }}></div>
                            <span className="text-[10px] font-bold text-gray-400">B (75+)</span>
                        </div>
                        <div className="flex-1 flex flex-col items-center gap-2 group">
                            <div className="w-full bg-warning-400 group-hover:bg-warning-500 transition-colors rounded-t-xl" style={{ height: '100%' }}></div>
                            <span className="text-[10px] font-bold text-gray-400">C (50+)</span>
                        </div>
                        <div className="flex-1 flex flex-col items-center gap-2 group">
                            <div className="w-full bg-danger-400 group-hover:bg-danger-500 transition-colors rounded-t-xl" style={{ height: '40%' }}></div>
                            <span className="text-[10px] font-bold text-gray-400">D (&lt;50)</span>
                        </div>
                    </div>
                    <div className="mt-4 flex items-center justify-center gap-6">
                        <div className="flex items-center gap-2 text-xs font-bold text-gray-600"><div className="w-3 h-3 rounded-full bg-success-400"></div> Low Risk</div>
                        <div className="flex items-center gap-2 text-xs font-bold text-gray-600"><div className="w-3 h-3 rounded-full bg-warning-400"></div> Medium Risk</div>
                        <div className="flex items-center gap-2 text-xs font-bold text-gray-600"><div className="w-3 h-3 rounded-full bg-danger-400"></div> High Risk</div>
                    </div>
                </div>

                {/* System Activity */}
                <div className="p-6 rounded-[2rem] bg-gray-50 border border-gray-100 shadow-sm flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                            <Lightning weight="bold" className="text-brand-600" />
                            Live AI Processing
                        </h2>
                        <div className="flex items-center gap-2 px-3 py-1 bg-white rounded-full border border-gray-200">
                            <div className="w-2 h-2 rounded-full bg-success-500 animate-pulse"></div>
                            <span className="text-xs font-bold text-gray-600">Active</span>
                        </div>
                    </div>

                    <div className="flex-1 space-y-4 relative before:absolute before:inset-y-0 before:left-[19px] before:w-[2px] before:bg-gray-200">
                        {recentApps.length === 0 ? (
                            <div className="text-sm text-gray-500 font-medium p-4 text-center">No recent activity detected.</div>
                        ) : (
                            recentApps.map((app, index) => (
                                <div key={index} className="relative flex gap-4">
                                    <div className="w-10 h-10 rounded-full bg-white border border-gray-200 text-brand-600 shadow-sm flex items-center justify-center shrink-0 z-10">
                                        {app.status === 'review' ? <Users weight="fill" className="text-lg" /> : app.status === 'approved' ? <ShieldCheck weight="fill" className="text-lg text-success-600" /> : <Files weight="fill" className="text-lg text-warning-600" />}
                                    </div>
                                    <div className="pt-2">
                                        <p className="text-sm font-bold text-gray-900 leading-none mb-1">
                                            {app.status === 'review' ? `New Application - ${app.company}` : app.status === 'approved' ? `Approved Application - ${app.company}` : `Rejected Application - ${app.company}`}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {app.status === 'review' ? `Initiating background checks for ${app.amount}` : `Decision made based on risk score ${app.score}`}
                                        </p>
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
