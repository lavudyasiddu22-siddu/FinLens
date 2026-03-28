'use client';

import { useState, useEffect } from 'react';
import { Cpu, WarningCircle, ShieldCheck, Terminal, Heartbeat } from '@phosphor-icons/react';

export default function AIMonitorPage() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [events, setEvents] = useState<any[]>([]);
    const [health, setHealth] = useState(100);

    // Terminal window control states
    const [terminalClosed, setTerminalClosed] = useState(false);
    const [terminalMinimized, setTerminalMinimized] = useState(false);
    const [terminalFullscreen, setTerminalFullscreen] = useState(false);

    useEffect(() => {
        const appsStr = localStorage.getItem('finlens_applications');
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let apps: any[] = [];
        if (appsStr) {
            try { apps = JSON.parse(appsStr); } catch(e){}
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const generatedLogs: any[] = [];
        let anomalyCount = 0;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        apps.forEach((a: any, i: number) => {
            const timeOffset = new Date(a.date || Date.now()).getTime();

            generatedLogs.push({
                id: `trace_${i}`,
                type: 'info',
                message: `[ROUTER] Application ${a.id || `APP-${1000+i}`} ingested from ${a.company || 'Unknown Corp'}. Formatting payload routing to ${a.bankName || 'Orphan Node'}.`,
                timestamp: new Date(timeOffset - 1000).toISOString()
            });

            if ((a.status || '').toLowerCase() === 'rejected') {
                anomalyCount++;
                generatedLogs.push({
                    id: `warn_${i}`,
                    type: 'warning',
                    message: `[AI_RISK] High deviation detected in requested volume (${a.amount || 'N/A'}). Marking Application ${a.id || `APP-${1000+i}`} as HIGH RISK profile.`,
                    timestamp: new Date(timeOffset + 500).toISOString()
                });
                generatedLogs.push({
                    id: `err_${i}`,
                    type: 'error',
                    message: `[DECISION_ENGINE] Auto-Reject triggered for ${a.company || 'Unknown Corp'} by strict active credit policies. Network isolated.`,
                    timestamp: new Date(timeOffset + 2500).toISOString()
                });
            } else if ((a.status || '').toLowerCase() === 'approved') {
                generatedLogs.push({
                    id: `succ_${i}`,
                    type: 'success',
                    message: `[AI_RISK] Credit footprint verified for ${a.company || 'Unknown Corp'}. Parameters within nominal thresholds. Dispatching Approval.`,
                    timestamp: new Date(timeOffset + 2000).toISOString()
                });
            } else {
                generatedLogs.push({
                    id: `proc_${i}`,
                    type: 'info',
                    message: `[WORKFLOW] Application ${a.id || `APP-${1000+i}`} suspended in active review queue. Awaiting multi-band authorization.`,
                    timestamp: new Date(timeOffset + 1500).toISOString()
                });
            }
        });

        generatedLogs.push({
            id: 'live_ping',
            type: 'system',
            message: `[SYSTEM] Data Stream active. Port connected. Listening for real-time FinLens algorithmic sub-routines...`,
            timestamp: new Date().toISOString()
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        generatedLogs.sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        setEvents(generatedLogs);

        const healthPenalty = anomalyCount * 3.5;
        setHealth(parseFloat(Math.max(20, 100 - healthPenalty).toFixed(1)));

    }, []);

    const [glitchText, setGlitchText] = useState('NOMINAL');
    
    useEffect(() => {
        if (health < 80) setGlitchText('ANOMALIES DETECTED');
        if (health < 50) setGlitchText('SYSTEM STRESSED');
    }, [health]);

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-7xl mx-auto">
            <header className="mb-0 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">AI Subsystem Monitor</h1>
                    <p className="text-gray-500 font-medium">Deep-system diagnostic and algorithmic observation deck.</p>
                </div>
                <div className="flex gap-4">
                    <div className="bg-biz-black px-6 py-3 rounded-xl border border-gray-700 shadow-lg flex items-center gap-3">
                        <Heartbeat weight="fill" className={`text-2xl ${health < 80 ? 'text-red-500 animate-pulse' : 'text-blue-400 animate-pulse'}`} />
                        <div>
                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Network Health</div>
                            <div className={`text-lg font-black font-mono leading-none mt-1 ${health < 80 ? 'text-red-400' : 'text-green-400'}`}>{health}%</div>
                        </div>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-4">
                {/* Visualizer Panel */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-biz-black rounded-[2rem] p-8 border border-gray-700 shadow-xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform duration-1000">
                            <Cpu weight="fill" className={`text-9xl ${health < 80 ? 'text-red-500' : 'text-blue-500'}`} />
                        </div>
                        <div className="relative z-10 flex flex-col items-center justify-center py-8">
                            <div className={`w-32 h-32 rounded-full border-[6px] border-dashed border-gray-700 flex items-center justify-center animate-spin-slow mb-6
                                ${health < 80 ? 'shadow-[0_0_40px_rgba(239,68,68,0.2)]' : 'shadow-[0_0_40px_rgba(59,130,246,0.2)]'}`}>
                                <div className={`w-28 h-28 rounded-full border-4 border-solid flex items-center justify-center animate-pulse
                                    ${health < 80 ? 'border-red-500/50' : 'border-blue-500/50'}`}>
                                    <ShieldCheck weight="duotone" className={`text-5xl ${health < 80 ? 'text-red-400' : 'text-blue-400'}`} />
                                </div>
                            </div>
                            <h3 className={`text-xl font-black tracking-widest ${health < 80 ? 'text-red-500 animate-pulse' : 'text-white'}`}>{glitchText}</h3>
                            <p className="text-gray-500 text-xs font-bold mt-2 text-center uppercase tracking-wider">Algorithmic Risk Core</p>
                        </div>
                    </div>

                    <div className="bg-white rounded-[2rem] p-6 border border-gray-100 shadow-sm">
                        <h3 className="text-gray-900 font-black mb-4 flex items-center gap-2"><WarningCircle weight="bold" className="text-amber-500"/> Core Metrics</h3>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                                    <span>Ingestion Rate</span>
                                    <span>High</span>
                                </div>
                                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-blue-500 rounded-full" style={{ width: '85%' }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                                    <span>Threat Mitigation</span>
                                    <span>{health < 80 ? 'Active' : 'Standby'}</span>
                                </div>
                                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                                    <div className={`h-full rounded-full ${health < 80 ? 'bg-amber-500' : 'bg-gray-300'}`} style={{ width: health < 80 ? '60%' : '10%' }}></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Terminal Window */}
                {!terminalClosed && (
                <div className={`bg-biz-black rounded-[2rem] border border-gray-700 shadow-2xl overflow-hidden flex flex-col transition-all duration-500 ${terminalFullscreen ? 'fixed inset-4 z-50 lg:col-span-2' : 'lg:col-span-2'}`}>
                    <div className="bg-gray-900 px-6 py-4 flex items-center justify-between border-b border-gray-700">
                        <div className="flex items-center gap-3">
                            <Terminal className="text-green-400 text-xl" />
                            <span className="text-green-400 font-mono text-xs font-bold tracking-widest uppercase">System Execution Log</span>
                        </div>
                        <div className="flex gap-2.5">
                            <button onClick={() => setTerminalClosed(true)} className="w-3.5 h-3.5 rounded-full bg-red-500 hover:bg-red-400 transition-colors cursor-pointer hover:scale-125 transform" title="Close Terminal"></button>
                            <button onClick={() => setTerminalMinimized(!terminalMinimized)} className="w-3.5 h-3.5 rounded-full bg-amber-500 hover:bg-amber-400 transition-colors cursor-pointer hover:scale-125 transform" title="Minimize Terminal"></button>
                            <button onClick={() => setTerminalFullscreen(!terminalFullscreen)} className="w-3.5 h-3.5 rounded-full bg-green-500 hover:bg-green-400 transition-colors cursor-pointer hover:scale-125 transform" title="Fullscreen Terminal"></button>
                        </div>
                    </div>
                    
                    <div className={`p-6 font-mono text-xs flex-1 overflow-y-auto flex flex-col-reverse space-y-reverse space-y-3 transition-all duration-500 ${terminalMinimized ? 'max-h-0 p-0 overflow-hidden' : terminalFullscreen ? 'max-h-[80vh]' : 'max-h-[600px]'}`}>
                        {events.length === 0 ? (
                            <div className="text-gray-500 animate-pulse">Awaiting matrix input...</div>
                        ) : (
                            events.map((ev) => (
                                <div key={ev.id} className="leading-relaxed border-l-2 border-transparent pl-3 flex flex-col gap-1 transition-all group hover:border-blue-500/30 hover:bg-white/5 p-2 rounded-r-lg">
                                    <span className="text-gray-500 text-[10px]">{ev.timestamp}</span>
                                    <span style={{
                                        color: ev.type === 'error' ? '#f87171' : 
                                               ev.type === 'warning' ? '#fbbf24' : 
                                               ev.type === 'success' ? '#34d399' : 
                                               ev.type === 'system' ? '#93c5fd' : 
                                               '#9ca3af',
                                        fontWeight: (ev.type === 'error' || ev.type === 'system') ? 700 : 400
                                    }}>
                                        {ev.type === 'error' && '> [FATAL] '}
                                        {ev.type === 'warning' && '> [WARN] '}
                                        {ev.type === 'success' && '> [OK] '}
                                        {ev.message}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
                )}

                {/* Reopen Terminal Button (shown when terminal is closed) */}
                {terminalClosed && (
                    <div className="lg:col-span-2 bg-white rounded-[2rem] border border-gray-100 shadow-sm p-12 flex flex-col items-center justify-center">
                        <Terminal className="text-gray-300 text-5xl mb-4" />
                        <p className="text-gray-500 font-bold text-sm mb-4">Terminal session ended.</p>
                        <button 
                            onClick={() => setTerminalClosed(false)} 
                            className="px-6 py-3 bg-biz-black hover:bg-biz-green text-white rounded-full font-bold transition-colors shadow-sm"
                        >
                            Relaunch Terminal
                        </button>
                    </div>
                )}
            </div>

            {/* Fullscreen backdrop overlay */}
            {terminalFullscreen && (
                <div className="fixed inset-0 bg-black/60 z-40" onClick={() => setTerminalFullscreen(false)}></div>
            )}

            <style jsx global>{`
                @keyframes spin-slow {
                    to {
                        transform: rotate(360deg);
                    }
                }
                .animate-spin-slow {
                    animation: spin-slow 15s linear infinite;
                }
            `}</style>
        </div>
    );
}
