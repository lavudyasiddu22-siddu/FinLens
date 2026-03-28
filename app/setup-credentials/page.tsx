'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, ArrowRight, WarningCircle } from '@phosphor-icons/react';

export default function SetupCredentialsPage() {
    const router = useRouter();

    const [name, setName] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [email, setEmail] = useState('');
    const [role, setRole] = useState('');

    useEffect(() => {
        const pendingEmail = localStorage.getItem('finlens_pending_setup_email');
        const pendingRole = localStorage.getItem('finlens_pending_setup_role');

        if (!pendingEmail || !pendingRole) {
            router.push('/login');
        } else {
            setEmail(pendingEmail);
            setRole(pendingRole);
        }
    }, [router]);

    const handleSetup = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!name || !password || !confirmPassword) {
            setError('Please fill out all fields.');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters long.');
            return;
        }

        // Look up the user in the dynamic user registry
        const existingUsers = JSON.parse(localStorage.getItem('finlens_custom_users') || '[]');
        const userIndex = existingUsers.findIndex((u: any) => u.email === email);

        if (userIndex !== -1) {
            existingUsers[userIndex].name = name;
            existingUsers[userIndex].password = password;
            existingUsers[userIndex].hasSetupCredentials = true;
            
            localStorage.setItem('finlens_custom_users', JSON.stringify(existingUsers));
            localStorage.setItem('finlens_role', role);
            localStorage.setItem('finlens_custom_session', JSON.stringify(existingUsers[userIndex]));
            
            cleanupAndRedirect(role === 'admin' ? '/admin/dashboard' : '/user/dashboard');
        } else {
            setError('User records could not be found. Please contact support.');
        }
    };

    const cleanupAndRedirect = (path: string) => {
        localStorage.removeItem('finlens_pending_setup_email');
        localStorage.removeItem('finlens_pending_setup_role');
        router.push(path);
    };

    return (
        <div className="min-h-screen bg-biz-bg flex flex-col justify-center items-center p-4">
            <Link href="/" className="flex items-center gap-3 mb-10 group">
                <div className="w-12 h-12 rounded-full bg-biz-black flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                    <ShieldCheck weight="fill" className="text-white text-3xl" />
                </div>
                <span className="text-3xl font-black tracking-tighter text-biz-black font-sans">
                    Fin<span className="text-biz-green">Lens</span>
                </span>
            </Link>

            <div className="w-full max-w-md bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8 sm:p-10 mb-10 overflow-hidden transition-all duration-300">
                <h1 className="text-2xl font-bold text-biz-black mb-2 text-center">Complete Setup</h1>
                <p className="text-sm text-gray-500 mb-8 text-center font-medium">Please set up your preferred name and a secure password.</p>

                {error && (
                    <div className="mb-6 p-3 bg-danger-50 text-danger-600 rounded-xl text-sm font-medium flex items-start gap-2 border border-danger-100 animate-in fade-in">
                        <WarningCircle weight="fill" className="text-lg mt-0.5 shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSetup} className="space-y-5">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Full Name</label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 focus:border-biz-green focus:ring-biz-green/40 rounded-xl text-sm focus:outline-none focus:ring-2 transition-all text-gray-900"
                            placeholder="Enter your full name"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1.5">New Password</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 focus:border-biz-green focus:ring-biz-green/40 rounded-xl text-sm focus:outline-none focus:ring-2 transition-all text-gray-900"
                            placeholder="••••••••"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1.5">Confirm Password</label>
                        <input
                            type="password"
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 focus:border-biz-green focus:ring-biz-green/40 rounded-xl text-sm focus:outline-none focus:ring-2 transition-all text-gray-900"
                            placeholder="••••••••"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full mt-4 text-white bg-biz-black hover:bg-biz-green px-8 py-3.5 rounded-full font-bold transition-all shadow-sm flex items-center justify-center gap-2 group"
                    >
                        Save & Continue to Dashboard
                        <ArrowRight weight="bold" className="group-hover:translate-x-1 transition-transform" />
                    </button>
                </form>
            </div>
        </div>
    );
}
