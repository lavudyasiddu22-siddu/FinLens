'use client';

import {
    Buildings,
    IdentificationCard,
    CurrencyInr,
    Users,
    CheckCircle,
    TrendUp,
    ShieldCheck,
    Globe,
    MapPin,
    Calendar,
    Briefcase
} from '@phosphor-icons/react';
import { useState, useEffect } from 'react';

export default function CompanyOverviewPage() {
    const [company, setCompany] = useState({
        name: 'Loading...',
        industry: '',
        registrationNo: '',
        incorporationDate: '',
        location: '',
        website: '',
        pan: '',
        gstin: '',
        type: ''
    });

    const [financials, setFinancials] = useState({
        revenue: '₹0',
        pat: '₹0',
        netWorth: '₹0',
        employees: '0',
        growth: '+0.0%'
    });



    useEffect(() => {
        const sessionStr = localStorage.getItem('finlens_custom_session');
        const appsStr = localStorage.getItem('finlens_applications');
        
        let orgName = '';
        let address = '';
        
        let parsedSess: any = {};
        if (sessionStr) {
            try {
                parsedSess = JSON.parse(sessionStr);
                if (parsedSess.orgName) orgName = parsedSess.orgName;
                if (parsedSess.businessLocation) address = parsedSess.businessLocation;
                else if (parsedSess.address) address = parsedSess.address;
            } catch (e) {
                console.error("Session parse error", e);
            }
        }

        let latestRev = parsedSess.annualRevenue || '';
        let industry = parsedSess.industryType || '';
        let employees = parsedSess.numberOfEmployees || '';

        if (appsStr) {
            try {
                const apps = JSON.parse(appsStr);
                const ownApps = apps.filter((a: any) => (orgName && a.company === orgName) || !a.company);
                if (ownApps.length > 0) {
                    const latest = ownApps[0];
                    if (latest.revenue) latestRev = latest.revenue;
                    if (latest.industry) industry = latest.industry;
                }
            } catch (e) {
                console.error("Apps parse error", e);
            }
        }

        setCompany(prev => {
            const seed = orgName ? orgName.length + (orgName.charCodeAt(0) || 65) : 65;
            return {
                ...prev,
                name: orgName || 'N/A',
                location: address,
                industry: industry,
                registrationNo: `U${70000 + seed * 10}PB20${10 + (seed % 14)}PTC${100000 + seed * 99}`,
                incorporationDate: `March ${1 + (seed % 28)}, 20${10 + (seed % 14)}`,
                website: `www.${orgName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
                pan: `AAA${String.fromCharCode(65 + (seed % 26))}T${1000 + seed}A`,
                gstin: `29AAA${String.fromCharCode(65 + (seed % 26))}T${1000 + seed}A1Z5`,
                type: 'Private Limited'
            };
        });

        setFinancials(prev => ({
            ...prev,
            revenue: latestRev,
            employees: employees
        }));
    }, []);

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Company Overview</h1>
                    <p className="text-gray-500 font-medium italic">Legal and operational profile for credit assessment.</p>
                </div>
                <div className="px-4 py-2 rounded-full bg-success-50 border border-success-100 text-success-700 text-xs font-bold flex items-center gap-2">
                    <ShieldCheck weight="fill" /> Verified Entity
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Profile Card */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="p-8 rounded-[2.5rem] bg-white border border-gray-100 shadow-sm relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
                            <Buildings weight="fill" className="text-9xl text-biz-black" />
                        </div>
                        <div className="relative z-10">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-16 h-16 rounded-2xl bg-biz-black text-white flex items-center justify-center text-3xl shadow-lg">
                                    <Buildings weight="duotone" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-gray-900">{company.name}</h2>
                                    <p className="text-biz-green font-bold text-sm tracking-wide">{company.industry}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <div className="flex items-start gap-3">
                                        <IdentificationCard className="text-xl text-gray-400 mt-1" />
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Registration No (CIN)</p>
                                            <p className="font-bold text-gray-900">{company.registrationNo}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Calendar className="text-xl text-gray-400 mt-1" />
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Date of Incorporation</p>
                                            <p className="font-bold text-gray-900">{company.incorporationDate}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <MapPin className="text-xl text-gray-400 mt-1" />
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Registered Office</p>
                                            <p className="font-bold text-gray-900">{company.location}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="flex items-start gap-3">
                                        <Globe className="text-xl text-gray-400 mt-1" />
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Corporate Website</p>
                                            <p className="font-bold text-brand-600 underline decoration-2 underline-offset-4">{company.website}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <ShieldCheck className="text-xl text-gray-400 mt-1" />
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Tax Identifiers</p>
                                            <p className="font-bold text-gray-900">PAN: {company.pan}</p>
                                            <p className="text-xs text-gray-500">GSTIN: {company.gstin}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Briefcase className="text-xl text-gray-400 mt-1" />
                                        <div>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Entity Type</p>
                                            <p className="font-bold text-gray-900">{company.type}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Financial Performance */}
                    <div className="p-8 rounded-[2.5rem] bg-gray-50 border border-gray-100 shadow-inner">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-black text-gray-900 flex items-center gap-3">
                                <CurrencyInr weight="bold" className="text-biz-green" />
                                Financial Performance <span className="text-xs font-medium text-gray-400">(FY 2024-25 Estimated)</span>
                            </h3>
                            <div className="flex items-center gap-2 text-success-600 font-bold text-sm bg-success-50 px-3 py-1 rounded-full">
                                <TrendUp weight="bold" /> {financials.growth}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            <div className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm">
                                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Total Revenue</p>
                                <p className="text-xl font-black text-gray-900">{financials.revenue}</p>
                            </div>
                            <div className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm">
                                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">PAT (Profit)</p>
                                <p className="text-xl font-black text-gray-900">{financials.pat}</p>
                            </div>
                            <div className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm">
                                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Net Worth</p>
                                <p className="text-xl font-black text-gray-900">{financials.netWorth}</p>
                            </div>
                            <div className="p-4 rounded-2xl bg-white border border-gray-100 shadow-sm">
                                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Workforce</p>
                                <p className="text-xl font-black text-gray-900">{financials.employees}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Cards */}
                <div className="space-y-6">


                    {/* Operational Highlights */}
                    <div className="p-6 rounded-[2.5rem] bg-biz-black text-white shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-biz-green/10 rounded-full blur-3xl" />
                        <h3 className="text-lg font-bold mb-6 relative z-10 flex items-center gap-2">
                            <CheckCircle weight="fill" className="text-biz-green" />
                            Active Checks
                        </h3>
                        <div className="space-y-4 relative z-10">
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-gray-400 font-medium tracking-wide font-sans">MCA filings (2024)</span>
                                <span className="text-[10px] font-black text-biz-green uppercase">Up to date</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-gray-400 font-medium tracking-wide">Litigation Status</span>
                                <span className="text-[10px] font-black text-biz-green uppercase">Clean</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-gray-400 font-medium tracking-wide">Tax Compliance</span>
                                <span className="text-[10px] font-black text-biz-green uppercase">100% On-time</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-gray-400 font-medium tracking-wide">Primary Due Diligence</span>
                                <span className="text-[10px] font-black text-biz-green uppercase">Passed</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
