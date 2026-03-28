'use client';

import {
    TerminalWindow,
    GlobeHemisphereWest,
    Gavel,
    NewspaperClipping,
    NotePencil,
    PaperPlaneRight,
    ShieldWarning,
    CheckCircle,
    Brain
} from "@phosphor-icons/react";
import { useState, useEffect, useRef } from "react";

const AGENT_CRAWL_STEPS = [
    { id: 1, text: "Initializing Research Agent for Tata Motors Ltd.", type: "system", icon: TerminalWindow },
    { id: 2, text: "Querying external DB [MCA Portal]: Retrieving Director Identification Numbers (DINs)...", type: "action", icon: GlobeHemisphereWest },
    { id: 3, text: "Match found: N Chandrasekaran (DIN: 00121863) - Clean history verified.", type: "success", icon: CheckCircle },
    { id: 4, text: "Web crawler initiated: Scanning news outlets for 'Tata Motors Automotive Sector Headwinds'", type: "action", icon: NewspaperClipping },
    { id: 5, text: "Extracted insight: 'EV adoption slowing in EU markets, potential 5% revenue impact in FY26.'", type: "warning", icon: ShieldWarning },
    { id: 6, text: "Accessing e-Courts portal via API...", type: "action", icon: Gavel },
    { id: 7, text: "Scanning 14 open litigations...", type: "action", icon: Gavel },
    { id: 8, text: "Result: 12 labor disputes (standard for manufacturing). 2 IP infringement cases (Pending - Low risk weighting).", type: "success", icon: CheckCircle },
    { id: 9, text: "Synthesizing secondary research intelligence...", type: "system", icon: Brain },
];

export function ResearchAgent() {
    const [logs, setLogs] = useState<typeof AGENT_CRAWL_STEPS>([]);
    const [userNote, setUserNote] = useState("");
    const [isNoteSubmitted, setIsNoteSubmitted] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Simulate typing effect for the agent terminal
    useEffect(() => {
        let currentIdx = 0;
        const interval = setInterval(() => {
            if (currentIdx < AGENT_CRAWL_STEPS.length) {
                setLogs(prev => [...prev, AGENT_CRAWL_STEPS[currentIdx]]);
                currentIdx++;
                // Auto-scroll logic
                if (scrollRef.current) {
                    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
                }
            } else {
                clearInterval(interval);
            }
        }, 1800); // 1.8s delay between lines

        return () => clearInterval(interval);
    }, []);

    const handleNoteSubmit = () => {
        if (!userNote.trim()) return;
        setIsNoteSubmitted(true);
        // Add primary insight to the terminal feed
        setTimeout(() => {
            setLogs(prev => [...prev, {
                id: Date.now(),
                text: `NEW PRIMARY INSIGHT ADDED: "${userNote}" - Recalibrating overall risk score...`,
                type: "system",
                icon: NotePencil
            }]);
            setTimeout(() => {
                setLogs(prev => [...prev, {
                    id: Date.now(),
                    text: `ACTION TAKEN: Adjusted capacity projection based on field visit. Risk premium lowered by 0.25%.`,
                    type: "success",
                    icon: CheckCircle
                }]);
                // Scroll down
                if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
            }, 1500);
        }, 500);
    };

    return (
        <div className="h-full flex gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* Live Terminal / Web-Scale Crawler */}
            <div className="flex-1 glass-panel rounded-3xl overflow-hidden flex flex-col font-mono relative border-white/60">
                <div className="bg-gray-900/5 px-4 py-3 flex items-center justify-between border-b border-gray-200/50">
                    <div className="flex items-center gap-3">
                        <GlobeHemisphereWest weight="duotone" className="text-brand-600 text-lg animate-spin-slow" />
                        <span className="text-sm font-semibold text-gray-700 tracking-wide">DIGITAL_CREDIT_MANAGER_V4</span>
                    </div>
                    <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-danger-400" />
                        <div className="w-3 h-3 rounded-full bg-warning-400" />
                        <div className="w-3 h-3 rounded-full bg-success-400" />
                    </div>
                </div>

                <div
                    ref={scrollRef}
                    className="flex-1 p-6 overflow-y-auto space-y-4 text-sm"
                >
                    {logs.map((log) => {
                        const Icon = log.icon;
                        let textColorClass = "text-gray-600";
                        let bgClass = "bg-gray-50/50";
                        let iColorClass = "text-gray-400";

                        if (log.type === 'action') {
                            iColorClass = "text-brand-500 animate-pulse";
                            textColorClass = "text-gray-700 font-medium";
                        } else if (log.type === 'success') {
                            iColorClass = "text-success-500";
                            textColorClass = "text-success-700";
                            bgClass = "bg-success-50/50";
                        } else if (log.type === 'warning') {
                            iColorClass = "text-warning-500";
                            textColorClass = "text-warning-700";
                            bgClass = "bg-warning-50/50";
                        } else if (log.type === 'system') {
                            textColorClass = "text-accent-600 font-bold tracking-tight";
                            iColorClass = "text-accent-500";
                        }

                        return (
                            <div key={log.id} className={`flex gap-3 p-3 rounded-xl animate-in slide-in-from-left-4 fade-in duration-300 ${bgClass} border border-white/40`}>
                                <Icon className={`text-xl mt-0.5 flex-shrink-0 ${iColorClass}`} weight="duotone" />
                                <p className={`${textColorClass} leading-relaxed font-mono text-[13px]`} style={{ wordBreak: 'break-word' }}>
                                    {log.text}
                                </p>
                            </div>
                        )
                    })}
                    {logs.length < AGENT_CRAWL_STEPS.length && (
                        <div className="flex items-center gap-2 text-brand-500 p-3">
                            <div className="w-1.5 h-4 bg-brand-500 animate-pulse" />
                            <span className="text-xs">Crawling external sources...</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Primary Insights Integration Portal */}
            <div className="w-1/3 flex flex-col gap-6">
                <div className="glass-panel flex-1 rounded-3xl p-6 flex flex-col items-center justify-center text-center">
                    <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center text-white mb-6 shadow-lg shadow-accent-500/30 transform rotate-3">
                        <Brain weight="duotone" className="text-3xl" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Primary Intelligence</h3>
                    <p className="text-sm text-gray-500 mb-8 leading-relaxed">
                        Integrate qualitative human observations from site visits and management interviews. AI will extract sentiment and adjust conditions dynamically.
                    </p>

                    <div className="w-full relative">
                        <textarea
                            value={userNote}
                            onChange={(e) => setUserNote(e.target.value)}
                            disabled={isNoteSubmitted}
                            placeholder="e.g., Factory found operating at 95% capacity. Management team highly experienced, but noted slight supply chain delays due to Red Sea crisis."
                            className="w-full h-40 rounded-2xl border border-gray-200 p-4 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-accent-500/50 resize-none placeholder:text-gray-400 disabled:opacity-50 disabled:bg-gray-50 bg-white/60 backdrop-blur-sm"
                        />
                        {!isNoteSubmitted ? (
                            <button
                                onClick={handleNoteSubmit}
                                className="absolute bottom-3 right-3 p-2 rounded-xl bg-accent-600 hover:bg-accent-700 text-white transition-colors flex items-center justify-center disabled:opacity-50 shadow-md"
                                disabled={!userNote.trim()}
                            >
                                <PaperPlaneRight weight="fill" />
                            </button>
                        ) : (
                            <div className="absolute inset-0 rounded-2xl bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center text-success-600 font-medium">
                                <CheckCircle weight="fill" className="text-4xl mb-2" />
                                <span>Insight Ingested</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

        </div>
    );
}
