'use client';

import {
    FileText,
    CheckCircle,
    Buildings,
    EnvelopeSimple,
    Phone,
    MapPin,
    ShieldSlash,
    FloppyDisk,
    Globe,
    Users,
    CurrencyInr,
    CalendarBlank,
    Briefcase
} from '@phosphor-icons/react';
import { useState, useEffect } from 'react';

export default function UserProfilePage() {
    const [userOrg, setUserOrg] = useState('Loading...');
    const [userEmail, setUserEmail] = useState('');
    const [userPhone, setUserPhone] = useState('');
    const [userGst, setUserGst] = useState('');
    const [userAddress, setUserAddress] = useState('');
    
    // New Business Details
    const [userIndustry, setUserIndustry] = useState('');
    const [userFounded, setUserFounded] = useState('');
    const [userRevenue, setUserRevenue] = useState('');
    const [userEmployees, setUserEmployees] = useState('');
    const [userWebsite, setUserWebsite] = useState('');

    const [stats, setStats] = useState({ appsCount: 0, riskScore: 0 });
    
    const [loading, setLoading] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        let orgName = '';
        const sessionStr = localStorage.getItem('finlens_custom_session');
        if (sessionStr) {
            try {
                const user = JSON.parse(sessionStr);
                if (user.orgName) {
                    setUserOrg(user.orgName);
                    orgName = user.orgName;
                }
                if (user.email) setUserEmail(user.email);
                if (user.phone) setUserPhone(user.phone);
                if (user.gst) setUserGst(user.gst);
                if (user.address) setUserAddress(user.address);
                if (user.industry) setUserIndustry(user.industry);
                if (user.founded) setUserFounded(user.founded);
                if (user.revenue) setUserRevenue(user.revenue);
                if (user.employees) setUserEmployees(user.employees);
                if (user.website) setUserWebsite(user.website);
            } catch (e) {
                console.error(e);
            }
        }

        const appsStr = localStorage.getItem('finlens_applications');
        if (appsStr) {
            try {
                const apps = JSON.parse(appsStr);
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const myApps = apps.filter((a: any) => (orgName && a.company === orgName) || !a.company);
                
                let avg = 0;
                myApps.forEach((a: any) => { 
                    let appScore = a.score || 0;
                    avg += appScore; 
                });
                
                if (myApps.length > 0) avg = Math.floor(avg / myApps.length);
                else avg = 0;

                setStats({ appsCount: myApps.length, riskScore: avg });
            } catch (e) {
                console.error(e);
            }
        }
    }, []);

    const handleSave = () => {
        setLoading(true);
        setTimeout(() => {
            try {
                const sessionStr = localStorage.getItem('finlens_custom_session') || '{}';
                const user = JSON.parse(sessionStr);
                user.orgName = userOrg;
                user.email = userEmail;
                user.phone = userPhone;
                user.gst = userGst;
                user.address = userAddress;
                user.industry = userIndustry;
                user.founded = userFounded;
                user.revenue = userRevenue;
                user.employees = userEmployees;
                user.website = userWebsite;
                localStorage.setItem('finlens_custom_session', JSON.stringify(user));

                // Dispatch event so other components know session was updated
                window.dispatchEvent(new Event('storage'));
            } catch (e) {
                console.error(e);
            }

            setLoading(false);
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        }, 1000);
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-4xl mx-auto">
            <header className="mb-8 font-bold">
                <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Company Profile</h1>
                <p className="text-gray-500 font-medium">Manage your organization&apos;s details and FinLens settings.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Sidebar Profile Card */}
                <div className="md:col-span-1 space-y-6">
                    <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 flex flex-col items-center text-center">
                        <div className="w-24 h-24 rounded-full bg-brand-50 flex items-center justify-center text-brand-600 mb-4 border-4 border-white shadow-lg">
                            <Buildings weight="fill" className="text-4xl" />
                        </div>
                        <h2 className="text-xl font-black text-gray-900 mb-1">{userOrg}</h2>
                        <p className="text-sm font-bold text-gray-400 mb-6">{userIndustry || 'Business Sector not set'}</p>
                        
                        <div className="w-full pt-6 border-t border-gray-100 flex justify-between text-center px-4">
                            <div>
                                <span className="block text-2xl font-black text-gray-900">{stats.appsCount}</span>
                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Applications</span>
                            </div>
                            <div className="w-px bg-gray-100"></div>
                            <div>
                                <span className="block text-2xl font-black text-success-600">{stats.riskScore}</span>
                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Risk Score</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
                        <h3 className="font-bold text-gray-900 flex items-center gap-2 mb-4 text-sm">
                            <ShieldSlash weight="fill" className="text-gray-400" />
                            Security
                        </h3>
                        <p className="text-xs text-gray-500 mb-4 leading-relaxed">
                            Two-factor authentication is currently disabled for your account. Enable it to secure your financial data.
                        </p>
                        <button className="w-full py-2 bg-white border border-gray-200 rounded-lg text-sm font-bold text-gray-700 hover:bg-gray-50 transition-colors shadow-sm">
                            Enable 2FA
                        </button>
                    </div>
                </div>

                {/* Main Settings Form */}
                <div className="md:col-span-2">
                    <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
                        <div className="p-8 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-900 mb-6">General Information</h3>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Company Name</label>
                                    <div className="relative">
                                        <Buildings className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                                        <input 
                                            type="text" 
                                            value={userOrg} 
                                            onChange={(e) => setUserOrg(e.target.value)}
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all" 
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Corporate Email</label>
                                    <div className="relative">
                                        <EnvelopeSimple className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                                        <input 
                                            type="email" 
                                            value={userEmail} 
                                            onChange={(e) => setUserEmail(e.target.value)}
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all" 
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Phone Number</label>
                                    <div className="relative">
                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                                        <input 
                                            type="tel" 
                                            value={userPhone} 
                                            onChange={(e) => setUserPhone(e.target.value)}
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all" 
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">GSTIN</label>
                                    <div className="relative">
                                        <FileText className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                                        <input 
                                            type="text" 
                                            value={userGst} 
                                            onChange={(e) => setUserGst(e.target.value)}
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all" 
                                        />
                                    </div>
                                </div>
                                <div className="sm:col-span-2 space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Registered Address</label>
                                    <div className="relative">
                                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                                        <input 
                                            type="text" 
                                            value={userAddress} 
                                            onChange={(e) => setUserAddress(e.target.value)}
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all" 
                                        />
                                    </div>
                                </div>
                            </div>
                            
                            <h3 className="text-lg font-bold text-gray-900 mb-6 mt-10 pt-8 border-t border-gray-100">Business Details</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Industry / Sector</label>
                                    <div className="relative">
                                        <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                                        <input 
                                            type="text" 
                                            value={userIndustry} 
                                            onChange={(e) => setUserIndustry(e.target.value)}
                                            placeholder="e.g. Manufacturing, Retail"
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all" 
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Year Established</label>
                                    <div className="relative">
                                        <CalendarBlank className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                                        <input 
                                            type="text" 
                                            value={userFounded} 
                                            onChange={(e) => setUserFounded(e.target.value)}
                                            placeholder="YYYY"
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all" 
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Annual Revenue</label>
                                    <div className="relative">
                                        <CurrencyInr className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                                        <input 
                                            type="text" 
                                            value={userRevenue} 
                                            onChange={(e) => setUserRevenue(e.target.value)}
                                            placeholder="e.g. ₹ 5,00,00,000"
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all" 
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Number of Employees</label>
                                    <div className="relative">
                                        <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                                        <input 
                                            type="text" 
                                            value={userEmployees} 
                                            onChange={(e) => setUserEmployees(e.target.value)}
                                            placeholder="e.g. 50-200"
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all" 
                                        />
                                    </div>
                                </div>
                                <div className="sm:col-span-2 space-y-2">
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Company Website</label>
                                    <div className="relative">
                                        <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
                                        <input 
                                            type="url" 
                                            value={userWebsite} 
                                            onChange={(e) => setUserWebsite(e.target.value)}
                                            placeholder="https://www.example.com"
                                            className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all" 
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="p-6 bg-gray-50 flex items-center justify-between">
                            <span className="text-sm font-medium text-gray-500">
                                {saved && <span className="text-success-600 font-bold flex items-center gap-1"><CheckCircle weight="fill" /> Saved successfully</span>}
                            </span>
                            <button 
                                onClick={handleSave}
                                disabled={loading}
                                className="px-6 py-2.5 flex items-center gap-2 rounded-xl font-bold transition-all shadow-sm disabled:opacity-70 bg-biz-black text-white hover:bg-biz-green"
                            >
                                {loading && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>}
                                {!loading && <FloppyDisk weight="fill" className="text-lg" />}
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
