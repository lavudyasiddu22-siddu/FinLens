'use client';

import Link from 'next/link';
import { ShieldCheck } from '@phosphor-icons/react';

export function MarketingNavbar() {
    return (
        <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">

                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-biz-black flex items-center justify-center shadow-md">
                            <ShieldCheck weight="fill" className="text-white text-2xl" />
                        </div>
                        <span className="text-xl font-black tracking-tighter text-biz-black font-sans">
                            Fin<span className="text-biz-green">Lens</span>
                        </span>
                    </Link>

                    {/* Center Navigation */}
                    <nav className="hidden md:flex gap-8">
                        <Link href="#platform" className="text-sm font-bold text-gray-500 hover:text-biz-black transition-colors">Platform</Link>
                        <Link href="#solutions" className="text-sm font-bold text-gray-500 hover:text-biz-black transition-colors">Solutions</Link>
                        <Link href="#ai-products" className="text-sm font-bold text-gray-500 hover:text-biz-black transition-colors">AI Products</Link>
                        <Link href="#about" className="text-sm font-bold text-gray-500 hover:text-biz-black transition-colors">About Us</Link>
                    </nav>

                    {/* CTA Buttons */}
                    <div className="flex items-center gap-4">
                        <Link href="/login" className="hidden sm:block text-sm font-bold text-biz-black hover:text-biz-green transition-colors">
                            Sign In
                        </Link>
                        <Link href="/signup" className="bg-biz-black hover:bg-biz-green text-white px-6 py-2.5 rounded-full text-sm font-bold transition-colors shadow-sm">
                            Sign Up
                        </Link>
                    </div>

                </div>
            </div>
        </header>
    );
}
