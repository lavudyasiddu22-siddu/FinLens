'use client';

import {
    LightbulbFilament,
    ShieldCheck,
    Bank,
    FileText,
    DownloadSimple,
    Info
} from "@phosphor-icons/react";

const FIVE_CS = [
    { name: "Character", score: 92, status: "Strong", note: "Clean MCA history, N Chandrasekaran verified." },
    { name: "Capacity", score: 78, status: "Adequate", note: "Operating at 95% capacity; strong DSCR." },
    { name: "Capital", score: 85, status: "Strong", note: "Healthy D/E ratio at 1.2x. Consistent dividends." },
    { name: "Collateral", score: 65, status: "Marginal", note: "Plant & machinery deprecating. Limited real estate pledge." },
    { name: "Conditions", score: 88, status: "Strong", note: "Sector headwinds offset by strong EV pipeline." },
];

export function RecommendationEngine() {
    return (
        <div className="h-full flex gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* 5 C's Visual Breakdown */}
            <div className="w-1/3 flex flex-col gap-6">
                <div className="glass-panel flex-1 rounded-3xl p-6 flex flex-col items-center justify-center text-center">
                    <div className="relative w-40 h-40 mb-4">
                        <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90 text-success-500 font-sans">
                            <path
                                className="text-gray-100"
                                strokeDasharray="100, 100"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                stroke="currentColor" strokeWidth="3" fill="none"
                            />
                            <path
                                className="text-success-500 transition-all duration-1000 ease-out"
                                strokeDasharray="81.6, 100" /* (Average of 5Cs ~81.6) */
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round"
                                style={{ animation: 'dash 1.5s ease-out forwards' }}
                            />
                            <text x="18" y="20.5" className="text-3xl font-bold fill-gray-900 absolute" style={{ transform: 'rotate(90deg)', transformOrigin: 'center' }} textAnchor="middle">
                                82
                            </text>
                        </svg>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Composite AI Score</h3>
                    <p className="text-sm text-gray-500 mb-4 font-medium">Out of 100 (Investment Grade)</p>
                    <span className="px-4 py-1.5 rounded-xl bg-success-50 text-success-700 font-bold border border-success-200 shadow-sm">
                        Approved (Subject to conditions)
                    </span>
                </div>

                <div className="glass-panel rounded-3xl p-6">
                    <h3 className="font-bold text-gray-900 mb-4">The Five Cs Analysis</h3>
                    <div className="space-y-4">
                        {FIVE_CS.map(c => (
                            <div key={c.name}>
                                <div className="flex justify-between items-center mb-1 text-sm">
                                    <span className="font-medium text-gray-700">{c.name}</span>
                                    <span className={`font-bold ${c.score >= 80 ? 'text-success-600' : c.score >= 70 ? 'text-warning-600' : 'text-danger-600'}`}>{c.score} / 100</span>
                                </div>
                                <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden mb-1">
                                    <div className={`h-full rounded-full ${c.score >= 80 ? 'bg-success-500' : c.score >= 70 ? 'bg-warning-500' : 'bg-danger-500'}`} style={{ width: `${c.score}%` }} />
                                </div>
                                <p className="text-[11px] text-gray-500 leading-tight">{c.note}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Structured Proposal & Logic */}
            <div className="flex-1 flex flex-col gap-6">

                <div className="glass-panel rounded-3xl p-8 flex items-center justify-between border-brand-200">
                    <div>
                        <p className="text-sm font-semibold text-brand-600 uppercase tracking-widest mb-1">AI Recommendation</p>
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">₹480 Cr Limit</h2>
                        <p className="text-gray-500 flex items-center gap-2">
                            <Bank weight="fill" className="text-gray-400" />
                            Suggested Interest Rate: <strong>8.75% p.a.</strong> (MCLR + 1.25% Premium)
                        </p>
                    </div>
                    <div className="w-16 h-16 rounded-full bg-brand-50 border-4 border-white shadow-xl shadow-brand-500/20 flex items-center justify-center text-brand-500 text-3xl shrink-0">
                        <ShieldCheck weight="fill" />
                    </div>
                </div>

                <div className="glass-panel flex-1 rounded-3xl p-8 flex flex-col relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-accent-100/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

                    <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2 relative z-10">
                        <LightbulbFilament weight="fill" className="text-accent-500 text-xl" />
                        Explainable Decision Logic
                    </h3>

                    <div className="space-y-5 flex-1 overflow-y-auto relative z-10 text-sm leading-relaxed text-gray-600">
                        <div className="p-4 rounded-2xl bg-white/60 border border-gray-100">
                            <p className="mb-2"><strong className="text-gray-900">Why ₹480 Cr instead of requested ₹500 Cr?</strong></p>
                            <p>The Recommendation Engine adjusted the limit downward by ₹20 Cr. The structured synthesis of GST returns (Q3) verified strong cash flows, but primary intelligence entered by the Credit Officer (&quot;supply chain delays due to Red Sea crisis&quot;) combined with the web-crawled sector headwinds led the model to enforce a slight liquidity buffer constraint.</p>
                        </div>

                        <div className="p-4 rounded-2xl bg-white/60 border border-gray-100">
                            <p className="mb-2"><strong className="text-gray-900">Why 8.75% Interest Rate?</strong></p>
                            <p>Risk premium is benchmarked against the composite 5C score of 82. The strong &apos;Character&apos; and &apos;Capital&apos; metrics offset the temporary &apos;Conditions&apos;. Total risk premium assigned is 1.25% over 1Y MCLR.</p>
                        </div>

                        <div className="p-4 rounded-2xl bg-warning-50/50 border border-warning-100/50 flex gap-3 text-warning-800">
                            <Info weight="fill" className="text-xl flex-shrink-0 mt-0.5" />
                            <p><strong>Covenant Requirement:</strong> Model demands a specific covenant that the company must maintain a DSCR &gt; 1.5x throughout the tenor, given the marginal &apos;Collateral&apos; score (65/100).</p>
                        </div>
                    </div>

                    <div className="mt-6 pt-6 border-t border-gray-100 flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-3">
                            <FileText className="text-3xl text-gray-400" />
                            <div>
                                <h4 className="font-bold text-gray-900">Comprehensive Appraisal Memo</h4>
                                <p className="text-xs text-gray-500">Auto-generated DOCX/PDF with full details</p>
                            </div>
                        </div>
                        <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-medium transition-colors shadow-lg">
                            <DownloadSimple weight="bold" />
                            Download CAM
                        </button>
                    </div>
                </div>

            </div>

        </div>
    );
}
