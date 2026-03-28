'use client';

import { useState, useEffect } from 'react';
import {
    UsersThree,
    Plus,
    MagnifyingGlass,
    DotsThreeVertical,
    Bank,
    CheckCircle,
    Trash
} from '@phosphor-icons/react';

export default function AdminManagementPage() {
    const [isAdding, setIsAdding] = useState(false);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [admins, setAdmins] = useState<any[]>([]);
    
    // Form and System State
    const [availableBanks, setAvailableBanks] = useState<string[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // Add Admin Form State
    const [newBank, setNewBank] = useState('');
    const [newName, setNewName] = useState('');
    const [newLevel, setNewLevel] = useState('L1 Credit Officer (Reviewer)');
    const [newEmail, setNewEmail] = useState('');

    const loadPlatformData = () => {
        const usersStr = localStorage.getItem('finlens_custom_users');
        const appsStr = localStorage.getItem('finlens_applications');
        
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let users: any[] = [];
        if (usersStr) { try { users = JSON.parse(usersStr); } catch(err){} }
        
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let apps: any[] = [];
        if (appsStr) { try { apps = JSON.parse(appsStr); } catch(err){} }

        // Compile real dynamic Banks list
        const banksSet = new Set<string>();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        apps.forEach((a: any) => { if (a.bankName) banksSet.add(a.bankName); });
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        users.forEach((u: any) => { if (u.bankName && u.status !== 'deleted') banksSet.add(u.bankName); });
        
        const bList = Array.from(banksSet);
        bList.sort();
        setAvailableBanks(bList);
        if (bList.length > 0 && !newBank) {
            setNewBank(bList[0]);
        }

        // Compile real dynamic Admins list
        const dynamicAdmins = users
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .filter((u: any) => (u.role === 'admin' || u.role === 'superadmin') && u.status !== 'deleted')
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .map((u: any) => ({
                id: u.id,
                name: u.name,
                email: u.email,
                bank: u.bankName || u.orgName || 'Platform Command',
                status: u.status === 'active' || u.status === 'invited' ? 'Active' : 'Inactive',
                login: u.status === 'invited' ? 'Never' : 'Recently active'
            }));
            
        setAdmins(dynamicAdmins);
    };

    useEffect(() => {
        loadPlatformData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleDeleteAdmin = (targetId: string, targetName: string) => {
        if (!window.confirm(`CRITICAL WARNING: Are you sure you wish to dynamically revoke platform access for ${targetName}?`)) return;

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
        loadPlatformData(); // Refresh table dynamically
    };

    const handleCreateAdmin = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        setTimeout(() => {
            const usersStr = localStorage.getItem('finlens_custom_users');
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            let users: any[] = [];
            if (usersStr) { try { users = JSON.parse(usersStr); } catch(err){} }
            
            users.push({
                id: `usr_adm_${Date.now()}`,
                name: newName,
                email: newEmail,
                role: 'admin',
                bankName: newBank,
                status: 'active',
                createdAt: new Date().toISOString()
            });
            
            localStorage.setItem('finlens_custom_users', JSON.stringify(users));
            
            // Wipe form state
            setNewName('');
            setNewEmail('');
            setNewLevel('L1 Credit Officer (Reviewer)');
            setIsAdding(false);
            setIsSubmitting(false);
            
            loadPlatformData(); // Refresh table dynamically
        }, 1000);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filteredAdmins = admins.filter((a: any) => 
        (a.name && a.name.toLowerCase().includes(searchQuery.toLowerCase())) || 
        (a.bank && a.bank.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-7xl mx-auto">
            <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Admin Allocation</h1>
                    <p className="text-gray-500 font-medium">Create and oversee Loan Officers for registered banks.</p>
                </div>
                <div className="flex gap-3 items-center">
                    <div className="relative">
                        <MagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search admins or banks..."
                            className="pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-full text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/40 shadow-sm w-48 lg:w-64 transition-all"
                        />
                    </div>
                    <button
                        onClick={() => setIsAdding(!isAdding)}
                        className="bg-biz-black hover:bg-gray-800 text-white px-6 py-3 rounded-full font-bold transition-colors shadow-sm flex items-center gap-2 text-sm whitespace-nowrap"
                    >
                        <Plus weight="bold" />
                        Create Admin
                    </button>
                </div>
            </header>

            {isAdding && (
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-lg p-8 mb-8 animate-in fade-in slide-in-from-top-4 duration-500 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <UsersThree weight="fill" className="text-9xl text-biz-black" />
                    </div>

                    <div className="relative z-10 w-full max-w-2xl">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                                <UsersThree weight="fill" className="text-xl text-gray-600" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">Provision New Bank Admin</h2>
                        </div>

                        <form onSubmit={handleCreateAdmin}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Select Target Bank</label>
                                    <div className="relative w-full">
                                        <Bank className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                                        <select 
                                            required
                                            value={newBank}
                                            onChange={(e) => setNewBank(e.target.value)}
                                            className="pl-12 w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/40 appearance-none font-bold text-gray-700">
                                            {availableBanks.length === 0 && <option disabled value="">No banks exist in standard database...</option>}
                                            {availableBanks.map(b => (
                                                <option key={b} value={b}>{b}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
                                    <input 
                                        required
                                        type="text" 
                                        value={newName}
                                        onChange={(e) => setNewName(e.target.value)}
                                        className="w-full p-4 font-bold bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/40" 
                                        placeholder="e.g. Ramesh Kumar" 
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Hierarchy Level</label>
                                    <select 
                                        value={newLevel}
                                        onChange={(e) => setNewLevel(e.target.value)}
                                        className="w-full p-4 font-bold bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/40 appearance-none text-gray-700">
                                        <option value="L1 Credit Officer (Reviewer)">L1 Credit Officer (Reviewer)</option>
                                        <option value="L2 Credit Officer (Approver)">L2 Credit Officer (Approver)</option>
                                        <option value="Regional Manager">Regional Manager</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Email Address</label>
                                    <input 
                                        required
                                        type="email" 
                                        value={newEmail}
                                        onChange={(e) => setNewEmail(e.target.value)}
                                        className="w-full font-bold p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/40" 
                                        placeholder="ramesh.k@bank.com" 
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Temporary Password</label>
                                    <input required type="password" placeholder="••••••••" className="w-full font-bold p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/40" />
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button type="submit" disabled={isSubmitting || availableBanks.length === 0} className="px-8 py-3 bg-biz-black disabled:bg-gray-400 hover:bg-biz-green flex items-center gap-2 text-white rounded-full font-bold shadow-md transition-colors">
                                    {isSubmitting ? 'Provisioning...' : <><CheckCircle weight="bold" className="text-lg"/> Create Account</>}
                                </button>
                                <button type="button" onClick={() => setIsAdding(false)} className="px-8 py-3 bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 rounded-full font-bold transition-colors">Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden min-h-[400px]">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100">
                                <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Admin Name</th>
                                <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Assigned Bank</th>
                                <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Account Status</th>
                                <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Last Login</th>
                                <th className="py-5 px-6"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredAdmins.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-12 text-center text-gray-500 font-bold text-sm">
                                        No active admin profiles detected in standard database.
                                    </td>
                                </tr>
                            ) : (
                                filteredAdmins.map((admin) => (
                                    <tr key={admin.id} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="py-5 px-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm shrink-0 border border-blue-100 shadow-inner">
                                                    {(admin.name || 'A').split(' ').map((n: string) => n[0]).join('').substring(0, 2)}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-gray-900">{admin.name}</div>
                                                    <div className="text-xs text-gray-500 font-bold">{admin.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <div className="flex items-center gap-2 text-sm font-bold text-gray-700">
                                                <Bank className="text-gray-400" />
                                                {admin.bank}
                                            </div>
                                        </td>
                                        <td className="py-5 px-6">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${admin.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-gray-100 text-gray-600 border-gray-200'
                                                }`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${admin.status === 'Active' ? 'bg-emerald-500' : 'bg-gray-400'}`}></span>
                                                {admin.status}
                                            </span>
                                        </td>
                                        <td className="py-5 px-6 text-right text-sm font-bold text-gray-400">{admin.login}</td>
                                        <td className="py-5 px-6 text-right flex items-center justify-end gap-2">
                                            {admin.bank !== 'Platform Command' && (
                                                <button 
                                                    onClick={() => handleDeleteAdmin(admin.id, admin.name)}
                                                    className="p-2 rounded-xl text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                                    title={`Permanently delete admin ${admin.name}`}
                                                >
                                                    <Trash weight="bold" className="text-xl" />
                                                </button>
                                            )}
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
