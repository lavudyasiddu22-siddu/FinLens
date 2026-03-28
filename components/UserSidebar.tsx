'use client';

import {
    House,
    PaperPlaneRight,
    Files,
    ChartBar,
    FolderOpen,
    ChatCircleText,
    Robot,
    BellRinging,
    UserGear,
    ShieldCheck
} from '@phosphor-icons/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { UserCircle, SignOut } from '@phosphor-icons/react';
import { useState, useEffect } from 'react';

const userNavItems = [
    { name: 'Dashboard', href: '/user/dashboard', icon: House },
    { name: 'Company Overview', href: '/user/overview', icon: ShieldCheck },
    { name: 'Apply for Loan', href: '/user/apply', icon: PaperPlaneRight },
    { name: 'My Applications', href: '/user/applications', icon: Files },
    { name: 'AI Risk Report', href: '/user/risk-report', icon: ChartBar },
    { name: 'Documents', href: '/user/documents', icon: FolderOpen },
    { name: 'Decision & Feedback', href: '/user/feedback', icon: ChatCircleText },
    { name: 'AI Assistant', href: '/user/assistant', icon: Robot },
    { name: 'Notifications', href: '/user/notifications', icon: BellRinging },
    { name: 'Profile', href: '/user/profile', icon: UserGear },
];

export function UserSidebar() {
    const pathname = usePathname();
    const [userOrg, setUserOrg] = useState('Tech Corp Inc.');
    const [userEmail, setUserEmail] = useState('user@techcorp.com');
    const [isCollapsed, setIsCollapsed] = useState(false);

    useEffect(() => {
        const sessionStr = localStorage.getItem('finlens_custom_session');
        if (sessionStr) {
            const user = JSON.parse(sessionStr);
            if (user.orgName) setUserOrg(user.orgName);
            if (user.email) setUserEmail(user.email);
        }
    }, []);

    useEffect(() => {
        const main = document.querySelector('main');
        if (main) {
            main.style.transition = 'margin-left 0.3s ease-in-out';
            if (isCollapsed) {
                main.style.marginLeft = '7rem'; // 5rem (sidebar w-20) + 2rem (left margin + padding gaps)
            } else {
                main.style.marginLeft = '20rem'; // 18rem (sidebar w-72) + 2rem 
            }
        }
    }, [isCollapsed]);

    return (
        <aside 
            onDoubleClick={() => setIsCollapsed(!isCollapsed)}
            className={cn(
                "fixed left-4 top-4 bottom-4 bg-white shadow-sm border border-gray-100 rounded-[2rem] flex flex-col pt-8 pb-6 z-50 transition-all duration-300 select-none overflow-hidden",
                isCollapsed ? "w-20 px-2 cursor-e-resize" : "w-72 px-4 cursor-w-resize"
            )}
            title="Double-click to toggle sidebar"
        >
            <div className={cn("flex items-center mb-8", isCollapsed ? "justify-center px-0" : "gap-3 px-4")}>
                <div className="w-10 h-10 shrink-0 rounded-full bg-biz-black flex items-center justify-center shadow-md">
                    <ShieldCheck weight="fill" className="text-white text-2xl" />
                </div>
                {!isCollapsed && (
                    <div className="flex flex-col whitespace-nowrap opacity-100 animate-in fade-in duration-300">
                        <span className="text-xl font-black tracking-tighter text-biz-black font-sans leading-none">
                            Fin<span className="text-biz-green">Lens</span>
                        </span>
                        <span className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wider">Company Applicant</span>
                    </div>
                )}
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto no-scrollbar">
                {userNavItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href || (item.href !== '/user/dashboard' && pathname.startsWith(item.href));

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center py-3 rounded-xl transition-all duration-300 group",
                                isCollapsed ? "justify-center px-0" : "justify-between px-4",
                                isActive
                                    ? "bg-biz-green-light text-biz-green font-bold shadow-sm border border-biz-green/20"
                                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                            )}
                            title={isCollapsed ? item.name : undefined}
                        >
                            <div className={cn("flex items-center", isCollapsed ? "justify-center" : "gap-3")}>
                                <Icon
                                    weight={isActive ? "fill" : "regular"}
                                    className={cn("text-xl transition-colors shrink-0", isActive ? "text-biz-green" : "text-gray-400 group-hover:text-gray-600")}
                                />
                                {!isCollapsed && <span className="text-sm whitespace-nowrap opacity-100 animate-in fade-in duration-300">{item.name}</span>}
                            </div>
                            {!isCollapsed && isActive && (
                                <div className="w-1.5 h-1.5 rounded-full bg-biz-green shadow-sm shrink-0" />
                            )}
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-6 px-2 pt-4 border-t border-gray-100">
                {!isCollapsed && (
                    <div className="flex items-center gap-3 px-2 py-3 bg-gray-50 rounded-xl mb-4 whitespace-nowrap opacity-100 animate-in fade-in duration-300">
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
                            <UserCircle className="text-gray-500 text-xl" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-gray-900 truncate">{userOrg}</p>
                            <p className="text-[10px] text-gray-500 truncate">{userEmail}</p>
                        </div>
                    </div>
                )}
                {isCollapsed && (
                    <div className="flex justify-center mb-4">
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center shrink-0" title={`${userOrg} (${userEmail})`}>
                            <UserCircle className="text-gray-500 text-xl" />
                        </div>
                    </div>
                )}

                <Link 
                    href="/login" 
                    className={cn(
                        "flex items-center text-sm font-medium text-gray-600 hover:text-danger-600 transition-colors w-full py-2 group",
                        isCollapsed ? "justify-center px-0" : "gap-3 px-2"
                    )}
                    title={isCollapsed ? "Sign Out" : undefined}
                >
                    <SignOut className="text-xl shrink-0 text-gray-400 group-hover:text-danger-500" />
                    {!isCollapsed && <span className="whitespace-nowrap transition-opacity duration-300">Sign Out</span>}
                </Link>
            </div>
        </aside>
    );
}
