'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, ArrowRight, EnvelopeSimple } from '@phosphor-icons/react';

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleReset = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Mock email submission
        if (email) {
            setIsSubmitted(true);
        }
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

            <div className="w-full max-w-md bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8 sm:p-10 relative overflow-hidden transition-all duration-500 mb-10">
                {!isSubmitted ? (
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="mb-6">
                            <Link href="/login" className="text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors inline-block">
                                ← Back to Login
                            </Link>
                        </div>
                        <h1 className="text-2xl font-bold text-biz-black mb-2 text-center">Reset Password</h1>
                        <p className="text-sm text-gray-500 mb-8 text-center font-medium">Enter your email address and we'll send you a link to reset your password.</p>

                        <form onSubmit={handleReset} className="space-y-5">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-1.5">Email ID</label>
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 focus:border-biz-green focus:ring-biz-green/40 rounded-xl text-sm focus:outline-none focus:ring-2 transition-all text-gray-900"
                                    placeholder="name@company.com"
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full mt-4 text-white bg-biz-black hover:bg-biz-green px-8 py-3.5 rounded-full font-bold transition-all shadow-sm flex items-center justify-center gap-2 group"
                            >
                                Send Reset Link
                                <ArrowRight weight="bold" className="group-hover:translate-x-1 transition-transform" />
                            </button>
                        </form>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center space-y-4 py-4 animate-in fade-in zoom-in duration-500">
                        <div className="w-20 h-20 rounded-full bg-success-50 flex items-center justify-center border-4 border-success-100">
                            <EnvelopeSimple className="text-4xl text-success-600" weight="duotone" />
                        </div>
                        <h2 className="text-xl font-bold text-gray-900 mt-4 text-center">Check Your Inbox</h2>
                        <p className="text-sm text-gray-500 text-center mb-6">
                            We've sent a password reset link to <br/>
                            <span className="font-bold text-gray-900">{email}</span>
                        </p>
                        
                        <button
                            onClick={() => setIsSubmitted(false)}
                            className="text-sm font-bold text-gray-500 hover:text-biz-black transition-colors"
                        >
                            Didn't receive it? Try again
                        </button>
                    </div>
                )}
                
                <div className="mt-8 text-center text-sm text-gray-500 font-medium">
                    Remember your password?{' '}
                    <Link href="/login" className="text-biz-green hover:text-biz-black font-bold transition-colors">
                        Sign In
                    </Link>
                </div>
            </div>
        </div>
    );
}
