'use client';

import {
    SquaresFour,
    Bank,
    UsersThree,
    Files,
    ChartLineUp,
    Gear,
    UserCircle,
    SignOut,
    ShieldCheck,
    Cpu
} from '@phosphor-icons/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const superAdminNavItems = [
    { name: 'Dashboard', href: '/super-admin/dashboard', icon: SquaresFour },
    { name: 'Bank Management', href: '/super-admin/banks', icon: Bank },
    { name: 'Admin Management', href: '/super-admin/admins', icon: UsersThree },
    { name: 'Company Users', href: '/super-admin/companies', icon: UserCircle },
    { name: 'Applications Overview', href: '/super-admin/applications', icon: Files },
    { name: 'AI Monitoring', href: '/super-admin/ai-monitor', icon: Cpu },
    { name: 'Reports', href: '/super-admin/reports', icon: ChartLineUp },
    { name: 'System Settings', href: '/super-admin/settings', icon: Gear },
];

import { useState, useEffect } from 'react';

export function SuperAdminSidebar() {
    const pathname = usePathname();
    const [isCollapsed, setIsCollapsed] = useState(false);

    useEffect(() => {
        const main = document.querySelector('main');
        if (main) {
            main.style.transition = 'margin-left 0.3s ease-in-out';
            if (isCollapsed) {
                main.style.marginLeft = '7rem'; 
            } else {
                main.style.marginLeft = '18rem'; // 72 = 18rem
            }
        }
    }, [isCollapsed]);

    return (
        <aside 
            onDoubleClick={() => setIsCollapsed(!isCollapsed)}
            className={cn(
                "fixed left-4 top-4 bottom-4 bg-biz-black shadow-xl border border-gray-800 rounded-[2rem] flex flex-col pt-8 pb-6 z-50 transition-all duration-300 select-none overflow-hidden",
                isCollapsed ? "w-20 px-2 cursor-e-resize" : "w-72 px-4 cursor-w-resize"
            )}
            title="Double-click to toggle sidebar"
        >
            <div className={cn("flex items-center mb-8", isCollapsed ? "justify-center px-0" : "gap-3 px-4")}>
                <div className="w-10 h-10 shrink-0 rounded-full bg-biz-green flex items-center justify-center shadow-lg border-2 border-biz-green-light/20">
                    <ShieldCheck weight="fill" className="text-white text-2xl" />
                </div>
                {!isCollapsed && (
                    <div className="flex flex-col whitespace-nowrap opacity-100 animate-in fade-in duration-300">
                        <span className="text-xl font-black tracking-tighter text-white font-sans leading-none">
                            Fin<span className="text-biz-green">Lens</span>
                        </span>
                        <span className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wider">Super Admin</span>
                    </div>
                )}
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto no-scrollbar">
                {superAdminNavItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href || (item.href !== '/super-admin/dashboard' && pathname.startsWith(item.href));

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center py-3 rounded-xl transition-all duration-300 group",
                                isCollapsed ? "justify-center px-0" : "justify-between px-4",
                                isActive
                                    ? "bg-biz-green/20 text-biz-green font-bold border border-biz-green/30 shadow-inner"
                                    : "text-gray-400 hover:bg-gray-800/50 hover:text-white font-medium"
                            )}
                            title={isCollapsed ? item.name : undefined}
                        >
                            <div className={cn("flex items-center", isCollapsed ? "justify-center" : "gap-3")}>
                                <Icon
                                    weight={isActive ? "fill" : "regular"}
                                    className={cn("text-xl transition-colors shrink-0", isActive ? "text-biz-green" : "text-gray-500 group-hover:text-gray-300")}
                                />
                                {!isCollapsed && <span className="text-sm whitespace-nowrap opacity-100 animate-in fade-in duration-300">{item.name}</span>}
                            </div>
                            {!isCollapsed && isActive && (
                                <div className="w-1.5 h-1.5 rounded-full bg-biz-green shadow-[0_0_8px_rgba(94,176,0,0.8)] shrink-0" />
                            )}
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-6 px-2 pt-4 border-t border-gray-800">
                {!isCollapsed && (
                    <div className="flex items-center gap-3 px-2 py-3 bg-gray-900/50 border border-gray-800 rounded-xl mb-4 whitespace-nowrap opacity-100 animate-in fade-in duration-300">
                        <div className="relative shrink-0">
                            <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center border border-gray-700">
                                <span className="text-sm font-bold text-white">LS</span>
                            </div>
                            <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-success-500 border-2 border-biz-black rounded-full"></div>
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-white truncate">L. Siddarth</p>
                            <p className="text-[10px] font-medium text-biz-green truncate flex items-center gap-1">
                                <ShieldCheck weight="fill" /> Verified Owner
                            </p>
                        </div>
                    </div>
                )}
                {isCollapsed && (
                    <div className="flex justify-center mb-4">
                        <div className="relative shrink-0" title="L. Siddarth - Verified Owner">
                            <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center border border-gray-700">
                                <span className="text-sm font-bold text-white">LS</span>
                            </div>
                            <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-success-500 border-2 border-biz-black rounded-full"></div>
                        </div>
                    </div>
                )}

                <Link 
                    href="/login" 
                    onClick={() => localStorage.removeItem('finlens_role')} 
                    className={cn(
                        "flex items-center text-sm font-medium text-gray-400 hover:text-white transition-colors w-full py-2 group hover:bg-gray-800/50 rounded-xl",
                        isCollapsed ? "justify-center px-0" : "gap-3 px-2"
                    )}
                    title={isCollapsed ? "System Lock" : undefined}
                >
                    <SignOut className="text-xl shrink-0 text-gray-500 group-hover:text-white" />
                    {!isCollapsed && <span className="whitespace-nowrap transition-opacity duration-300">System Lock</span>}
                </Link>
            </div>
        </aside>
    );
}
