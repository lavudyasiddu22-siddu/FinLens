'use client';

import { 
    BellRinging, 
    CheckCircle, 
    WarningCircle, 
    Info, 
    Clock,
    FileText,
    ChatCircleText,
    Trash
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';

export default function UserNotificationsPage() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [notifs, setNotifs] = useState<any[]>([]);

    const [activeAppId, setActiveAppId] = useState<string | null>(null);

    useEffect(() => {
        try {
            const activeId = localStorage.getItem('finlens_active_application_id');
            setActiveAppId(activeId);
            
            const sessionStr = localStorage.getItem('finlens_custom_session');
            let orgName = '';
            if (sessionStr) {
                const parsedSess = JSON.parse(sessionStr);
                if (parsedSess.orgName) orgName = parsedSess.orgName;
            }

            const appsStr = localStorage.getItem('finlens_applications');
            let latestApp = null;
            if (appsStr) {
                const apps = JSON.parse(appsStr);
                const ownApps = apps.filter((a: any) => (orgName && a.company === orgName) || !a.company);
                const sorted = ownApps.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
                if (activeId) {
                    latestApp = sorted.find((a: any) => a.id === activeId) || sorted[0];
                } else if (sorted.length > 0) {
                    latestApp = sorted[0];
                }
            }

            const appNotifKey = latestApp ? `finlens_notifications_${latestApp.id}` : 'finlens_notifications_default';
            const stored = localStorage.getItem(appNotifKey);

            if (stored) {
                const parsed = JSON.parse(stored);
                parsed.sort((a: any, b: any) => parseInt(b.id) - parseInt(a.id));
                setNotifs(parsed);
            } else if (latestApp) {
                const companyName = latestApp.company || orgName || 'Your Company';
                const bankName = latestApp.bankName || 'our banking partner';
                
                const generated = [
                    {
                        id: Date.now() + 1,
                        title: 'Application Received',
                        message: `Your application for ${companyName} has been received and routed to ${bankName}.`,
                        type: 'success',
                        read: false,
                        icon: 'CheckCircle',
                        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                    },
                    {
                        id: Date.now() + 2,
                        title: 'AI Analysis Started',
                        message: 'FinLens AI has started analyzing your uploaded documents for compliance.',
                        type: 'info',
                        read: false,
                        icon: 'Info',
                        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                    }
                ];
                if (latestApp.score && latestApp.score < 50) {
                     generated.push({
                         id: Date.now() + 3,
                         title: 'Risk Profile Alert',
                         message: `Your application's risk profile is elevated. Additional documents may be requested by ${bankName}.`,
                         type: 'warning',
                         read: false,
                         icon: 'WarningCircle',
                         date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                         time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                     });
                }
                localStorage.setItem(appNotifKey, JSON.stringify(generated));
                setNotifs(generated);
            } else {
                setNotifs([
                    {
                        id: 1,
                        title: 'Welcome to FinLens',
                        message: 'Ensure your profile info is fully updated to improve loan chances.',
                        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                        type: 'info',
                        icon: 'Info',
                        read: false
                    }
                ]);
            }
        } catch (e) {
            console.error(e);
        }
    }, []);

    const markAllRead = () => {
        const updated = notifs.map(n => ({ ...n, read: true }));
        setNotifs(updated);
        const appNotifKey = activeAppId ? `finlens_notifications_${activeAppId}` : 'finlens_notifications_default';
        localStorage.setItem(appNotifKey, JSON.stringify(updated));
    };

    const handleDeleteNotification = (id: number) => {
        const updated = notifs.filter((n: any) => n.id !== id && n !== id);
        setNotifs(updated);
        const appNotifKey = activeAppId ? `finlens_notifications_${activeAppId}` : 'finlens_notifications_default';
        localStorage.setItem(appNotifKey, JSON.stringify(updated));
    };

    const handleClearAllNotifications = () => {
        setNotifs([]);
        const appNotifKey = activeAppId ? `finlens_notifications_${activeAppId}` : 'finlens_notifications_default';
        localStorage.setItem(appNotifKey, JSON.stringify([]));
    };

    const unreadCount = notifs.filter(n => !n.read).length;

    const getIcon = (type: string, iconStr: string) => {
        if (iconStr === 'CheckCircle' || type === 'success') return CheckCircle;
        if (iconStr === 'WarningCircle' || type === 'warning') return WarningCircle;
        if (iconStr === 'FileText') return FileText;
        if (iconStr === 'ChatCircleText') return ChatCircleText;
        if (iconStr === 'Clock') return Clock;
        if (iconStr === 'BellRinging') return BellRinging;
        return Info;
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-4xl mx-auto">
            <header className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2 flex items-center gap-3">
                        Notifications
                        {unreadCount > 0 && (
                            <span className="bg-biz-green text-white text-sm px-3 py-1 rounded-full font-bold shadow-sm">
                                {unreadCount} New
                            </span>
                        )}
                    </h1>
                    <p className="text-gray-500 font-medium">Activity and alerts regarding your loan applications.</p>
                </div>
                <div className="flex items-center gap-3">
                    {notifs.length > 0 && (
                        <button 
                            onClick={handleClearAllNotifications}
                            className="text-sm font-bold text-gray-500 hover:text-danger-600 transition-colors bg-white px-4 py-2 rounded-xl border border-gray-200 shadow-sm"
                        >
                            Clear All
                        </button>
                    )}
                    {unreadCount > 0 && (
                        <button 
                            onClick={markAllRead}
                            className="text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors bg-white px-4 py-2 rounded-xl border border-gray-200 shadow-sm"
                        >
                            Mark all as read
                        </button>
                    )}
                </div>
            </header>

            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden divide-y divide-gray-100">
                {notifs.length === 0 ? (
                    <div className="p-10 text-center text-gray-500 italic">No notifications found.</div>
                ) : (
                    notifs.map((notification) => {
                        const Icon = getIcon(notification.type, notification.icon);
                        return (
                            <div 
                                key={notification.id} 
                                className={cn(
                                    "p-6 flex items-start gap-4 transition-colors hover:bg-gray-50 group",
                                    !notification.read ? "bg-green-50/40" : ""
                                )}
                            >
                                <div className={cn(
                                    "w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-sm relative",
                                    notification.type === 'success' && "bg-emerald-50 text-emerald-600",
                                    notification.type === 'warning' && "bg-amber-50 text-amber-600",
                                    notification.type === 'info' && "bg-blue-50 text-blue-600",
                                    (!notification.type || notification.type === 'default') && "bg-gray-100 text-gray-600"
                                )}>
                                    <Icon weight="fill" className="text-2xl" />
                                    {!notification.read && (
                                        <span className="absolute top-0 right-0 w-3 h-3 bg-biz-green rounded-full border-2 border-white"></span>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-4 mb-1">
                                        <h3 className={cn("text-base font-bold truncate", !notification.read ? "text-gray-900" : "text-gray-700")}>
                                            {notification.title}
                                        </h3>
                                        {notification.date && notification.time && (
                                            <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-md truncate whitespace-nowrap">
                                                {notification.date} &bull; {notification.time}
                                            </span>
                                        )}
                                        {notification.time && !notification.date && (
                                            <span className="text-[10px] font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded-md truncate whitespace-nowrap">
                                                <Clock weight="bold" /> {notification.time}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-gray-500 text-sm leading-relaxed">{notification.message}</p>
                                </div>
                                <button 
                                    onClick={() => handleDeleteNotification(notification.id)}
                                    className="p-2 text-gray-300 hover:text-danger-500 hover:bg-danger-50 rounded-lg transition-all ml-2 shrink-0 self-center"
                                    title="Delete notification"
                                >
                                    <Trash weight="bold" className="text-lg" />
                                </button>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
