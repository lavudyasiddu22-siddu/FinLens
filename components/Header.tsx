'use client';

import { Bell, MagnifyingGlass } from '@phosphor-icons/react';
import { useState, useEffect } from 'react';

export function Header() {
    const [userName, setUserName] = useState('Arjun Jain');
    const [userRole, setUserRole] = useState('Analyst');
    const [userInitials, setUserInitials] = useState('AJ');

    useEffect(() => {
        if (typeof window !== 'undefined') {
            try {
                const sessionStr = localStorage.getItem('finlens_custom_session');
                if (sessionStr) {
                    const user = JSON.parse(sessionStr);
                    const name = user.name || user.orgName || 'User';
                    setUserName(name);
                    setUserRole(user.role === 'admin' ? 'Bank Admin' : user.role === 'super_admin' ? 'Super Admin' : 'Company User');
                    
                    const initialsMatch = name.match(/\b\w/g) || [];
                    const initials = ((initialsMatch[0] || '') + (initialsMatch[1] || '')).toUpperCase();
                    setUserInitials(initials || 'US');
                }
            } catch (e) {
                console.error("Failed to parse session", e);
            }
        }
    }, []);

    return (
        <header className="sticky top-4 z-40 flex items-center justify-between mb-8 px-2">
            <div className="relative w-96">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <MagnifyingGlass className="text-gray-400 text-lg" />
                </div>
                <input
                    type="text"
                    placeholder="Search companies, GSTINs, or applications..."
                    className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-biz-green/40 transition-all placeholder:text-gray-400 text-gray-900 shadow-sm"
                />
            </div>

            <div className="flex items-center gap-4">
                <button className="relative w-11 h-11 flex items-center justify-center rounded-full bg-white border border-gray-200 text-gray-500 hover:text-gray-900 shadow-sm transition-colors">
                    <Bell className="text-xl" />
                    <span className="absolute top-2.5 right-3 w-2 h-2 bg-biz-green rounded-full border-2 border-white"></span>
                </button>

                <div className="flex items-center gap-3 py-1.5 px-1.5 bg-white shadow-sm border border-gray-200 rounded-full pr-5">
                    <div className="w-9 h-9 rounded-full bg-biz-black flex items-center justify-center text-white font-bold text-xs shrink-0">
                        {userInitials}
                    </div>
                    <div className="flex flex-col min-w-0">
                        <span className="text-sm font-bold text-gray-900 leading-tight truncate max-w-[120px]">{userName}</span>
                        <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wider leading-tight truncate">{userRole}</span>
                    </div>
                </div>
            </div>
        </header>
    );
}
