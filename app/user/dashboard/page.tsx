'use client';

import {
    Lightning,
    CheckCircle,
    Clock,
    WarningCircle,
    TrendUp,
    ShieldCheck,
    BellRinging,
    FileText,
    FilePdf,
    FileXls,
    Trash
} from '@phosphor-icons/react';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function UserDashboardPage() {
    const [stats, setStats] = useState({
        activeCount: 0,
        averageScore: 0,
        totalRequestedStr: '₹0'
    });
    const [companyInfo, setCompanyInfo] = useState({
        name: 'Loading...',
        industry: '',
        location: '',
        years: '',
        revenue: '',
        employees: ''
    });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [recentApplications, setRecentApplications] = useState<any[]>([]);
    const [activeAppId, setActiveAppId] = useState<string | null>(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [uploadedDocs, setUploadedDocs] = useState<any[]>([]);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [notifications, setNotifications] = useState<any[]>([]);
    const [notificationsCount, setNotificationsCount] = useState(0);

    useEffect(() => {
        const sessionStr = localStorage.getItem('finlens_custom_session');
        let orgName = '';
        let parsedSess: any = {};
        if (sessionStr) {
            try {
                parsedSess = JSON.parse(sessionStr);
                if (parsedSess.orgName) orgName = parsedSess.orgName;
            } catch (e) {
                console.error("Session parse error", e);
            }
        }

        const appsStr = localStorage.getItem('finlens_applications');
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let apps: any[] = [];
        if (appsStr) {
            try {
                apps = JSON.parse(appsStr);
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                apps = apps.filter((a: any) => (orgName && a.company === orgName) || !a.company);
            } catch (e) {
                console.error("Apps parse error", e);
            }
        }

        // Set recent applications
        const sortedApps = [...apps].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setRecentApplications(sortedApps.slice(0, 3));

        const activeIdStr = localStorage.getItem('finlens_active_application_id');
        let latestApp = sortedApps[0];
        if (activeIdStr) {
            const foundApp = sortedApps.find(a => a.id === activeIdStr);
            if (foundApp) {
                latestApp = foundApp;
            }
        }
        
        if (latestApp) {
            setActiveAppId(latestApp.id);
            if (!activeIdStr) {
                localStorage.setItem('finlens_active_application_id', latestApp.id);
            }
        }

        setCompanyInfo({
            name: orgName || latestApp?.company || 'N/A',
            industry: parsedSess.industryType || latestApp?.industry || 'N/A',
            location: parsedSess.businessLocation || parsedSess.address || 'N/A',
            years: parsedSess.yearsOfOperation || 'N/A',
            revenue: parsedSess.annualRevenue || latestApp?.revenue || 'N/A',
            employees: parsedSess.numberOfEmployees || 'N/A'
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const activeApps = apps.filter((a: any) => a.status === 'review');
        
        // Exact Risk Score of the specifically selected application
        let exactScore = latestApp ? (latestApp.score || 0) : 0;

        // Simple formatting for total Requested based on the selected app
        let formattedTotal = '₹0';
        if (latestApp && latestApp.amount) {
            formattedTotal = latestApp.amount;
        }

        setStats({
            activeCount: activeApps.length,
            averageScore: exactScore,
            totalRequestedStr: formattedTotal
        });

        // Set Uploaded Docs from the latest app
        if (latestApp && latestApp.documents) {
            const docs = [];
            if (latestApp.documents.pdf) {
                const pdfName = typeof latestApp.documents.pdf === 'string' ? latestApp.documents.pdf : latestApp.documents.pdf.name;
                docs.push({ name: pdfName, type: 'pdf', date: new Date(latestApp.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) });
            }
            if (latestApp.documents.excel) {
                const xlName = typeof latestApp.documents.excel === 'string' ? latestApp.documents.excel : latestApp.documents.excel.name;
                docs.push({ name: xlName, type: 'excel', date: new Date(latestApp.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) });
            }
            setUploadedDocs(docs);
        }

        let notifs = [];
        const appNotifKey = latestApp ? `finlens_notifications_${latestApp.id}` : 'finlens_notifications_default';
        const savedNotifs = localStorage.getItem(appNotifKey);

        if (savedNotifs) {
            notifs = JSON.parse(savedNotifs);
        } else if (latestApp) {
            const companyName = latestApp.company || orgName || 'Your Company';
            const bankName = latestApp.bankName || 'our banking partner';
            
            notifs = [
                {
                    id: Date.now() + 1,
                    title: 'Application Received',
                    message: `Your application for ${companyName} has been received and routed to ${bankName}.`,
                    type: 'success',
                    read: false,
                    date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                    time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                },
                {
                    id: Date.now() + 2,
                    title: 'AI Analysis Started',
                    message: 'FinLens AI has started analyzing your uploaded documents for compliance.',
                    type: 'info',
                    read: false,
                    date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                    time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                }
            ];
            if (latestApp.score && latestApp.score < 50) {
                 notifs.push({
                     id: Date.now() + 3,
                     title: 'Risk Profile Alert',
                     message: `Your application's risk profile is elevated. Additional documents may be requested by ${bankName}.`,
                     type: 'warning',
                     read: false,
                     date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                     time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                 });
            }
            localStorage.setItem(appNotifKey, JSON.stringify(notifs));
        }

        const unread = notifs.filter((n:any) => !n.read).length;
        setNotificationsCount(unread);
        setNotifications(notifs);

    }, []);

    const handleDeleteNotification = (id: number) => {
        const updated = notifications.filter((n: any) => n.id !== id && n !== id);
        setNotifications(updated);
        setNotificationsCount(updated.filter((n: any) => !n.read).length);
        if (activeAppId) {
            localStorage.setItem(`finlens_notifications_${activeAppId}`, JSON.stringify(updated));
        } else {
            localStorage.setItem('finlens_notifications_default', JSON.stringify(updated));
        }
    };

    const handleClearAllNotifications = () => {
        setNotifications([]);
        setNotificationsCount(0);
        if (activeAppId) {
            localStorage.setItem(`finlens_notifications_${activeAppId}`, JSON.stringify([]));
        } else {
            localStorage.setItem('finlens_notifications_default', JSON.stringify([]));
        }
    };
    // Check for Super Admin decline alerts from global notification feed
    const [declineAlerts, setDeclineAlerts] = useState<any[]>([]);
    useEffect(() => {
        const globalNotifs = JSON.parse(localStorage.getItem('finlens_notifications') || '[]');
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const declines = globalNotifs.filter((n: any) => n.type === 'error' && n.title && n.title.includes('Declined'));
        setDeclineAlerts(declines);
    }, []);

    const dismissDeclineAlert = (id: number) => {
        const globalNotifs = JSON.parse(localStorage.getItem('finlens_notifications') || '[]');
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const filtered = globalNotifs.filter((n: any) => n.id !== id);
        localStorage.setItem('finlens_notifications', JSON.stringify(filtered));
        setDeclineAlerts(prev => prev.filter(a => a.id !== id));
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="mb-8 flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Dashboard Summary</h1>
                    <p className="text-gray-500 font-medium font-sans">Welcome back, {companyInfo.name}. Here is your recent activity.</p>
                </div>
                <Link href="/user/overview" className="px-4 py-2 rounded-xl bg-white border border-gray-100 shadow-sm text-sm font-bold text-gray-600 hover:text-biz-green hover:border-biz-green/30 transition-all flex items-center gap-2">
                    <ShieldCheck weight="fill" className="text-biz-green" />
                    Company Overview
                </Link>
            </header>

            {/* Super Admin Decline Alert Banners */}
            {declineAlerts.map((alert) => (
                <div key={alert.id} className="p-4 bg-red-50 border-2 border-red-200 rounded-2xl flex items-start gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                        <WarningCircle weight="fill" className="text-red-500 text-xl" />
                    </div>
                    <div className="flex-1">
                        <h3 className="font-black text-red-800 text-sm">{alert.title}</h3>
                        <p className="text-xs text-red-700 mt-1 leading-relaxed">{alert.message}</p>
                        <p className="text-[10px] text-red-400 mt-2 font-bold">{alert.date} • {alert.time}</p>
                    </div>
                    <button 
                        onClick={() => dismissDeclineAlert(alert.id)} 
                        className="text-red-400 hover:text-red-600 text-xs font-bold bg-white px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 transition-colors shrink-0"
                    >
                        Dismiss
                    </button>
                </div>
            ))}

            {/* Top Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 rounded-[2rem] bg-white border border-gray-100 shadow-sm relative overflow-hidden group hover:border-brand-200 transition-colors">
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
                        <Lightning weight="fill" className="text-6xl text-brand-600" />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                                <FileText weight="duotone" className="text-xl" />
                            </div>
                            <span className="font-bold text-gray-700">Active Applications</span>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-4xl font-black text-gray-900">{stats.activeCount}</span>
                            <span className="text-sm font-medium text-warning-600 bg-warning-50 px-2 py-0.5 rounded-md">Under Review</span>
                        </div>
                    </div>
                </div>

                <div className="p-6 rounded-[2rem] bg-white border border-gray-100 shadow-sm relative overflow-hidden group hover:border-success-200 transition-colors">
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
                        <TrendUp weight="fill" className="text-6xl text-success-600" />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-success-50 text-success-600 flex items-center justify-center">
                                <ShieldCheck weight="duotone" className="text-xl" />
                            </div>
                            <span className="font-bold text-gray-700">Risk Score</span>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-4xl font-black text-gray-900">{stats.averageScore}</span>
                            <span className="text-sm font-bold text-gray-500">/ 100</span>
                        </div>
                        <p className="text-sm font-medium mt-2 flex items-center gap-1">
                            {stats.averageScore > 0 ? (
                                <>
                                    <CheckCircle weight="fill" className={stats.averageScore >= 70 ? 'text-success-600' : 'text-warning-600'} /> 
                                    <span className={stats.averageScore >= 70 ? 'text-success-600' : 'text-warning-600'}>
                                        {stats.averageScore >= 70 ? 'Low Risk' : 'Moderate/High Risk'}
                                    </span>
                                </>
                            ) : (
                                <span className="text-gray-400">Awaiting Data</span>
                            )}
                        </p>
                    </div>
                </div>

                <div className="p-6 rounded-[2rem] bg-white border border-gray-100 shadow-sm relative overflow-hidden group hover:border-biz-green/40 transition-colors">
                    <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:scale-110 transition-transform">
                        <Clock weight="fill" className="text-6xl text-biz-green" />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-gray-600">
                                    <path d="M12 2V6M12 18V22M6 12H2M22 12H18M19.07 4.93L16.24 7.76M7.76 16.24L4.93 19.07M19.07 19.07L16.24 16.24M7.76 7.76L4.93 4.93" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                            <span className="font-bold text-gray-700">Latest Requested</span>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <span className="text-4xl font-black text-gray-900">{stats.totalRequestedStr}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                {/* Company Profile Information */}
                <div className="p-6 rounded-[2rem] bg-white border border-gray-100 shadow-sm flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-brand-600">
                                    <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                Company Profile
                            </h2>
                            <Link href="/user/overview" className="text-xs font-bold text-brand-600 hover:text-brand-700 bg-brand-50 px-3 py-1.5 rounded-lg transition-colors">
                                View Full Profile
                            </Link>
                        </div>
                        <div className="grid grid-cols-2 gap-y-4 gap-x-6">
                            <div>
                                <p className="text-xs text-gray-500 font-bold mb-1">Company Name</p>
                                <p className="text-sm font-bold text-gray-900">{companyInfo.name}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 font-bold mb-1">Industry Type</p>
                                <p className="text-sm font-bold text-gray-900">{companyInfo.industry}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 font-bold mb-1">Business Location</p>
                                <p className="text-sm font-bold text-gray-900">{companyInfo.location}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 font-bold mb-1">Years of Operation</p>
                                <p className="text-sm font-bold text-gray-900">{companyInfo.years}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 font-bold mb-1">Annual Revenue</p>
                                <p className="text-sm font-bold text-gray-900">{companyInfo.revenue}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 font-bold mb-1">Employees</p>
                                <p className="text-sm font-bold text-gray-900">{companyInfo.employees}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Uploaded Documents List */}
                <div className="p-6 rounded-[2rem] bg-white border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                            <FileText weight="bold" className="text-biz-green" />
                            Uploaded Documents
                        </h2>
                        <Link href="/user/documents" className="text-sm font-bold text-biz-green hover:text-biz-green-hover">Manage</Link>
                    </div>
                    <ul className="space-y-3">
                        {uploadedDocs.length === 0 ? (
                            <li className="text-sm text-gray-500 italic p-3 text-center">No recent documents found.</li>
                        ) : (
                            uploadedDocs.map((doc, idx) => (
                                <li key={idx} className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors border border-gray-50">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${doc.type === 'pdf' ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-600'}`}>
                                            {doc.type === 'pdf' ? <FilePdf weight="fill" /> : <FileXls weight="fill" />}
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-900">{doc.name}</p>
                                            <p className="text-xs font-medium text-gray-500">Uploaded on {doc.date}</p>
                                        </div>
                                    </div>
                                    <CheckCircle weight="fill" className="text-success-500 text-lg" />
                                </li>
                            ))
                        )}
                    </ul>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
                {/* Application Status */}
                <div className="lg:col-span-2 p-6 rounded-[2rem] bg-white border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-gray-900">Recent Applications</h2>
                        <Link href="/user/applications" className="text-sm font-bold text-biz-green hover:text-biz-green-hover">View All</Link>
                    </div>

                    <div className="space-y-4">
                        {recentApplications.length === 0 ? (
                            <div className="text-center py-6 text-gray-500 text-sm">No applications found.</div>
                        ) : (
                            recentApplications.map((app) => (
                                <div 
                                    key={app.id} 
                                    onClick={() => { 
                                        localStorage.setItem('finlens_active_application_id', app.id); 
                                        window.location.reload(); 
                                    }}
                                    className={`p-4 rounded-2xl border ${activeAppId === app.id ? 'border-biz-green bg-biz-green-light shadow-md ring-4 ring-biz-green/10' : 'border-gray-100 hover:bg-gray-50'} transition-all flex items-center justify-between cursor-pointer group`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${app.status === 'review' ? 'bg-amber-50 text-amber-600' : app.status === 'approved' ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-50 text-gray-600'}`}>
                                            {app.status === 'review' ? <Clock weight="fill" className="text-xl" /> : <CheckCircle weight="fill" className="text-xl" />}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-900">{app.type || 'Working Capital Loan'}</h4>
                                            <p className="text-xs font-medium text-gray-500">Submitted on {new Date(app.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-black text-gray-900">{app.amount}</div>
                                        <div className={`text-xs font-bold ${app.status === 'review' ? 'text-amber-600' : app.status === 'approved' ? 'text-emerald-600' : 'text-gray-600'}`}>
                                            {app.status === 'review' ? 'Under Review' : app.status === 'approved' ? 'Approved' : 'Pending'}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Notifications */}
                <div className="p-6 rounded-[2rem] bg-gray-50 border border-gray-100 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                            Notifications
                            {notificationsCount > 0 && (
                                <div className="w-5 h-5 rounded-full bg-danger-500 text-white text-[10px] flex items-center justify-center font-bold">{notificationsCount}</div>
                            )}
                        </h2>
                        {notifications.length > 0 && (
                            <button 
                                onClick={handleClearAllNotifications}
                                className="text-xs font-bold text-gray-500 hover:text-danger-600 transition-colors bg-white border border-gray-200 shadow-sm px-3 py-1.5 rounded-lg"
                            >
                                Clear All
                            </button>
                        )}
                    </div>

                    <div className="space-y-4 relative before:absolute before:inset-y-0 before:left-[15px] before:w-[2px] before:bg-gray-200">
                        {notifications.length === 0 ? (
                            <div className="text-sm text-gray-500 italic p-4 text-center">No notifications available.</div>
                        ) : (
                            notifications.map((n, i) => (
                                <div key={n.id || i} className="relative flex gap-4 group">
                                    <div className={`w-8 h-8 rounded-full border-4 border-gray-50 flex items-center justify-center shrink-0 z-10 ${n.type === 'success' ? 'bg-emerald-100 text-emerald-600' : n.type === 'warning' ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'}`}>
                                        {n.type === 'success' ? <CheckCircle weight="fill" className="text-sm" /> : n.type === 'warning' ? <WarningCircle weight="fill" className="text-sm" /> : <BellRinging weight="fill" className="text-sm" />}
                                    </div>
                                    <div className="pt-1 pb-4 flex-1 flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-0.5">
                                                <p className="text-sm font-bold text-gray-900">{n.title || 'Notification'}</p>
                                                {n.date && n.time && (
                                                    <span className="text-[10px] font-bold text-gray-400 bg-gray-200 px-2 py-0.5 rounded-md truncate">
                                                        {n.date} &bull; {n.time}
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs text-gray-500 mb-2 leading-relaxed pr-2">{n.message || 'You have a new alert.'}</p>
                                        </div>
                                        <button 
                                            onClick={() => handleDeleteNotification(n.id || i)}
                                            className="p-1.5 text-gray-300 hover:text-danger-500 hover:bg-danger-50 rounded-lg transition-all"
                                            title="Delete notification"
                                        >
                                            <Trash weight="bold" />
                                        </button>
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
