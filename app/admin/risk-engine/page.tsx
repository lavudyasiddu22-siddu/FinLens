'use client';

import { 
    ChartPieSlice, 
    WarningCircle,
    TrendUp,
    TrendDown,
    ChartLine,
    CheckCircle
} from '@phosphor-icons/react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

export default function RiskEnginePage() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [applications, setApplications] = useState<any[]>([]);

    useEffect(() => {
        const apps = JSON.parse(localStorage.getItem('finlens_applications') || '[]');
        setApplications(apps);
    }, []);

    // Calculate Dynamic Metrics
    const totalModelsRan = applications.length;
    
    // Average Score
    const totalScore = applications.reduce((sum, app) => sum + (Number(app.score) || 0), 0);
    const avgScore = totalModelsRan > 0 ? (totalScore / totalModelsRan).toFixed(1) : '0.0';

    // Risk Projections
    const safeApps = applications.filter(app => Number(app.score) >= 75).length;
    const approvalRate = totalModelsRan > 0 ? Math.round((safeApps / totalModelsRan) * 100) : 0;
    
    const highRiskApps = applications.filter(app => Number(app.score) < 50).length;
    const defaultProjection = totalModelsRan > 0 ? ((highRiskApps / totalModelsRan) * 100).toFixed(1) : '0.0';
    
    const mediumRiskApps = applications.filter(app => Number(app.score) >= 50 && Number(app.score) < 75).length;
    const medProjection = totalModelsRan > 0 ? ((mediumRiskApps / totalModelsRan) * 100).toFixed(1) : '0.0';

    // Helper for mapping scatter plot coordinates
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const mapToCoords = (app: any) => {
        // Y-axis = Score (0-100) -> CSS bottom 0-100%
        const score = Number(app.score) || 50;
        
        // X-axis = Request Amount (rough proxy for DSCR layout, map ₹1L -> ₹25Cr to 10% - 90%)
        // Remove non-numeric characters for calculation
        const rawAmount = typeof app.amount === 'string' ? app.amount.replace(/[^0-9]/g, '') : '5000000';
        const amountNum = parseInt(rawAmount) || 5000000;
        
        // Simple mapping: 1L = 10%, 25Cr = 90%
        const xPos = Math.min(Math.max((Math.log10(amountNum) - 5) * 40, 10), 90);
        
        return {
            x: `${xPos}%`,
            y: `${score}%`,
            color: score >= 75 ? 'bg-success-500' : score >= 60 ? 'bg-warning-500' : 'bg-danger-500'
        };
    };

    // Build dynamic alerts based on live data
    const dynamicAlerts = [];
    if (totalModelsRan === 0) {
        dynamicAlerts.push({
            title: 'Engine Awaiting Data',
            desc: 'The Risk Engine is currently idle. Waiting for applicant data to begin real-time model calibration and anomaly detection.',
            icon: <WarningCircle weight="fill" className="text-gray-400 text-xl shrink-0 mt-0.5" />
        });
    } else {
        if (Number(avgScore) < 50) {
            dynamicAlerts.push({
                title: 'High Portfolio Risk Warning',
                desc: 'The average portfolio risk score has dropped below 50. The model suggests extremely aggressive risk exposure across the applicant pool.',
                icon: <WarningCircle weight="fill" className="text-danger-500 text-xl shrink-0 mt-0.5" />
            });
        }
        if (highRiskApps > safeApps) {
            dynamicAlerts.push({
                title: 'Inverted Risk Matrix',
                desc: 'The volume of high-risk applications currently exceeds safe applications, indicating potential systematic adverse selection in the pipeline.',
                icon: <WarningCircle weight="fill" className="text-danger-500 text-xl shrink-0 mt-0.5" />
            });
        }
        if (approvalRate < 30) {
            dynamicAlerts.push({
                title: 'Low Conversion Pipeline',
                desc: 'The current safe-approval prediction rate is below 30%. Financial funnel efficiency may be impacted by overly restrictive modeling bounds.',
                icon: <WarningCircle weight="fill" className="text-warning-500 text-xl shrink-0 mt-0.5" />
            });
        }
        if (dynamicAlerts.length === 0) {
            dynamicAlerts.push({
                title: 'Optimal Risk Distribution',
                desc: 'The active portfolio is currently tracking within safe algorithmic bounds. No significant macro-anomalies detected across the application pool.',
                icon: <CheckCircle weight="fill" className="text-success-500 text-xl shrink-0 mt-0.5" />
            });
        }
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="mb-8">
                <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Internal Risk Scoring Engine</h1>
                <p className="text-gray-500 font-medium">Holistic view of portfolio distributions and ML model performance.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 flex flex-col items-center justify-center text-center">
                    <div className="w-12 h-12 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center mb-4">
                        <ChartLine weight="fill" className="text-2xl" />
                    </div>
                    <span className="block text-3xl font-black text-gray-900">{totalModelsRan.toLocaleString()}</span>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Total Models Ran</span>
                </div>
                
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 flex flex-col items-center justify-center text-center">
                    <div className="w-12 h-12 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center mb-4">
                        <ChartPieSlice weight="fill" className="text-2xl" />
                    </div>
                    <span className="block text-3xl font-black text-gray-900">{avgScore}</span>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Avg Portfolio Score</span>
                </div>

                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 flex flex-col items-center justify-center text-center">
                    <div className="w-12 h-12 rounded-full bg-success-50 text-success-600 flex items-center justify-center mb-4">
                        <TrendUp weight="bold" className="text-2xl" />
                    </div>
                    <span className="block text-3xl font-black text-gray-900">{approvalRate}%</span>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Low Risk Companies</span>
                </div>

                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 flex flex-col items-center justify-center text-center">
                    <div className="w-12 h-12 rounded-full bg-warning-50 text-warning-600 flex items-center justify-center mb-4">
                        <TrendUp weight="bold" className="text-2xl" />
                    </div>
                    <span className="block text-3xl font-black text-gray-900">{medProjection}%</span>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">Medium Risk Companies</span>
                </div>

                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 flex flex-col items-center justify-center text-center">
                    <div className="w-12 h-12 rounded-full bg-danger-50 text-danger-600 flex items-center justify-center mb-4">
                        <TrendDown weight="bold" className="text-2xl" />
                    </div>
                    <span className="block text-3xl font-black text-gray-900">{defaultProjection}%</span>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">High Risk Companies</span>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Model Calibration: Q4 Matrix</h2>
                    <div className="aspect-[2/1] bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-center p-8 relative overflow-hidden">
                        {/* Mock Chart Area */}
                        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 100% 100%, #10b981 0, transparent 50%), radial-gradient(circle at 0% 0%, #ef4444 0, transparent 50%)' }}></div>
                        
                        <div className="w-full h-full relative border-l-2 border-b-2 border-gray-300">
                            {/* Scatter plot dots */}
                            {totalModelsRan > 0 ? (
                                applications.map((app) => {
                                    const coords = mapToCoords(app);
                                    return (
                                        <div 
                                            key={app.id}
                                            className={cn("absolute w-4 h-4 rounded-full shadow-md cursor-pointer hover:scale-[2] transition-transform -translate-x-1/2 translate-y-1/2 group", coords.color)}
                                            style={{ left: coords.x, bottom: coords.y }}
                                        >
                                            <div className="absolute hidden group-hover:block bottom-full left-1/2 -translate-x-1/2 mb-2 bg-biz-black text-white text-xs font-bold px-3 py-2 rounded-lg whitespace-nowrap z-10 pointer-events-none">
                                                {app.company} (Score: {app.score})
                                                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-biz-black"></div>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="bg-white/90 px-4 py-2 rounded-full text-xs font-bold text-gray-500 shadow-sm border border-gray-100">No applications to plot</span>
                                </div>
                            )}

                            {/* Line */}
                            <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
                                <path d="M 0,100 Q 20,90 50,60 T 100,20" fill="none" stroke="#2563eb" strokeWidth="2" strokeDasharray="4 4" className="opacity-50" />
                            </svg>

                            {/* Labels */}
                            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs font-bold text-gray-400">DSCR (Debt Service Coverage Ratio)</div>
                            <div className="absolute top-1/2 -left-8 -translate-y-1/2 -rotate-90 text-xs font-bold text-gray-400 whitespace-nowrap">Credit Score Prediction</div>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">System Alerts</h2>
                    <ul className="space-y-4">
                        {dynamicAlerts.map((txt, index) => (
                            <li key={index} className={cn("flex gap-4 items-start", index !== dynamicAlerts.length - 1 ? "pb-4 border-b border-gray-50" : "")}>
                                {txt.icon}
                                <div>
                                    <h4 className="font-bold text-gray-900 text-sm">{txt.title}</h4>
                                    <p className="text-xs text-gray-500 mt-1">{txt.desc}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}
