'use client';

import { Header } from "@/components/Header";
import { ArrowLeft, Article, Robot, Scales } from "@phosphor-icons/react";
import Link from "next/link";
import { useState, use, useEffect } from "react";
import { DataIngestor } from "@/components/pillars/DataIngestor";
import { ResearchAgent } from "@/components/pillars/ResearchAgent";
import { RecommendationEngine } from "@/components/pillars/RecommendationEngine";

export default function ApplicationDetail({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [activePillar, setActivePillar] = useState<'ingestion' | 'research' | 'recommendation'>('ingestion');
    const [appDetails, setAppDetails] = useState({
        company: 'Tata Motors Ltd.',
        industry: 'Automotive Sector',
        amount: '₹500 Cr Requested',
        risk: 'Medium Risk',
        riskClass: 'bg-warning-500/10 border-warning-500/20 text-warning-700'
    });

    useEffect(() => {
        if (typeof window !== 'undefined') {
            try {
                const apps = JSON.parse(localStorage.getItem('finlens_applications') || '[]');
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const found = apps.find((a: any) => a.id === id);
                if (found) {
                    let finalScore = found.score || 0;

                    let risk = 'Low Risk';
                    let riskClass = 'bg-success-500/10 border-success-500/20 text-success-700';
                    
                    if (finalScore < 50) {
                        risk = 'High Risk';
                        riskClass = 'bg-danger-500/10 border-danger-500/20 text-danger-700';
                    } else if (finalScore < 70) {
                        risk = 'Medium Risk';
                        riskClass = 'bg-warning-500/10 border-warning-500/20 text-warning-700';
                    }

                    setAppDetails({
                        company: found.company || 'Unknown Company',
                        industry: found.industry || 'Unknown Sector',
                        amount: found.amount ? `${found.amount} Requested` : 'Amount Not Specified',
                        risk,
                        riskClass
                    });
                }
            } catch (e) {
                console.error("Failed to parse applications", e);
            }
        }
    }, [id]);


    return (
        <div className="flex flex-col h-full bg-transparent">
            <Header />

            <div className="flex-1 flex flex-col h-full overflow-hidden">
                {/* Application Header */}
                <div className="flex items-start justify-between mb-8 flex-shrink-0">
                    <div className="flex items-center gap-4">
                        <Link href="/" className="p-2 glass-panel glass-panel-hover rounded-xl text-gray-400 hover:text-gray-900 transition-colors">
                            <ArrowLeft className="text-xl" />
                        </Link>
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{appDetails.company}</h1>
                                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-gray-100/50 border border-gray-200/50 text-gray-600">
                                    {id}
                                </span>
                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${appDetails.riskClass}`}>
                                    {appDetails.risk}
                                </span>
                            </div>
                            <p className="text-sm text-gray-500">{appDetails.industry} · {appDetails.amount} · Updated 10 mins ago</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button className="px-5 py-2.5 rounded-xl glass-panel glass-panel-hover text-sm font-medium text-gray-700 transition-colors">
                            Request Info
                        </button>
                        <button className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition-colors shadow-lg shadow-brand-500/30">
                            Generate CAM
                        </button>
                    </div>
                </div>

                {/* Pillars Navigation */}
                <div className="flex gap-4 mb-6 flex-shrink-0">
                    <button
                        onClick={() => setActivePillar('ingestion')}
                        className={`flex-1 flex flex-col items-center justify-center p-4 rounded-2xl border transition-all duration-300 ${activePillar === 'ingestion'
                            ? 'bg-white/80 border-brand-500/50 shadow-md shadow-brand-500/10'
                            : 'glass-panel border-white/40 hover:bg-white/60 text-gray-500'
                            }`}
                    >
                        <Article weight={activePillar === 'ingestion' ? 'fill' : 'regular'} className={`text-2xl mb-2 ${activePillar === 'ingestion' ? 'text-brand-600' : 'text-gray-400'}`} />
                        <span className={`text-sm font-bold ${activePillar === 'ingestion' ? 'text-gray-900' : ''}`}>1. Data Ingestor</span>
                        <span className="text-xs text-gray-400 font-medium">Multi-Format Extraction</span>
                    </button>

                    <button
                        onClick={() => setActivePillar('research')}
                        className={`flex-1 flex flex-col items-center justify-center p-4 rounded-2xl border transition-all duration-300 ${activePillar === 'research'
                            ? 'bg-white/80 border-brand-500/50 shadow-md shadow-brand-500/10'
                            : 'glass-panel border-white/40 hover:bg-white/60 text-gray-500'
                            }`}
                    >
                        <Robot weight={activePillar === 'research' ? 'fill' : 'regular'} className={`text-2xl mb-2 ${activePillar === 'research' ? 'text-accent-600' : 'text-gray-400'}`} />
                        <span className={`text-sm font-bold ${activePillar === 'research' ? 'text-gray-900' : ''}`}>2. Research Agent</span>
                        <span className="text-xs text-gray-400 font-medium">Digital Credit Manager</span>
                    </button>

                    <button
                        onClick={() => setActivePillar('recommendation')}
                        className={`flex-1 flex flex-col items-center justify-center p-4 rounded-2xl border transition-all duration-300 ${activePillar === 'recommendation'
                            ? 'bg-white/80 border-brand-500/50 shadow-md shadow-brand-500/10'
                            : 'glass-panel border-white/40 hover:bg-white/60 text-gray-500'
                            }`}
                    >
                        <Scales weight={activePillar === 'recommendation' ? 'fill' : 'regular'} className={`text-2xl mb-2 ${activePillar === 'recommendation' ? 'text-success-600' : 'text-gray-400'}`} />
                        <span className={`text-sm font-bold ${activePillar === 'recommendation' ? 'text-gray-900' : ''}`}>3. Recommendation Engine</span>
                        <span className="text-xs text-gray-400 font-medium">Explainable CAM & Decision</span>
                    </button>
                </div>

                {/* Dynamic Content Area */}
                <div className="flex-1 glass-panel rounded-3xl border-white/60 overflow-hidden relative p-8">
                    {activePillar === 'ingestion' && <DataIngestor />}
                    {activePillar === 'research' && <ResearchAgent />}
                    {activePillar === 'recommendation' && <RecommendationEngine />}
                </div>
            </div>
        </div>
    );
}
