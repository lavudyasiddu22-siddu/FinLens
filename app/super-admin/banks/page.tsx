'use client';

import { useState, useEffect } from 'react';
import {
    Bank,
    Plus,
    MagnifyingGlass,
    DotsThreeVertical,
    ChartBar,
    CheckCircle,
    Trash
} from '@phosphor-icons/react';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function BankManagementPage() {
    const [isAdding, setIsAdding] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [banksList, setBanksList] = useState<any[]>([]);
    
    // Form fields
    const [newBankName, setNewBankName] = useState('');
    const [newBankType, setNewBankType] = useState('Private Sector');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const loadBanksData = () => {
        const appsStr = localStorage.getItem('finlens_applications');
        const usersStr = localStorage.getItem('finlens_custom_users');
        
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let apps: any[] = [];
        if (appsStr) {
            try { apps = JSON.parse(appsStr); } catch(e){}
        }
        
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let users: any[] = [];
        if (usersStr) {
            try { users = JSON.parse(usersStr); } catch(e){}
        }

        const bankDataMap = new Map();

        // 1. Process Applications mapping
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        apps.forEach((a: any) => {
            if (!a.bankName) return; 
            const bName = a.bankName;
            if (!bankDataMap.has(bName)) bankDataMap.set(bName, { appsSum: 0, volume: 0, admins: 0, type: 'Private Sector' });
            const data = bankDataMap.get(bName);
            data.appsSum++;
            
            // parse numerical amount
            let amt = 0;
            if (a.amount) {
                const clean = String(a.amount).replace(/[^0-9.]/g, '');
                amt = parseFloat(clean) || 0;
            }
            data.volume += amt;
            
            if (bName.toLowerCase().includes('sbi') || bName.toLowerCase().includes('state')) {
                data.type = 'Public Sector';
            }
        });

        // 2. Process Admins mapping
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        users.forEach((u: any) => {
            if (u.status === 'deleted') return; // Ignore globally wiped users

            if (u.bankName && u.role === 'admin') {
                const bName = u.bankName;
                if (!bankDataMap.has(bName)) bankDataMap.set(bName, { appsSum: 0, volume: 0, admins: 0, type: 'Private Sector' });
                bankDataMap.get(bName).admins++;
                
                if (bName.toLowerCase().includes('sbi') || bName.toLowerCase().includes('state')) {
                    bankDataMap.get(bName).type = 'Public Sector';
                }
            }
        });

        // 3. Final formatting — show ALL banks from applications and users, not just ones with admins
        const finalBanks = Array.from(bankDataMap.entries())
            .map(([name, data], idx) => {
            let volFormatted = '₹0';
            if (data.volume > 10000000) {
                volFormatted = `₹${(data.volume / 10000000).toFixed(2)} Cr`;
            } else if (data.volume > 100000) {
                volFormatted = `₹${(data.volume / 100000).toFixed(2)} L`;
            } else if (data.volume > 0) {
                volFormatted = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(data.volume);
            }

            return {
                id: `b-${idx}`,
                name: name,
                type: data.type,
                status: data.admins > 0 ? 'Active' : 'Onboarding',
                admins: data.admins,
                apps: data.appsSum,
                volume: volFormatted
            };
        });
        
        finalBanks.sort((a,b) => b.apps - a.apps || b.admins - a.admins);
        setBanksList(finalBanks);
    };

    useEffect(() => {
        loadBanksData();
    }, []);

    const handleDeleteBank = (targetBank: string) => {
        if (!window.confirm(`CRITICAL WARNING: Are you sure you wish to globally delete ${targetBank}? This will instantly revoke platform access for ALL administrators underneath this institution.`)) return;

        const usersStr = localStorage.getItem('finlens_custom_users');
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let users: any[] = [];
        if (usersStr) { try { users = JSON.parse(usersStr); } catch(err){} }

        // Cascading deletion logic — mark all administrators linked to the targetBank as strictly deleted
        users = users.map(u => {
            if (u.bankName === targetBank && u.role === 'admin') {
                return { ...u, status: 'deleted' };
            }
            return u;
        });

        localStorage.setItem('finlens_custom_users', JSON.stringify(users));
        loadBanksData(); // Rehydrate immediately
    };

    const handleRegisterBank = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        setTimeout(() => {
            const usersStr = localStorage.getItem('finlens_custom_users');
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            let users: any[] = [];
            if (usersStr) {
                try { users = JSON.parse(usersStr); } catch(err){}
            }
            
            // Create a foundational admin user for this new bank tying it safely to the ecosystem
            users.push({
                id: `usr_${Date.now()}`,
                name: `${newBankName} Master Admin`,
                email: `admin@${newBankName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
                role: 'admin',
                bankName: newBankName,
                status: 'active',
                createdAt: new Date().toISOString()
            });
            
            localStorage.setItem('finlens_custom_users', JSON.stringify(users));
            
            loadBanksData(); // Rehydrate immediately
            
            setIsSubmitting(false);
            setNewBankName('');
            setIsAdding(false);
        }, 1200);
    };

    const filteredBanks = banksList.filter(b => b.name.toLowerCase().includes(searchQuery.toLowerCase()));

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-7xl mx-auto">
            <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Bank Management</h1>
                    <p className="text-gray-500 font-medium">Register and oversee financial institutions on the network.</p>
                </div>
                <div className="flex gap-3 items-center">
                    <div className="relative">
                        <MagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search banks..."
                            className="pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-full text-sm font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/40 shadow-sm w-48 lg:w-64 transition-all"
                        />
                    </div>
                    <button
                        onClick={() => setIsAdding(!isAdding)}
                        className="bg-biz-black hover:bg-gray-800 text-white px-6 py-3 rounded-full font-bold transition-colors shadow-sm flex items-center gap-2 text-sm whitespace-nowrap"
                    >
                        <Plus weight="bold" />
                        Register Bank
                    </button>
                </div>
            </header>

            {isAdding && (
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-lg p-8 mb-8 animate-in fade-in slide-in-from-top-4 duration-500 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-5">
                        <Bank weight="fill" className="text-9xl text-biz-black" />
                    </div>

                    <div className="relative z-10 w-full max-w-2xl">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                                <Bank weight="fill" className="text-xl text-gray-600" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">Register New Financial Institution</h2>
                        </div>

                        <form onSubmit={handleRegisterBank}>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Institution Name</label>
                                    <input 
                                        required
                                        type="text" 
                                        value={newBankName} 
                                        onChange={(e) => setNewBankName(e.target.value)}
                                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/40" 
                                        placeholder="e.g. Yes Bank" 
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Sector Type</label>
                                    <select 
                                        value={newBankType} 
                                        onChange={(e) => setNewBankType(e.target.value)}
                                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/40 appearance-none font-bold text-gray-700">
                                        <option value="Private Sector">Private Sector</option>
                                        <option value="Public Sector">Public Sector</option>
                                        <option value="NBFC">NBFC</option>
                                        <option value="Cooperative">Cooperative</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Initial Admin Quota</label>
                                    <input type="number" defaultValue="5" className="w-full p-4 bg-gray-50 font-bold border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/40" />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Description / Notes</label>
                                    <textarea className="w-full p-4 bg-gray-50 border border-gray-200 font-bold rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/40 h-24 resize-none" placeholder="Add operational notes here..."></textarea>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button type="submit" disabled={isSubmitting} className="px-8 py-3 bg-biz-black flex items-center gap-2 hover:bg-biz-green disabled:bg-gray-400 text-white rounded-full font-bold shadow-md transition-colors">
                                    {isSubmitting ? 'Registering...' : <><CheckCircle weight="bold" className="text-lg"/> Submit Registration</>}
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
                                <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Institution</th>
                                <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Type</th>
                                <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">System Status</th>
                                <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Applications</th>
                                <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Admins</th>
                                <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Processed Volume</th>
                                <th className="py-5 px-6"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredBanks.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-12 text-center text-gray-500 font-bold text-sm">
                                        No banks found. Companies need to submit loan applications first, or register a bank above.
                                    </td>
                                </tr>
                            ) : (
                                filteredBanks.map((bank) => (
                                    <tr key={bank.id} className="hover:bg-gray-50/50 transition-colors group">
                                        <td className="py-5 px-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-xl bg-gray-100 border border-gray-200 flex items-center justify-center font-bold text-gray-600 shadow-sm group-hover:bg-white transition-colors">
                                                    {bank.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2)}
                                                </div>
                                                <span className="font-bold text-gray-900 text-base">{bank.name}</span>
                                            </div>
                                        </td>
                                        <td className="py-5 px-6 text-sm font-bold text-gray-600">{bank.type}</td>
                                        <td className="py-5 px-6">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${bank.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'
                                                }`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${bank.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                                                {bank.status}
                                            </span>
                                        </td>
                                        <td className="py-5 px-6 text-right font-black text-gray-700">{bank.apps}</td>
                                        <td className="py-5 px-6 text-right font-black text-gray-700">{bank.admins}</td>
                                        <td className="py-5 px-6 text-right">
                                            <div className="font-black text-gray-900">{bank.volume}</div>
                                            <div className="text-[10px] font-bold text-gray-400 mt-1 flex items-center justify-end gap-1"><ChartBar weight="bold" /> YTD</div>
                                        </td>
                                        <td className="py-5 px-6 text-right flex items-center justify-end gap-2">
                                            <button 
                                                onClick={() => handleDeleteBank(bank.name)}
                                                className="p-2 rounded-xl text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                                                title={`Globally revoke ${bank.name} ecosystem access`}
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
