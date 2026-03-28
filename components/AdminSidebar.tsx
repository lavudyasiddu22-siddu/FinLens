'use client';

import {
    House,
    Files,
    MagnifyingGlass,
    ChartPieSlice,
    Users,
    ShieldCheck,
    TrendUp,
    Gavel,
    Checks,
    ChartBar,
    List,
    FileText
} from '@phosphor-icons/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { UserCircle } from '@phosphor-icons/react';

const adminNavItems = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: House },
    { name: 'Applications Management', href: '/admin/applications', icon: Files },
    { name: 'Document Analyzer', href: '/admin/document-analyzer', icon: FileText },
    { name: 'AI Research Agent', href: '/admin/research', icon: MagnifyingGlass },
    { name: 'Risk Scoring Engine', href: '/admin/risk-engine', icon: ChartPieSlice },
    { name: 'CAM Generator', href: '/admin/cam-generator', icon: FileText },
    { name: 'Loan Decision Panel', href: '/admin/decision', icon: Gavel },
    { name: 'Portfolio Analytics', href: '/admin/analytics', icon: TrendUp },
    { name: 'Reports & Branches', href: '/admin/reports', icon: ChartBar },
    { name: 'User Management', href: '/admin/users', icon: Users },
];

import { useState, useEffect } from 'react';

export function AdminSidebar() {
    const pathname = usePathname();
    const [isCollapsed, setIsCollapsed] = useState(false);

    useEffect(() => {
        const main = document.querySelector('main');
        if (main) {
            // Add a transition class to main element for smooth animation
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
                        <span className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wider">Admin Portal</span>
                    </div>
                )}
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar space-y-1">
                {adminNavItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href || (item.href !== '/admin/dashboard' && pathname.startsWith(item.href));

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
            </div>

            <div className="mt-6 px-2 pt-4 border-t border-gray-100">
                {!isCollapsed && (
                    <div className="p-3 rounded-2xl bg-gray-50 border border-gray-100 mb-4 whitespace-nowrap opacity-100 animate-in fade-in duration-300">
                        <div className="flex items-center gap-2 mb-1">
                            <Checks className="text-biz-green text-sm shrink-0" weight="bold" />
                            <span className="text-xs font-bold text-gray-900">System Status</span>
                        </div>
                        <p className="text-[10px] text-gray-500 font-medium mb-2">Ingestion latency &lt; 2ms</p>
                        <div className="h-1 w-full bg-gray-200 rounded-full overflow-hidden">
                            <div className="h-full bg-biz-green w-full animate-pulse-ring rounded-full" />
                        </div>
                    </div>
                )}
                {isCollapsed && (
                    <div className="flex justify-center mb-4">
                        <div className="w-3 h-3 rounded-full bg-biz-green animate-pulse shadow-sm" title="System Online"></div>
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
                    <UserCircle className="text-xl shrink-0 text-gray-400 group-hover:text-danger-500" />
                    {!isCollapsed && <span className="whitespace-nowrap transition-opacity duration-300">Sign Out Admin</span>}
                </Link>
            </div>
        </aside>
    );
}
