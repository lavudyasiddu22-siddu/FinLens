'use client';

import {
    Users,
    UserPlus,
    ShieldCheck,
    CheckCircle,
    WarningCircle,
    MagnifyingGlass,
    Buildings,
    Buildings as BankIcon,
    UserCircle,
    Envelope,
    X,
    CircleNotch,
    PaperPlaneRight
} from '@phosphor-icons/react';
import { useState, useEffect } from 'react';

interface UserEntry {
    id: string;
    name: string;
    email: string;
    role: string;
    orgName: string;
    bankName?: string;
    status: 'active' | 'inactive' | 'invited';
    joinedAt?: string;
    isCurrentUser?: boolean;
}

export default function AdminUsersPage() {
    const [adminBank, setAdminBank] = useState('All Banks');
    const [currentUserId, setCurrentUserId] = useState('');
    const [users, setUsers] = useState<UserEntry[]>([]);
    const [search, setSearch] = useState('');
    const [filterRole, setFilterRole] = useState<'all' | 'user' | 'admin'>('all');
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [inviteForm, setInviteForm] = useState({ name: '', email: '', role: 'user' });

    const handleInviteUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        try {
            await fetch('/api/invite', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(inviteForm)
            });

            const newUser: UserEntry = {
                id: `usr_${Date.now()}`,
                name: inviteForm.name,
                email: inviteForm.email,
                role: inviteForm.role,
                orgName: adminBank,
                bankName: adminBank,
                status: 'invited',
                joinedAt: new Date().toISOString(),
            };

            // Update local storage
            const customUsersRaw = localStorage.getItem('finlens_custom_users');
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            let customUsers: any[] = [];
            if (customUsersRaw) {
                try { customUsers = JSON.parse(customUsersRaw); } catch { /* ignore */ }
            }
            customUsers.push({
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
                companyName: newUser.orgName,
                bankName: newUser.bankName,
                status: newUser.status,
                createdAt: newUser.joinedAt
            });
            localStorage.setItem('finlens_custom_users', JSON.stringify(customUsers));

            // Update local state
            setUsers(prev => [newUser, ...prev]);
            
            setIsSubmitting(false);
            setIsSuccess(true);
            setTimeout(() => {
                setIsInviteModalOpen(false);
                setIsSuccess(false);
                setInviteForm({ name: '', email: '', role: 'user' });
            }, 2000);
        } catch (error) {
            console.error(error);
            setIsSubmitting(false);
        }
    };

    useEffect(() => {
        // Load the logged-in admin's session
        const sessionStr = localStorage.getItem('finlens_custom_session');
        let bankName = 'All Banks';
        let uid = '';
        if (sessionStr) {
            const sess = JSON.parse(sessionStr);
            if (sess.orgName) { bankName = sess.orgName; setAdminBank(bankName); }
            if (sess.id || sess.email) uid = sess.id || sess.email;
            setCurrentUserId(uid);
        }

        // Collect all users from localStorage
        const allUsersRaw: UserEntry[] = [];

        // 1. finlens_registered_users — array of users signed up via the registration flow
        const registeredRaw = localStorage.getItem('finlens_registered_users');
        if (registeredRaw) {
            try {
                const registered = JSON.parse(registeredRaw);
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (registered as any[]).forEach((u: any) => {
                    allUsersRaw.push({
                        id: u.id || u.email,
                        name: u.name || u.companyName || u.email,
                        email: u.email,
                        role: u.role || 'user',
                        orgName: u.companyName || u.orgName || '',
                        bankName: u.bankName || '',
                        status: 'active',
                        joinedAt: u.createdAt || u.joinedAt || '',
                    });
                });
            } catch { /* ignore */ }
        }

        // 2. finlens_custom_users — alternate key used by some flows
        const customUsersRaw = localStorage.getItem('finlens_custom_users');
        if (customUsersRaw) {
            try {
                const customUsers = JSON.parse(customUsersRaw);
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (customUsers as any[]).forEach((u: any) => {
                    // Avoid duplicates by email
                    if (!allUsersRaw.find(e => e.email === u.email)) {
                        allUsersRaw.push({
                            id: u.id || u.email,
                            name: u.name || u.email,
                            email: u.email,
                            role: u.role || 'user',
                            orgName: u.companyName || u.orgName || '',
                            bankName: u.bankName || '',
                            status: u.status || 'active',
                            joinedAt: u.createdAt || '',
                        });
                    }
                });
            } catch { /* ignore */ }
        }

        // 3. Extract unique applicant users from finlens_applications
        const appsRaw = localStorage.getItem('finlens_applications');
        if (appsRaw) {
            try {
                const apps = JSON.parse(appsRaw);
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (apps as any[]).forEach((app: any) => {
                    const email = app.userEmail || app.email || '';
                    const name = app.userName || app.company || '';
                    if (email && !allUsersRaw.find(e => e.email === email)) {
                        allUsersRaw.push({
                            id: app.userId || email,
                            name,
                            email,
                            role: 'user',
                            orgName: app.company || '',
                            bankName: app.bankName || '',
                            status: 'active',
                            joinedAt: app.createdAt || '',
                        });
                    }
                });
            } catch { /* ignore */ }
        }

        // 4. Always add the logged-in admin if not already present
        if (sessionStr) {
            const sess = JSON.parse(sessionStr);
            if (sess.email && !allUsersRaw.find(e => e.email === sess.email)) {
                allUsersRaw.push({
                    id: sess.id || sess.email,
                    name: sess.name || sess.email,
                    email: sess.email,
                    role: sess.role || 'admin',
                    orgName: sess.orgName || '',
                    bankName: sess.bankName || bankName,
                    status: 'active',
                    joinedAt: '',
                    isCurrentUser: true,
                });
            } else {
                // Mark the current user
                const existing = allUsersRaw.find(e => e.email === sess.email);
                if (existing) existing.isCurrentUser = true;
            }
        }

        // 5. Filter by admin's bank (show users from the same bank OR company users with that bank)
        let filtered = allUsersRaw;
        if (bankName !== 'All Banks') {
            filtered = allUsersRaw.filter(u =>
                u.bankName === bankName ||
                u.orgName === bankName ||
                u.role === 'admin' && (u.orgName === bankName || u.bankName === bankName) ||
                u.isCurrentUser
            );
        }

        // Sort: current user first, then admins, then users
        filtered.sort((a, b) => {
            if (a.isCurrentUser) return -1;
            if (b.isCurrentUser) return 1;
            if (a.role === 'admin' && b.role !== 'admin') return -1;
            if (b.role === 'admin' && a.role !== 'admin') return 1;
            return (a.name || '').localeCompare(b.name || '');
        });

        setUsers(filtered);
    }, []);

    const filtered = users.filter(u => {
        const q = search.toLowerCase();
        const matchesSearch = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.orgName.toLowerCase().includes(q);
        const matchesRole = filterRole === 'all' || u.role === filterRole;
        return matchesSearch && matchesRole;
    });

    const admins = users.filter(u => u.role === 'admin');
    const activeUsers = users.filter(u => u.status === 'active');
    const companyUsers = users.filter(u => u.role === 'user');

    const avatarColors = ['bg-blue-100 text-blue-700', 'bg-purple-100 text-purple-700', 'bg-emerald-100 text-emerald-700', 'bg-amber-100 text-amber-700', 'bg-rose-100 text-rose-700'];

    const getRoleBadge = (role: string) => {
        if (role === 'admin') return <span className="px-2 py-0.5 text-[10px] font-bold bg-biz-black text-white rounded-full">Admin</span>;
        if (role === 'super-admin') return <span className="px-2 py-0.5 text-[10px] font-bold bg-purple-800 text-white rounded-full">Super Admin</span>;
        return <span className="px-2 py-0.5 text-[10px] font-bold bg-blue-50 text-blue-700 rounded-full border border-blue-100">Company User</span>;
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-6xl mx-auto">
            <header className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">User Management</h1>
                    <p className="text-gray-500 font-medium flex items-center gap-2">
                        <Users weight="bold" className="text-biz-green" />
                        All registered users associated with <span className="text-biz-green font-bold ml-1">{adminBank}</span>
                    </p>
                </div>
                <button 
                    onClick={() => setIsInviteModalOpen(true)}
                    className="px-6 py-3 bg-biz-black text-white hover:bg-biz-green rounded-xl font-bold transition-all shadow-sm flex items-center justify-center gap-2">
                    <UserPlus weight="bold" className="text-lg" />
                    Invite User
                </button>
            </header>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 flex flex-col items-center justify-center text-center">
                    <Users weight="fill" className="text-biz-green text-2xl mb-2" />
                    <span className="block text-3xl font-black text-gray-900 mb-1">{users.length}</span>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total Users</span>
                </div>
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 flex flex-col items-center justify-center text-center">
                    <CheckCircle weight="fill" className="text-emerald-500 text-2xl mb-2" />
                    <span className="block text-3xl font-black text-emerald-600 mb-1">{activeUsers.length}</span>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Active Users</span>
                </div>
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 flex flex-col items-center justify-center text-center">
                    <ShieldCheck weight="fill" className="text-biz-black text-2xl mb-2" />
                    <span className="block text-3xl font-black text-gray-900 mb-1">{admins.length}</span>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Bank Admins</span>
                </div>
            </div>

            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
                {/* Table header with search and filter */}
                <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gray-50">
                    <h2 className="font-bold text-gray-900 flex items-center gap-2">
                        <ShieldCheck weight="fill" className="text-biz-green text-xl" />
                        {adminBank} User Registry
                        <span className="text-xs font-bold text-gray-400 bg-white border border-gray-200 px-2 py-0.5 rounded-full ml-1">{filtered.length} shown</span>
                    </h2>
                    <div className="flex gap-2 items-center flex-wrap">
                        {/* Role filter */}
                        <div className="flex bg-white border border-gray-200 rounded-lg p-0.5">
                            {(['all', 'admin', 'user'] as const).map(r => (
                                <button
                                    key={r}
                                    onClick={() => setFilterRole(r)}
                                    className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${filterRole === r ? 'bg-biz-black text-white shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                                >
                                    {r === 'all' ? 'All' : r === 'admin' ? 'Admins' : 'Companies'}
                                </button>
                            ))}
                        </div>
                        {/* Search */}
                        <div className="relative">
                            <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
                            <input
                                type="text"
                                placeholder="Search users..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                className="pl-8 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 outline-none focus:border-biz-green focus:ring-2 focus:ring-biz-green/20 transition-all w-48"
                            />
                        </div>
                    </div>
                </div>

                {filtered.length === 0 ? (
                    <div className="p-12 text-center">
                        <UserCircle className="text-5xl text-gray-300 mx-auto mb-3" />
                        <h3 className="font-bold text-gray-700 mb-1">No users found</h3>
                        <p className="text-sm text-gray-500">{search ? `No results for "${search}"` : `No users registered with ${adminBank} yet.`}</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50/50 border-b border-gray-100">
                                    <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-widest pl-8">User</th>
                                    <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Organisation</th>
                                    <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-widest hidden sm:table-cell">Role</th>
                                    <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-widest hidden md:table-cell">Registered</th>
                                    <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-widest">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filtered.map((user, idx) => (
                                    <tr key={user.id} className={`hover:bg-gray-50/50 transition-colors group ${user.isCurrentUser ? 'bg-biz-green-light/40' : ''}`}>
                                        <td className="p-4 pl-8">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-10 h-10 rounded-full font-bold flex items-center justify-center shrink-0 text-sm ${user.isCurrentUser ? 'bg-biz-black text-white' : avatarColors[idx % avatarColors.length]}`}>
                                                    {(user.name || '?').charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <div className="font-bold text-gray-900 flex items-center gap-2">
                                                        {user.name || '—'}
                                                        {user.isCurrentUser && <span className="text-[10px] font-bold text-biz-green bg-biz-green-light px-2 py-0.5 rounded-full border border-biz-green/20">You</span>}
                                                    </div>
                                                    <div className="text-xs text-gray-500 flex items-center gap-1">
                                                        <Envelope className="text-xs" />{user.email}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-1.5 text-sm font-medium text-gray-700">
                                                {user.role === 'admin' ? <BankIcon className="text-biz-green text-sm shrink-0" /> : <Buildings className="text-blue-400 text-sm shrink-0" />}
                                                <span className="truncate max-w-[140px]">{user.orgName || user.bankName || adminBank}</span>
                                            </div>
                                            {user.bankName && user.bankName !== user.orgName && (
                                                <div className="text-xs text-gray-400 ml-5">→ {user.bankName}</div>
                                            )}
                                        </td>
                                        <td className="p-4 hidden sm:table-cell">
                                            {getRoleBadge(user.role)}
                                        </td>
                                        <td className="p-4 hidden md:table-cell text-xs text-gray-500 font-medium">
                                            {user.joinedAt
                                                ? new Date(user.joinedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                                                : <span className="text-gray-300 italic">–</span>
                                            }
                                        </td>
                                        <td className="p-4">
                                            {user.status === 'active' ? (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100">
                                                    <CheckCircle weight="fill" /> Active
                                                </span>
                                            ) : user.status === 'invited' ? (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200">
                                                    <PaperPlaneRight weight="fill" /> Invited
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-100 text-gray-500 text-xs font-bold border border-gray-200">
                                                    <WarningCircle weight="fill" /> Inactive
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Invite Modal */}
            {isInviteModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                            <h3 className="text-xl font-black text-biz-black flex items-center gap-2">
                                <UserPlus weight="bold" className="text-biz-green" /> Invite New User
                            </h3>
                            <button onClick={() => setIsInviteModalOpen(false)} className="text-gray-400 hover:text-gray-900 transition-colors p-1">
                                <X weight="bold" className="text-xl" />
                            </button>
                        </div>
                        <form onSubmit={handleInviteUser} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Full Name</label>
                                <input required type="text" value={inviteForm.name} onChange={e => setInviteForm({...inviteForm, name: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-biz-green focus:bg-white transition-all text-sm font-medium" placeholder="Jane Doe" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Email Address</label>
                                <input required type="email" value={inviteForm.email} onChange={e => setInviteForm({...inviteForm, email: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-biz-green focus:bg-white transition-all text-sm font-medium" placeholder="jane@example.com" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Assign Role</label>
                                <select required value={inviteForm.role} onChange={e => setInviteForm({...inviteForm, role: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-biz-green focus:bg-white transition-all text-sm font-medium appearance-none">
                                    <option value="user">Company User</option>
                                    <option value="admin">Bank Admin</option>
                                </select>
                            </div>
                            <div className="pt-4 flex gap-3">
                                <button type="button" onClick={() => setIsInviteModalOpen(false)} disabled={isSubmitting || isSuccess} className="flex-1 px-4 py-3 rounded-xl font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50">Cancel</button>
                                <button type="submit" disabled={isSubmitting || isSuccess} className={`flex-[2] px-4 py-3 rounded-xl font-bold text-white transition-all shadow-sm flex items-center justify-center gap-2 ${isSuccess ? 'bg-emerald-500' : 'bg-biz-black hover:bg-biz-green'} disabled:opacity-80`}>
                                    {isSubmitting ? (
                                        <><CircleNotch weight="bold" className="animate-spin text-lg" /> Sending...</>
                                    ) : isSuccess ? (
                                        <><CheckCircle weight="fill" className="text-lg" /> Sent successfully!</>
                                    ) : (
                                        <><UserPlus weight="bold" className="text-lg" /> Send Invite</>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Summary panel */}
            {companyUsers.length > 0 && (
                <div className="bg-biz-black rounded-[2rem] p-7 text-white flex flex-col md:flex-row items-center justify-between gap-4">
                    <div>
                        <h2 className="text-lg font-black mb-1 flex items-center gap-2"><Users weight="fill" className="text-biz-green" /> Company Applicants Connected to {adminBank}</h2>
                        <p className="text-white/60 text-sm">{companyUsers.length} company user{companyUsers.length !== 1 ? 's' : ''} have submitted loan applications to {adminBank}.</p>
                    </div>
                    <div className="flex gap-4">
                        <div className="text-center bg-white/10 rounded-2xl px-6 py-3 border border-white/10">
                            <div className="text-2xl font-black text-biz-green">{companyUsers.length}</div>
                            <div className="text-[11px] text-white/50 uppercase tracking-widest mt-0.5">Companies</div>
                        </div>
                        <div className="text-center bg-white/10 rounded-2xl px-6 py-3 border border-white/10">
                            <div className="text-2xl font-black text-white">{admins.length}</div>
                            <div className="text-[11px] text-white/50 uppercase tracking-widest mt-0.5">Bank Officers</div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
