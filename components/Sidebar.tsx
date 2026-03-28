'use client';

import {
    Files,
    ChartPieSlice,
    UserCircle,
    ShieldCheck,
    TrendUp,
    PresentationChart
} from '@phosphor-icons/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const navItems = [
    { name: 'Active Applications', href: '/applications', icon: Files },
    { name: 'View Demo', href: '/demo', icon: PresentationChart },
    { name: 'Analytics', href: '/analytics', icon: ChartPieSlice },
];

export function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="fixed left-4 top-4 bottom-4 w-64 bg-white shadow-sm border border-gray-100 rounded-[2rem] flex flex-col pt-8 pb-6 px-4 z-50">
            <div className="flex items-center gap-3 px-4 mb-12">
                <div className="w-10 h-10 rounded-full bg-biz-black flex items-center justify-center shadow-md">
                    <ShieldCheck weight="fill" className="text-white text-2xl" />
                </div>
                <span className="text-xl font-black tracking-tighter text-biz-black font-sans">
                    Fin<span className="text-biz-green">Lens</span>
                </span>
            </div>

            <nav className="flex-1 space-y-2">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all duration-300 group",
                                isActive
                                    ? "bg-brand-50 text-brand-700 font-medium shadow-sm border border-brand-100/50"
                                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                            )}
                        >
                            <div className="flex items-center gap-3">
                                <Icon
                                    weight={isActive ? "fill" : "regular"}
                                    className={cn("text-xl transition-colors", isActive ? "text-brand-600" : "text-gray-400 group-hover:text-gray-600")}
                                />
                                <span>{item.name}</span>
                            </div>
                            {isActive && (
                                <div className="w-2 h-2 rounded-full bg-biz-green shadow-sm" />
                            )}
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-auto px-4">
                <div className="p-4 rounded-3xl bg-gray-50 border border-gray-100 mb-6">
                    <div className="flex items-center gap-3 mb-2">
                        <TrendUp className="text-biz-green text-lg" weight="bold" />
                        <span className="text-sm font-bold text-gray-900">System Status</span>
                    </div>
                    <p className="text-xs text-gray-500 font-medium leading-relaxed mb-3">AI Model 3.7 online. Ingestion latency &lt; 2ms.</p>
                    <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                        <div className="h-full bg-biz-green w-full animate-pulse-ring rounded-full" />
                    </div>
                </div>

                <button className="flex items-center gap-3 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors w-full px-4 py-2">
                    <UserCircle className="text-2xl text-gray-400" />
                    <span>Credit Officer Admin</span>
                </button>
            </div>
        </aside>
    );
}
