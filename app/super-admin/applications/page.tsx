'use client';

import { useState, useEffect } from 'react';
import { Files, MagnifyingGlass, Funnel, Bank, Buildings, Trash } from '@phosphor-icons/react';

export default function SuperAdminApplicationsPage() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [applications, setApplications] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');

    const loadApplications = () => {
        const appsStr = localStorage.getItem('finlens_applications');
        const usersStr = localStorage.getItem('finlens_custom_users');
        
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let users: any[] = [];
        if (usersStr) { try { users = JSON.parse(usersStr); } catch (e) {} }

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

        if (appsStr) {
            try {
                const apps = JSON.parse(appsStr);
                
                // Filter by active ecosystem entities
                const activeApps = apps.filter((a: any) => {
                    const isCompanyActive = a.company ? activeCompaniesSet.has(a.company) : false;
                    const isBankActive = a.bankName ? activeBanksSet.has(a.bankName) : false;
                    return isCompanyActive && isBankActive;
                });

                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                activeApps.sort((a: any, b: any) => new Date(b.createdAt || b.date || 0).getTime() - new Date(a.createdAt || a.date || 0).getTime());
                setApplications(activeApps);
            } catch(e) {}
        } else {
            setApplications([]);
        }
    };

    useEffect(() => {
        loadApplications();
    }, []);

    const handleDeleteApplication = (appId: string, companyName: string) => {
        if (!window.confirm(`CRITICAL WARNING: Are you sure you want to permanently delete application ${appId} from ${companyName}? The company will be notified that their application has been declined and removed.`)) return;

        const appsStr = localStorage.getItem('finlens_applications');
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let apps: any[] = [];
        if (appsStr) { try { apps = JSON.parse(appsStr); } catch(e){} }

        // Remove the application from the database
        apps = apps.filter(a => a.id !== appId);
        localStorage.setItem('finlens_applications', JSON.stringify(apps));

        // Push a decline notification to the company's notification feed
        // The company dashboard reads notifications from `finlens_notifications_${appId}`
        const declineNotification = {
            id: Date.now(),
            title: '⛔ Application Declined & Removed',
            message: `Your application ${appId} has been permanently declined and deleted from the FinLens platform by the Super Admin. Please contact support if you believe this is an error.`,
            type: 'error',
            read: false,
            date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        };

        // Save to the app-specific notification key
        const appNotifKey = `finlens_notifications_${appId}`;
        const existingNotifs = JSON.parse(localStorage.getItem(appNotifKey) || '[]');
        existingNotifs.unshift(declineNotification);
        localStorage.setItem(appNotifKey, JSON.stringify(existingNotifs));

        // Also save to the global notification feed that the company dashboard reads
        const globalNotifs = JSON.parse(localStorage.getItem('finlens_notifications') || '[]');
        globalNotifs.unshift(declineNotification);
        localStorage.setItem('finlens_notifications', JSON.stringify(globalNotifs));

        // Reload the table
        loadApplications();
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filteredApps = applications.filter((a: any) => 
        (a.id && a.id.toLowerCase().includes(searchQuery.toLowerCase())) || 
        (a.company && a.company.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (a.bankName && a.bankName.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-7xl mx-auto">
            <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Global Applications</h1>
                    <p className="text-gray-500 font-medium">Master overview of all financial workflows traversing the FinLens Engine.</p>
                </div>
                <div className="flex gap-3 items-center">
                    <div className="relative">
                        <MagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Find by ID, Company or Bank..."
                            className="pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-full text-sm font-bold focus:outline-none focus:ring-2 focus:ring-biz-green/40 shadow-sm w-48 lg:w-72 transition-all"
                        />
                    </div>
                    <button className="bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 px-6 py-3 rounded-full font-bold transition-colors shadow-sm flex items-center gap-2 text-sm whitespace-nowrap">
                        <Funnel weight="bold" />
                        Filter Logs
                    </button>
                </div>
            </header>

            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden min-h-[400px]">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">App ID & Status</th>
                                <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Borrowing Entity</th>
                                <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Target Node (Bank)</th>
                                <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Requested Volume</th>
                                <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Submitted</th>
                                <th className="py-5 px-6"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredApps.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="py-12 text-center text-gray-500 font-bold text-sm">
                                        No active applications found in the system database.
                                    </td>
                                </tr>
                            ) : (
                                filteredApps.map((app, index) => (
                                    <tr key={app.id || index} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="py-5 px-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center font-bold text-sm shrink-0 border border-gray-200 text-gray-600 shadow-inner">
                                                    <Files weight="duotone" className="text-xl" />
                                                </div>
                                                <div>
                                                    <div className="font-bold text-gray-900 text-xs tracking-wider font-mono">{app.id || `APP-${1000 + index}`}</div>
                                                    <div className={`text-[10px] mt-1 font-bold uppercase tracking-wider inline-flex px-2 py-0.5 rounded border 
                                                        ${(app.status || '').toLowerCase() === 'approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 
                                                        (app.status || '').toLowerCase() === 'rejected' ? 'bg-red-50 text-red-700 border-red-200' : 
                                                        'bg-amber-50 text-amber-700 border-amber-200'}`}
                                                    >
                                                        {app.status || 'Processing'}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="flex items-center gap-2 text-sm font-bold text-biz-black">
                                                <Buildings className="text-gray-400" />
                                                {app.company || 'Unknown Corp'}
                                            </div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="flex items-center gap-2 text-sm font-bold text-gray-700">
                                                <Bank className="text-gray-400" />
                                                {app.bankName || 'Orphaned'}
                                            </div>
                                        </td>
                                        <td className="py-5 px-6 text-right font-black text-gray-700">
                                            {app.amount || '₹ ---'}
                                        </td>
                                        <td className="py-5 px-6 text-right text-xs font-bold text-gray-400">
                                            {app.createdAt ? new Date(app.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 
                                             app.date ? new Date(app.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Unknown'}
                                        </td>
                                        <td className="py-5 px-6 text-right">
                                            <button 
                                                onClick={() => handleDeleteApplication(app.id || `APP-${1000 + index}`, app.company || 'Unknown Corp')}
                                                className="p-2 rounded-xl text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                                title={`Delete application ${app.id}`}
                                            >
                                                <Trash weight="bold" className="text-xl" />
                                            </button>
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
