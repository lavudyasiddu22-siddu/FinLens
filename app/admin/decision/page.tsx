'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Gavel, Files, ArrowRight } from '@phosphor-icons/react';
import Link from 'next/link';

export default function LoanDecisionLandingPage() {
    const router = useRouter();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [pendingApps, setPendingApps] = useState<any[]>([]);
    const [adminBank, setAdminBank] = useState('All Banks');
    const [loading, setLoading] = useState(true);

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

        const allApps = JSON.parse(localStorage.getItem('finlens_applications') || '[]');
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let filtered: any[] = allApps;
        if (bankName !== 'All Banks') {
            filtered = allApps.filter((a: any) => a.bankName === bankName);
        }

        // Sort pending/review ones first, then by newest
        filtered.sort((a: any, b: any) => {
            const statusOrder: Record<string, number> = { review: 0, info_requested: 1, approved: 2, rejected: 3 };
            const sa = statusOrder[a.status] ?? 5;
            const sb = statusOrder[b.status] ?? 5;
            if (sa !== sb) return sa - sb;
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });

        setPendingApps(filtered);
        setLoading(false);

        // Auto-redirect if there is exactly one pending application
        if (filtered.length === 1) {
            router.replace(`/admin/decision/${filtered[0].id}`);
        }
    }, [router]);

    const getStatusBadge = (status: string) => {
        if (status === 'review') return <span className="px-2 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded-lg border border-amber-100">Under Review</span>;
        if (status === 'approved') return <span className="px-2 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-lg border border-emerald-100">Approved</span>;
        if (status === 'rejected') return <span className="px-2 py-1 bg-red-50 text-red-700 text-xs font-bold rounded-lg border border-red-100">Rejected</span>;
        if (status === 'info_requested') return <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-lg border border-blue-100">Info Requested</span>;
        return <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded-lg">Pending</span>;
    };

    if (loading) {
        return <div className="p-8 text-center text-gray-500">Loading...</div>;
    }

    if (pendingApps.length === 0) {
        return (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-2xl mx-auto">
                <header className="mb-8">
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Loan Decision Panel</h1>
                    <p className="text-gray-500 font-medium">No applications found for <span className="text-biz-green font-bold">{adminBank}</span>.</p>
                </header>
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-12 text-center">
                    <Gavel className="text-6xl text-gray-300 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-gray-700 mb-2">No Pending Applications</h2>
                    <p className="text-gray-500 text-sm mb-6">There are no applications routed to {adminBank} yet.</p>
                    <Link href="/admin/applications" className="inline-flex items-center gap-2 px-6 py-3 bg-biz-black text-white rounded-xl font-bold hover:bg-biz-black/80 transition-colors">
                        <Files weight="bold" /> View Applications
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-4xl mx-auto">
            <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2 flex items-center gap-3">
                        <Gavel weight="bold" className="text-biz-green" />
                        Loan Decision Panel
                    </h1>
                    <p className="text-gray-500 font-medium">Select an application to review — <span className="text-biz-green font-bold">{adminBank}</span></p>
                </div>
                <div className="text-sm font-bold text-gray-500 bg-white border border-gray-200 px-4 py-2 rounded-full shadow-sm">
                    {pendingApps.length} application{pendingApps.length !== 1 ? 's' : ''} found
                </div>
            </header>

            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden divide-y divide-gray-100">
                {pendingApps.map((app) => (
                    <div key={app.id} className="p-6 flex items-center justify-between gap-6 hover:bg-gray-50/70 transition-colors group">
                        <div className="flex items-center gap-4 flex-1 min-w-0">
                            <div className={`w-12 h-12 rounded-xl shrink-0 flex items-center justify-center font-black text-lg ${app.score >= 75 ? 'bg-emerald-50 text-emerald-600' : app.score >= 50 ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'}`}>
                                {app.score}
                            </div>
                            <div className="min-w-0">
                                <h3 className="font-bold text-gray-900 truncate">{app.company}</h3>
                                <p className="text-xs font-medium text-gray-500 truncate">{app.type || 'Loan'} • {app.amount} • {app.bankName}</p>
                                <p className="text-[11px] text-gray-400 mt-0.5">{app.createdAt ? new Date(app.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Date N/A'}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                            {getStatusBadge(app.status)}
                            <Link
                                href={`/admin/decision/${app.id}`}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-biz-black text-white text-xs font-bold hover:bg-biz-black/80 transition-all shadow-sm"
                            >
                                Review <ArrowRight weight="bold" />
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
