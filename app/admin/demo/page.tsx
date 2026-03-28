'use client';

import Link from 'next/link';
import { ArrowLeft, PlayCircle, Robot, Database, Scales } from '@phosphor-icons/react';

export default function DemoPage() {
    return (
        <div className="flex flex-col h-full overflow-y-auto hide-scrollbar">
            {/* Top Navigation Bar with Back Button */}
            <div className="sticky top-0 z-10 flex items-center justify-between mb-8 pb-4 border-b border-gray-100 bg-white/80 backdrop-blur-md">
                <Link
                    href="/applications"
                    className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-biz-green transition-colors"
                >
                    <ArrowLeft weight="bold" />
                    Back to Dashboard
                </Link>
                <div className="px-3 py-1 bg-biz-green/10 text-biz-green rounded-full text-xs font-bold uppercase tracking-wider">
                    Interactive Demo
                </div>
            </div>

            {/* Demo Content */}
            <div className="flex-1 flex flex-col items-center justify-center text-center max-w-3xl mx-auto py-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="w-20 h-20 rounded-full bg-biz-black flex items-center justify-center mb-6 shadow-xl shadow-gray-200">
                    <PlayCircle weight="fill" className="text-biz-green text-5xl" />
                </div>

                <h1 className="text-4xl font-black text-biz-black tracking-tight mb-4">
                    FinLens Platform Demo
                </h1>

                <p className="text-lg text-gray-500 mb-12 leading-relaxed">
                    Watch how FinLens automates the end-to-end preparation of a Comprehensive Credit Appraisal Memo by ingesting multi-source data and synthesizing primary intelligence.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
                    <div className="p-6 rounded-[2rem] bg-gray-50 border border-gray-100 hover:border-biz-green/30 transition-colors text-left group">
                        <Database weight="duotone" className="text-3xl text-gray-400 group-hover:text-biz-green transition-colors mb-4" />
                        <h3 className="font-bold text-biz-black mb-2">1. Ingestion</h3>
                        <p className="text-sm text-gray-500">See how structured and unstructured documents are parsed in seconds.</p>
                    </div>

                    <div className="p-6 rounded-[2rem] bg-gray-50 border border-gray-100 hover:border-biz-green/30 transition-colors text-left group">
                        <Robot weight="duotone" className="text-3xl text-gray-400 group-hover:text-biz-green transition-colors mb-4" />
                        <h3 className="font-bold text-biz-black mb-2">2. Research</h3>
                        <p className="text-sm text-gray-500">Watch the Digital Credit Manager crawl the web for external intelligence.</p>
                    </div>

                    <div className="p-6 rounded-[2rem] bg-gray-50 border border-gray-100 hover:border-biz-green/30 transition-colors text-left group">
                        <Scales weight="duotone" className="text-3xl text-gray-400 group-hover:text-biz-green transition-colors mb-4" />
                        <h3 className="font-bold text-biz-black mb-2">3. Recommendation</h3>
                        <p className="text-sm text-gray-500">Review the AI-generated CAM and the explainable logic.</p>
                    </div>
                </div>

                <div className="mt-16 text-center w-full aspect-video bg-gray-100 rounded-[2rem] border-2 border-dashed border-gray-200 flex items-center justify-center shadow-inner relative overflow-hidden group">
                    <div className="absolute inset-0 bg-biz-black/5 group-hover:bg-biz-black/0 transition-colors z-10" />
                    <div className="text-gray-400 font-bold flex flex-col items-center gap-3 relative z-20 group-hover:scale-105 transition-transform">
                        <PlayCircle weight="fill" className="text-6xl text-gray-300 group-hover:text-biz-green transition-colors" />
                        Click to play demonstration video
                    </div>
                </div>
            </div>
        </div>
    );
}
