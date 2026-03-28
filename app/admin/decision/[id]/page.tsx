'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    CheckCircle,
    XCircle,
    Clock,
    ChatCircleText,
    Scales,
    Info,
    ArrowRight
} from '@phosphor-icons/react';
import Link from 'next/link';

export default function LoanDecisionPanelPage() {
    const params = useParams();
    const router = useRouter();
    const [application, setApplication] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [officerNotes, setOfficerNotes] = useState('');

    useEffect(() => {
        const appId = params.id as string;
        if (!appId) return;

        const apps = JSON.parse(localStorage.getItem('finlens_applications') || '[]');
        const found = apps.find((a: any) => a.id === appId);
        
        if (found) {
            // Keep the true system applicant score unmodified
            // found.score is preserved

            setApplication(found);
            // Pre-fill some generic notes based on score if empty
            if (!found.notes) {
                setOfficerNotes(
                    found.score >= 75 ? 'The company shows strong revenue growth and healthy margins. Recommend approval.' :
                    found.score >= 50 ? 'The company shows decent revenue growth, but the DSCR is somewhat tight. Recommend approval but with an added covenant regarding minimum liquidity.' :
                    'Significant risks identified in the financial statements. Recommend rejection.'
                );
            }
        }
        setLoading(false);
    }, [params.id]);

    const handleDecision = (newStatus: 'approved' | 'rejected' | 'info_requested') => {
        if (!application) return;

        const apps = JSON.parse(localStorage.getItem('finlens_applications') || '[]');
        const appIndex = apps.findIndex((a: any) => a.id === application.id);
        
        if (appIndex !== -1) {
            apps[appIndex].status = newStatus;
            apps[appIndex].decisionNotes = officerNotes;
            apps[appIndex].decisionDate = new Date().toISOString();
            localStorage.setItem('finlens_applications', JSON.stringify(apps));
            
            // Navigate back to applications list
            router.push('/admin/applications');
        }
    };

    if (loading) {
        return <div className="p-8 text-center text-gray-500">Loading application data...</div>;
    }

    if (!application) {
        return (
            <div className="p-8 text-center">
                <h2 className="text-xl font-bold text-gray-900 mb-2">Application Not Found</h2>
                <p className="text-gray-500 mb-6">The requested application ID does not exist or you do not have permission to view it.</p>
                <button onClick={() => router.push('/admin/applications')} className="px-6 py-2 bg-biz-black text-white rounded-xl font-bold">Back to Applications</button>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-5xl mx-auto">
            <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Loan Decision Panel</h1>
                    <p className="text-gray-500 font-medium">Final approval interface aggregating all AI risk signals.</p>
                </div>
                <div className="flex gap-2 bg-gray-100 p-1.5 rounded-full items-center">
                    <span className="px-4 py-1.5 rounded-full bg-white font-bold text-sm shadow-sm text-gray-900">{application.id}</span>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    {/* Application Summary */}
                    <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8">
                        <div className="flex justify-between items-start mb-6 pb-6 border-b border-gray-100">
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 mb-1">{application.company || 'New Applicant'}</h2>
                                <p className="text-sm font-bold text-gray-500 mb-2">{application.type || 'Working Capital Loan'} • {application.amount}</p>
                                <p className="text-xs text-gray-400 font-medium flex items-center gap-1">
                                    <Clock weight="bold" /> 
                                    Submitted: {application.createdAt ? new Date(application.createdAt).toLocaleString() : 'N/A'}
                                </p>
                            </div>
                            <div className="text-right">
                                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">System Recommendation</div>
                                {application.score >= 75 ? (
                                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-success-50 text-success-700 rounded-lg text-sm font-bold border border-success-100">
                                        <CheckCircle weight="fill" /> Recommended Approve
                                    </div>
                                ) : application.score >= 50 ? (
                                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-warning-50 text-warning-700 rounded-lg text-sm font-bold border border-warning-100">
                                        <Clock weight="fill" /> Review Required
                                    </div>
                                ) : (
                                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-danger-50 text-danger-700 rounded-lg text-sm font-bold border border-danger-100">
                                        <XCircle weight="fill" /> High Risk Detected
                                    </div>
                                )}
                            </div>
                        </div>

                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 md:col-span-4">
                                <span className="block text-[10px] font-bold text-gray-400 uppercase mb-3">AI Credit Risk Score</span>
                                <div className="grid grid-cols-3 gap-4">
                                    <div>
                                        <div className="text-xs text-gray-500 font-medium mb-0.5">Credit Score</div>
                                        <div className={`font-black text-xl ${application.score >= 75 ? 'text-success-600' : application.score >= 50 ? 'text-warning-600' : 'text-danger-600'}`}>
                                            {application.score}/100
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-gray-500 font-medium mb-0.5">Risk Level</div>
                                        <div className={`font-black text-xl ${application.score >= 75 ? 'text-success-600' : application.score >= 50 ? 'text-warning-600' : 'text-danger-600'}`}>
                                            {application.score >= 75 ? 'Low' : application.score >= 50 ? 'Medium' : 'High'}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-gray-500 font-medium mb-0.5">Default Probability</div>
                                        <div className="font-black text-gray-900 text-xl">
                                            {application.score >= 75 ? '4%' : application.score >= 50 ? '12%' : '28%'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        <div className="mt-8 bg-brand-50 p-6 rounded-2xl border border-brand-100">
                            <h3 className="font-bold text-brand-900 mb-4 flex items-center gap-2">
                                <Info weight="bold" className="text-brand-600" />
                                Loan Recommendation Engine
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="bg-white p-4 rounded-xl border border-brand-100 shadow-sm">
                                    <div className="text-xs font-bold text-gray-400 uppercase mb-1">Maximum Loan Amount</div>
                                    <div className="text-xl font-black text-gray-900">₹{application.score >= 75 ? '2.5 Cr' : application.score >= 50 ? '1.2 Cr' : '0.5 Cr'}</div>
                                    <div className="text-xs font-medium text-brand-600 mt-1">Suggested limit based on DSCR</div>
                                </div>
                                <div className="bg-white p-4 rounded-xl border border-brand-100 shadow-sm">
                                    <div className="text-xs font-bold text-gray-400 uppercase mb-1">Suggested Interest Rate</div>
                                    <div className="text-xl font-black text-gray-900">{application.score >= 75 ? '9.5%' : application.score >= 50 ? '11.2%' : '14.5%'}</div>
                                    <div className="text-xs font-medium text-brand-600 mt-1">MCLR based pricing</div>
                                </div>
                                <div className="bg-white p-4 rounded-xl border border-brand-100 shadow-sm">
                                    <div className="text-xs font-bold text-gray-400 uppercase mb-1">Risk Category</div>
                                    <div className={`text-xl font-black ${application.score >= 75 ? 'text-success-600' : application.score >= 50 ? 'text-warning-600' : 'text-danger-600'}`}>
                                        {application.score >= 75 ? 'Prime (A)' : application.score >= 50 ? 'Sub-Prime (B)' : 'High Risk (C)'}
                                    </div>
                                    <div className="text-xs font-medium text-brand-600 mt-1">Basel III classification</div>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between text-sm mt-8 p-4 bg-brand-50/50 rounded-xl border border-brand-100">
                            <div className="font-bold text-brand-900 flex items-center gap-2">
                                <Scales weight="bold" className="text-brand-600 text-lg" />
                                Credit Appraisal Memo (CAM) is ready for review.
                            </div>
                            <Link href="/admin/cam-generator" className="text-brand-600 font-bold hover:underline flex items-center gap-1">
                                View Full CAM <ArrowRight weight="bold" />
                            </Link>
                        </div>
                    </div>

                    {/* Officer Notes */}
                    <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8">
                        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <ChatCircleText weight="fill" className="text-gray-400" />
                            Credit Officer Notes
                        </h3>
                        <textarea
                            className="w-full h-32 p-4 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-biz-green/40 transition-all resize-none"
                            placeholder="Add your rationale for approval, rejection, or conditions here..."
                            value={officerNotes}
                            onChange={(e) => setOfficerNotes(e.target.value)}
                        ></textarea>
                    </div>
                </div>

                {/* Decision Actions */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6 sticky top-6">
                        <h3 className="font-bold text-gray-900 mb-6 text-center">Final Decision</h3>

                        <div className="space-y-3">
                            <button onClick={() => handleDecision('approved')} className="w-full flex items-center justify-center gap-2 py-4 bg-white border-2 border-brand-200 text-brand-700 hover:bg-brand-50 rounded-xl font-bold transition-all shadow-sm">
                                <CheckCircle weight="fill" className="text-xl" />
                                Approve Application
                            </button>

                            <button onClick={() => handleDecision('info_requested')} className="w-full flex items-center justify-center gap-2 py-4 bg-white border-2 border-warning-200 text-warning-700 hover:bg-warning-50 rounded-xl font-bold transition-all shadow-sm">
                                <Clock weight="fill" className="text-xl" />
                                Request More Info
                            </button>

                            <button onClick={() => handleDecision('rejected')} className="w-full flex items-center justify-center gap-2 py-4 bg-white border-2 border-danger-200 text-danger-700 hover:bg-danger-50 rounded-xl font-bold transition-all shadow-sm group">
                                <XCircle weight="fill" className="text-xl group-hover:scale-110 transition-transform" />
                                Reject Application
                            </button>
                        </div>

                        <div className="mt-6 pt-6 border-t border-gray-100">
                            <label className="flex items-start gap-3 cursor-pointer">
                                <input type="checkbox" className="mt-1 w-4 h-4 rounded text-biz-green focus:ring-biz-green/40 border-gray-300" defaultChecked />
                                <span className="text-xs text-gray-500 font-medium leading-relaxed">
                                    I confirm that I have reviewed the AI-generated risk reports and the final CAM, and this decision complies with internal credit policies.
                                </span>
                            </label>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
