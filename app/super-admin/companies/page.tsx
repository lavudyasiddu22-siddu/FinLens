'use client';

import { useState, useEffect } from 'react';
import {
    Buildings,
    MagnifyingGlass,
    DotsThreeVertical,
    Trash
} from '@phosphor-icons/react';

export default function CompanyUsersPage() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [companies, setCompanies] = useState<any[]>([]);
    const [searchQuery, setSearchQuery] = useState('');

    const loadCompanyData = () => {
        const usersStr = localStorage.getItem('finlens_custom_users');
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let users: any[] = [];
        if (usersStr) { try { users = JSON.parse(usersStr); } catch(err){} }

        const dynamicCompanies = users
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .filter((u: any) => u.role === 'user' && u.status !== 'deleted')
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .map((u: any) => {
                let joinedStr = 'Recently';
                if (u.createdAt) {
                    try {
                        const d = new Date(u.createdAt);
                        joinedStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                    // eslint-disable-next-line @typescript-eslint/no-unused-vars
                    } catch(e) {}
                }

                // FinLens application schema sometimes binds details to finlens_custom_session or just relies on email for invitees
                return {
                    id: u.id,
                    name: u.orgName || u.companyName || u.name || 'Unnamed Corporate',
                    contact: u.email,
                    industry: u.industry || 'Unspecified',
                    status: u.status === 'invited' ? 'Pending Setup' : 'Active',
                    joined: joinedStr
                };
            });

        setCompanies(dynamicCompanies);
    };

    useEffect(() => {
        loadCompanyData();
    }, []);

    const handleDeleteCompany = (targetId: string, targetName: string) => {
        if (!window.confirm(`CRITICAL WARNING: Are you sure you wish to permanently delete the corporate entity ${targetName}? This will prevent them from accessing the FinLens application platform.`)) return;

        const usersStr = localStorage.getItem('finlens_custom_users');
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let users: any[] = [];
        if (usersStr) { try { users = JSON.parse(usersStr); } catch(err){} }

        users = users.map(u => {
            if (u.id === targetId) {
                return { ...u, status: 'deleted' };
            }
            return u;
        });

        localStorage.setItem('finlens_custom_users', JSON.stringify(users));
        loadCompanyData(); // Rehydrate immediately
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filteredCompanies = companies.filter((c: any) => 
        (c.name && c.name.toLowerCase().includes(searchQuery.toLowerCase())) || 
        (c.contact && c.contact.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-7xl mx-auto">
            <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Company Directory</h1>
                    <p className="text-gray-500 font-medium">Manage corporate entities utilizing the FinLens network.</p>
                </div>
                <div className="flex gap-3 items-center">
                    <div className="relative">
                        <MagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search companies..."
                            className="pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-full text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/40 shadow-sm w-48 lg:w-64 transition-all"
                        />
                    </div>
                </div>
            </header>

            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden min-h-[400px]">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Company Details</th>
                                <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Industry</th>
                                <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Joined Date</th>
                                <th className="py-5 px-6"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredCompanies.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-12 text-center text-gray-500 font-bold text-sm">
                                        No active corporate entities found in the system database.
                                    </td>
                                </tr>
                            ) : (
                                filteredCompanies.map((company) => (
                                    <tr key={company.id} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="py-5 px-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center font-bold text-sm shrink-0 border border-gray-200 text-gray-600 shadow-inner">
                                                    <Buildings weight="duotone" className="text-xl" />
                                                </div>
                                                <div>
                                                    <div className="font-bold text-gray-900">{company.name}</div>
                                                    <div className="text-xs text-gray-500 font-bold">{company.contact}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="text-sm font-bold text-gray-700">
                                                {company.industry}
                                            </div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${company.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                                                }`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${company.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                                                {company.status}
                                            </span>
                                        </td>
                                        <td className="py-5 px-6 text-right text-sm font-bold text-gray-400">{company.joined}</td>
                                        <td className="py-5 px-6 text-right flex items-center justify-end gap-2">
                                            <button 
                                                onClick={() => handleDeleteCompany(company.id, company.name)}
                                                className="p-2 rounded-xl text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                                title={`Permanently delete company ${company.name}`}
                                            >
                                                <Trash weight="bold" className="text-xl" />
                                            </button>
                                            <button className="p-2 rounded-xl text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-colors">
                                                <DotsThreeVertical weight="bold" className="text-xl" />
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
