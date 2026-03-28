'use client';

import {
    MagnifyingGlass,
    WarningCircle,
    CheckCircle,
    XCircle,
    Clock,
    CaretRight,
    Trash
} from '@phosphor-icons/react';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

// Removed static applications favoring dynamic data exclusively.

export default function MyApplicationsPage() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [applications, setApplications] = useState<any[]>([]);
    
    useEffect(() => {
        // Find current logged in user (company)
        const sessionStr = localStorage.getItem('finlens_custom_session');
        let orgName = '';
        let orgRev = '';
        if (sessionStr) {
            const user = JSON.parse(sessionStr);
            if (user.role === 'user' && user.orgName) {
                orgName = user.orgName;
                orgRev = user.annualRevenue;
            }
        }

        // Get applications
        const localApps = JSON.parse(localStorage.getItem('finlens_applications') || '[]');
        
        // Map local apps to table's shape
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const mappedLocalApps = localApps.map((app: any) => {
            let appScore = app.score;
            
            return {
                id: app.id,
                type: app.type || 'Working Capital Loan',
                date: new Date(app.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                amount: app.amount,
                revenue: app.revenue || orgRev || '₹12.5 Cr',
                score: appScore,
                status: app.status,
                company: app.company || orgName || 'Your Company',
                bankName: app.bankName || 'Not Specified'
            };
        });

        let combinedApps = [...mappedLocalApps];

        // If a real custom session exists, filter it strictly to this user's applications
        if (orgName) {
            combinedApps = combinedApps.filter(a => a.company === orgName || !a.company);
        }

        // Sort by newest first
        combinedApps.sort((a, b) => {
            const dateA = localApps.find((la: any) => la.id === a.id)?.createdAt || 0;
            const dateB = localApps.find((la: any) => la.id === b.id)?.createdAt || 0;
            return new Date(dateB).getTime() - new Date(dateA).getTime();
        });

        setApplications(combinedApps);
    }, []);

    const handleDeleteApplication = (id: string) => {
        if (!confirm('Are you sure you want to delete this application? This action cannot be undone.')) return;

        // Remove from local state
        setApplications(prev => prev.filter(app => app.id !== id));

        // Remove from localStorage
        const appsStr = localStorage.getItem('finlens_applications');
        if (appsStr) {
            try {
                let localApps = JSON.parse(appsStr);
                localApps = localApps.filter((app: any) => app.id !== id);
                localStorage.setItem('finlens_applications', JSON.stringify(localApps));
            } catch (e) {
                console.error(e);
            }
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">My Applications</h1>
                    <p className="text-gray-500 font-medium">Track the status of your submitted loan requests.</p>
                </div>
                <div className="relative">
                    <MagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                    <input
                        type="text"
                        placeholder="Search applications..."
                        className="pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-biz-green/40 shadow-sm w-full md:w-64 transition-all"
                    />
                </div>
            </header>

            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Application ID</th>
                                <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Type / Date</th>
                                <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Target Bank</th>
                                <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Requested</th>
                                <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">Risk Score</th>
                                <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="py-4 px-6"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {applications.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="py-8 text-center text-gray-500 font-medium">
                                        No applications found. Apply for a loan to get started.
                                    </td>
                                </tr>
                            ) : (
                                applications.map((app) => (
                                    <tr key={app.id} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="py-5 px-6">
                                            <span className="font-bold text-biz-black font-mono text-sm">{app.id}</span>
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="font-bold text-gray-900 mb-0.5 whitespace-nowrap">{app.type}</div>
                                            <div className="text-xs text-gray-500 font-medium">{app.date}</div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="font-bold text-gray-700">{app.bankName}</div>
                                        </td>

                                        <td className="py-5 px-6">
                                            <div className="font-black text-gray-900 whitespace-nowrap">{app.amount}</div>
                                            <div className="text-xs text-gray-500 font-medium">Rev: {app.revenue}</div>
                                        </td>
                                        <td className="py-5 px-6 text-center">
                                            {app.score ? (
                                                <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 font-black text-sm relative">
                                                    <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 36 36">
                                                        <path
                                                            className={cn("stroke-current fill-none", app.score >= 70 ? "text-success-500" : app.score >= 50 ? "text-warning-500" : "text-danger-500")}
                                                            strokeWidth="3"
                                                            strokeDasharray={`${app.score}, 100`}
                                                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                                        />
                                                    </svg>
                                                    {app.score}
                                                </div>
                                            ) : (
                                                <span className="text-xs text-gray-400 font-medium italic">Pending</span>
                                            )}
                                        </td>
                                        <td className="py-5 px-6">
                                            {app.status === 'review' && (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-warning-50 text-warning-700 text-xs font-bold border border-warning-100">
                                                    <Clock weight="fill" /> Under Review
                                                </span>
                                            )}
                                            {app.status === 'approved' && (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success-50 text-success-700 text-xs font-bold border border-success-100">
                                                    <CheckCircle weight="fill" /> Approved
                                                </span>
                                            )}
                                            {app.status === 'rejected' && (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-danger-50 text-danger-700 text-xs font-bold border border-danger-100">
                                                    <XCircle weight="fill" /> Rejected
                                                </span>
                                            )}
                                            {app.status === 'info_requested' && (
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-50 text-brand-700 text-xs font-bold border border-brand-100">
                                                    <WarningCircle weight="fill" /> Info Requested
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-5 px-6 text-right flex items-center justify-end gap-2">
                                            <button
                                                onClick={() => handleDeleteApplication(app.id)}
                                                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white border border-gray-200 text-gray-400 hover:text-danger-500 hover:border-danger-500 shadow-sm transition-all hover:bg-danger-50"
                                                title="Delete Application"
                                            >
                                                <Trash weight="bold" />
                                            </button>
                                            <Link
                                                href={`/user/applications/${app.id}`}
                                                className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white border border-gray-200 text-gray-400 hover:text-biz-black hover:border-biz-black shadow-sm transition-all group-hover:bg-biz-black group-hover:text-white"
                                            >
                                                <CaretRight weight="bold" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
