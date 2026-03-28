'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, ArrowRight, Bank, Buildings, WarningCircle } from '@phosphor-icons/react';

export default function SignUpPage() {
    const router = useRouter();

    // Form Selection State
    const [roleSelected, setRoleSelected] = useState<'admin' | 'user' | null>(null);

    // Common State
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    // Role-Specific State
    const [orgName, setOrgName] = useState('');
    const [selectedBank, setSelectedBank] = useState('SBI');

    // New Company Fields
    const [industryType, setIndustryType] = useState('');
    const [yearsOfOperation, setYearsOfOperation] = useState('');
    const [businessLocation, setBusinessLocation] = useState('');
    const [annualRevenue, setAnnualRevenue] = useState('');
    const [numberOfEmployees, setNumberOfEmployees] = useState('');
    const [phone, setPhone] = useState('');

    const handleSignUp = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!roleSelected) {
            setError('Please select an account type to proceed.');
            return;
        }

        if (!name || !email || !password || (roleSelected === 'user' && (!orgName || !industryType || !yearsOfOperation || !businessLocation || !annualRevenue || !numberOfEmployees || !phone))) {
            setError('Please fill out all required fields.');
            return;
        }

        // We fetch the existing mock database or instantiate a new one
        const existingUsers = JSON.parse(localStorage.getItem('finlens_custom_users') || '[]');

        // Check if email already exists
        if (existingUsers.some((u: { email: string }) => u.email === email)) {
            setError('An account with this email already exists.');
            return;
        }

        // Create new user profile
        const newUserProfile = {
            id: Date.now().toString(),
            name,
            email,
            password,
            role: roleSelected,
            orgName: roleSelected === 'admin' ? selectedBank : orgName,
            industryType: roleSelected === 'user' ? industryType : undefined,
            yearsOfOperation: roleSelected === 'user' ? yearsOfOperation : undefined,
            businessLocation: roleSelected === 'user' ? businessLocation : undefined,
            annualRevenue: roleSelected === 'user' ? annualRevenue : undefined,
            numberOfEmployees: roleSelected === 'user' ? numberOfEmployees : undefined,
            phone: roleSelected === 'user' ? phone : undefined,
            createdAt: new Date().toISOString()
        };

        // Save to persistent custom users array
        existingUsers.push(newUserProfile);
        localStorage.setItem('finlens_custom_users', JSON.stringify(existingUsers));

        // Redirect to login page instead of auto-logging in
        router.push('/login?registered=true');
    };

    return (
        <div className="min-h-screen bg-biz-bg flex flex-col justify-center items-center p-4">
            <Link href="/" className="flex items-center gap-3 mb-10 group mt-10">
                <div className="w-12 h-12 rounded-full bg-biz-black flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                    <ShieldCheck weight="fill" className="text-white text-3xl" />
                </div>
                <span className="text-3xl font-black tracking-tighter text-biz-black font-sans">
                    Fin<span className="text-biz-green">Lens</span>
                </span>
            </Link>

            <div className="w-full max-w-md bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8 sm:p-10 mb-10 overflow-hidden transition-all duration-300">

                <h1 className="text-2xl font-bold text-biz-black mb-2 text-center">Create an Account</h1>
                <p className="text-sm text-gray-500 mb-8 text-center font-medium">Join the intelligent lending network.</p>

                {error && (
                    <div className="mb-6 p-3 bg-danger-50 text-danger-600 rounded-xl text-sm font-medium flex items-start gap-2 border border-danger-100 animate-in fade-in">
                        <WarningCircle weight="fill" className="text-lg mt-0.5 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                <div className="grid grid-cols-2 gap-4 mb-8">
                    <button
                        onClick={() => setRoleSelected('user')}
                        className={`p-4 rounded-2xl border-2 transition-all duration-300 flex flex-col items-center gap-3 text-center
                        ${roleSelected === 'user'
                                ? 'border-brand-500 bg-brand-50 shadow-sm'
                                : 'border-gray-100 hover:border-brand-200 hover:bg-gray-50 text-gray-500'}`}
                    >
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors 
                        ${roleSelected === 'user' ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-400'}`}>
                            <Buildings weight={roleSelected === 'user' ? "fill" : "duotone"} className="text-2xl" />
                        </div>
                        <div>
                            <div className={`font-bold text-sm ${roleSelected === 'user' ? 'text-brand-900' : 'text-gray-700'}`}>Company</div>
                            <div className="text-[10px] font-medium opacity-80 mt-0.5">Apply for Loans</div>
                        </div>
                    </button>

                    <button
                        onClick={() => setRoleSelected('admin')}
                        className={`p-4 rounded-2xl border-2 transition-all duration-300 flex flex-col items-center gap-3 text-center
                        ${roleSelected === 'admin'
                                ? 'border-success-500 bg-success-50 shadow-sm'
                                : 'border-gray-100 hover:border-success-200 hover:bg-gray-50 text-gray-500'}`}
                    >
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors 
                        ${roleSelected === 'admin' ? 'bg-success-500 text-white' : 'bg-gray-100 text-gray-400'}`}>
                            <Bank weight={roleSelected === 'admin' ? "fill" : "duotone"} className="text-2xl" />
                        </div>
                        <div>
                            <div className={`font-bold text-sm ${roleSelected === 'admin' ? 'text-success-900' : 'text-gray-700'}`}>Bank Admin</div>
                            <div className="text-[10px] font-medium opacity-80 mt-0.5">Manage Approvals</div>
                        </div>
                    </button>
                </div>

                {roleSelected && (
                    <form onSubmit={handleSignUp} className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="h-px bg-gray-100 w-full mb-6"></div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1.5">
                                {roleSelected === 'user' ? 'Company Name' : 'Select your Bank'}
                            </label>
                            
                            {roleSelected === 'admin' ? (
                                <select
                                    value={selectedBank}
                                    onChange={(e) => setSelectedBank(e.target.value)}
                                    className="w-full px-4 py-3 bg-white border-2 border-success-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-success-500/40 transition-all font-bold text-gray-900 shadow-sm appearance-none"
                                >
                                    <option value="SBI">State Bank of India (SBI)</option>
                                    <option value="HDFC">HDFC Bank</option>
                                    <option value="ICICI">ICICI Bank</option>
                                    <option value="Axis">Axis Bank</option>
                                </select>
                            ) : (
                                <>
                                    <input
                                        type="text"
                                        required
                                        value={orgName}
                                        onChange={(e) => setOrgName(e.target.value)}
                                        className="w-full px-4 py-3 bg-gray-50 border border-brand-200 focus:ring-brand-500/40 rounded-xl text-sm focus:outline-none focus:ring-2 transition-all text-gray-900 mb-4"
                                        placeholder="Enter company name"
                                    />
                                    <div className="grid grid-cols-2 gap-4 mb-4">
                                        <div>
                                            <input
                                                type="text"
                                                required
                                                value={industryType}
                                                onChange={(e) => setIndustryType(e.target.value)}
                                                className="w-full px-4 py-3 bg-gray-50 border border-brand-200 focus:ring-brand-500/40 rounded-xl text-sm focus:outline-none focus:ring-2 transition-all text-gray-900"
                                                placeholder="Industry Type"
                                            />
                                        </div>
                                        <div>
                                            <input
                                                type="text"
                                                required
                                                value={yearsOfOperation}
                                                onChange={(e) => setYearsOfOperation(e.target.value)}
                                                className="w-full px-4 py-3 bg-gray-50 border border-brand-200 focus:ring-brand-500/40 rounded-xl text-sm focus:outline-none focus:ring-2 transition-all text-gray-900"
                                                placeholder="Years of Operation"
                                            />
                                        </div>
                                    </div>
                                    <div className="mb-4">
                                        <input
                                            type="text"
                                            required
                                            value={businessLocation}
                                            onChange={(e) => setBusinessLocation(e.target.value)}
                                            className="w-full px-4 py-3 bg-gray-50 border border-brand-200 focus:ring-brand-500/40 rounded-xl text-sm focus:outline-none focus:ring-2 transition-all text-gray-900"
                                            placeholder="Business Location (City, State)"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <input
                                                type="text"
                                                required
                                                value={annualRevenue}
                                                onChange={(e) => setAnnualRevenue(e.target.value)}
                                                className="w-full px-4 py-3 bg-gray-50 border border-brand-200 focus:ring-brand-500/40 rounded-xl text-sm focus:outline-none focus:ring-2 transition-all text-gray-900"
                                                placeholder="Annual Revenue"
                                            />
                                        </div>
                                        <div>
                                            <input
                                                type="text"
                                                required
                                                value={numberOfEmployees}
                                                onChange={(e) => setNumberOfEmployees(e.target.value)}
                                                className="w-full px-4 py-3 bg-gray-50 border border-brand-200 focus:ring-brand-500/40 rounded-xl text-sm focus:outline-none focus:ring-2 transition-all text-gray-900"
                                                placeholder="No. of Employees"
                                            />
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>



                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1.5">Full Name</label>
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className={`w-full px-4 py-3 bg-gray-50 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all text-gray-900
                                ${roleSelected === 'user' ? 'border-brand-200 focus:ring-brand-500/40' : 'border-success-200 focus:ring-success-500/40'}`}
                                placeholder="Enter your full name"
                            />
                        </div>

                        {roleSelected === 'user' && (
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">Phone Number</label>
                                <input
                                    type="tel"
                                    required
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-50 border border-brand-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40 transition-all text-gray-900"
                                    placeholder="Enter your phone number"
                                />
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1.5">Work Email</label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className={`w-full px-4 py-3 bg-gray-50 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all text-gray-900
                                ${roleSelected === 'user' ? 'border-brand-200 focus:ring-brand-500/40' : 'border-success-200 focus:ring-success-500/40'}`}
                                placeholder="Enter your work email"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1.5">Secure Password</label>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className={`w-full px-4 py-3 bg-gray-50 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all text-gray-900
                                ${roleSelected === 'user' ? 'border-brand-200 focus:ring-brand-500/40' : 'border-success-200 focus:ring-success-500/40'}`}
                                placeholder="••••••••"
                            />
                        </div>

                            <button
                                type="submit"
                                className="w-full mt-4 text-white bg-biz-black hover:bg-biz-green px-8 py-3.5 rounded-full font-bold transition-all shadow-sm flex items-center justify-center gap-2 group"
                            >
                                Sign Up
                                <ArrowRight weight="bold" className="group-hover:translate-x-1 transition-transform" />
                            </button>
                    </form>
                )}

                {!roleSelected && (
                    <div className="flex flex-col items-center justify-center text-gray-400 py-4 opacity-50">
                        Select an account type above to continue building your profile.
                    </div>
                )}

                <div className="mt-8 text-center text-sm text-gray-500 font-medium">
                    Already have an account?{' '}
                    <Link href="/login" className="text-biz-green hover:text-biz-black font-bold transition-colors">
                        Sign In
                    </Link>
                </div>
            </div>
        </div>
    );
}
