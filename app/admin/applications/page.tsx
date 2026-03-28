'use client';

import {
  MagnifyingGlass,
  Clock,
  CheckCircle,
  XCircle,
  Funnel
} from '@phosphor-icons/react';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function ApplicationsManagementPage() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [applications, setApplications] = useState<any[]>([]);
  const [adminBank, setAdminBank] = useState<string>('All Banks');

  useEffect(() => {
    // Determine which bank the admin belongs to
    const session = localStorage.getItem('finlens_custom_session');
    let bankName = 'All Banks';
    
    if (session) {
      const user = JSON.parse(session);
      if (user.role === 'admin' && user.orgName) {
        bankName = user.orgName;
        setAdminBank(bankName);
      }
    }

    // Fetch dynamic applications applied by users
    const localApps = JSON.parse(localStorage.getItem('finlens_applications') || '[]');
    
    // Strict Retroactive Authenticity Helpers
    const isAuthenticName = (name: string) => {
        const l = name.toLowerCase();
        return !(l.includes('test') || l.includes('sample') || l.includes('dummy') || l.length < 5);
    };
    const hasPdfKeywords = (name: string) => {
        const l = name.toLowerCase();
        return l.includes('gst') || l.includes('itr') || l.includes('tax') || l.includes('return') || l.includes('financial') || l.includes('balance');
    };
    const hasXlKeywords = (name: string) => {
        const l = name.toLowerCase();
        return l.includes('bank') || l.includes('statement') || l.includes('account') || l.includes('transaction');
    };

    let combinedApps = [...localApps].map((app: any) => {
        return { ...app, score: app.score };
    });

    // Filter by bank
    if (bankName !== 'All Banks') {
      combinedApps = combinedApps.filter(app => app.bankName === bankName);
    }

    setApplications(combinedApps);
  }, []);
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Applications Management</h1>
          <p className="text-gray-500 font-medium">Review and process corporate loan requests for <span className="text-biz-green font-bold">{adminBank}</span>.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <MagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-lg" />
            <input
              type="text"
              placeholder="Search applications..."
              className="pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-biz-green/40 shadow-sm w-full md:w-64 transition-all"
            />
          </div>
          <button className="bg-white border border-gray-200 text-gray-700 px-4 py-3 rounded-full font-bold shadow-sm hover:bg-gray-50 transition-colors flex items-center justify-center">
            <Funnel weight="bold" className="text-lg" />
          </button>
        </div>
      </header>

      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Company Name</th>
                <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Industry</th>
                <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Loan Amount Requested</th>
                <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Date Submitted</th>
                <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider text-center">Risk Score</th>
                <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="py-4 px-6"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {applications.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-500 font-medium">
                    No applications found for {adminBank}.
                  </td>
                </tr>
              ) : (
                applications.map((app) => (
                  <tr key={app.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="py-5 px-6">
                      <div className="font-bold text-gray-900 mb-0.5 whitespace-nowrap">{app.company}</div>
                      <div className="text-xs text-gray-500 font-mono font-bold">{app.id}</div>
                    </td>
                    <td className="py-5 px-6">
                      <div className="font-medium text-gray-900 whitespace-nowrap">{app.industry || 'N/A'}</div>
                    </td>
                    <td className="py-5 px-6">
                      <div className="font-black text-gray-900 whitespace-nowrap">{app.amount}</div>
                      <div className="text-xs text-gray-500 font-medium">{app.type}</div>
                    </td>
                    <td className="py-5 px-6">
                      <div className="font-bold text-gray-900 mb-0.5">{app.createdAt ? new Date(app.createdAt).toLocaleDateString() : 'N/A'}</div>
                      <div className="text-xs text-gray-500">{app.createdAt ? new Date(app.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</div>
                    </td>
                    <td className="py-5 px-6 text-center">
                      <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 font-black text-sm relative">
                        <span className={cn(
                          app.score >= 75 ? "text-success-600" : app.score >= 50 ? "text-warning-600" : "text-danger-600"
                        )}>
                          {app.score}
                        </span>
                      </div>
                    </td>
                    <td className="py-5 px-6">
                      {app.status === 'review' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-warning-50 text-warning-700 text-xs font-bold border border-warning-100">
                          <Clock weight="fill" /> Under Review
                        </span>
                      )}
                      {app.status === 'approved' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success-50 text-success-700 text-xs font-bold border border-success-100">
                          <CheckCircle weight="fill" /> Approved
                        </span>
                      )}
                      {app.status === 'rejected' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-danger-50 text-danger-700 text-xs font-bold border border-danger-100">
                          <XCircle weight="fill" /> Rejected
                        </span>
                      )}
                    </td>
                    <td className="py-5 px-6 text-right">
                      <Link
                        href={`/admin/decision/${app.id}`}
                        className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-white border border-gray-200 text-xs font-bold text-gray-700 hover:text-white hover:bg-biz-black hover:border-biz-black shadow-sm transition-all"
                      >
                        Review
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
