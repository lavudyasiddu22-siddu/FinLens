'use client';

import { Header } from "@/components/Header";
import Link from "next/link";
import { useState, useEffect } from "react";
import {
  BuildingOffice,
  Clock,
  WarningCircle,
  CheckCircle,
  ArrowRight
} from "@phosphor-icons/react";

export default function ApplicationsList() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [applications, setApplications] = useState<any[]>([]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
        const localApps = JSON.parse(localStorage.getItem('finlens_applications') || '[]');
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const mappedApps = localApps.map((app: any) => {
            let progress = 0;
            if (app.status === 'approved') progress = 100;
            else if (app.status === 'review') progress = 65;
            else if (app.status === 'rejected') progress = 100;
            else if (app.status === 'info_requested') progress = 40;

            let risk = 'Low';
            if (app.score < 50) risk = 'High';
            else if (app.score < 75) risk = 'Medium';
            else if (!app.score) risk = 'Pending';
            
            return {
                id: app.id,
                company: app.company || 'Pending Registration',
                sector: app.industry || 'Unknown Sector',
                requestedAmount: app.amount || 'Unknown Amount',
                status: app.status === 'review' ? 'Processing' : app.status === 'approved' ? 'Approved' : app.status === 'rejected' ? 'Rejected' : app.status === 'info_requested' ? 'Requires Info' : 'Pending',
                risk,
                lastUpdated: app.createdAt ? new Date(app.createdAt).toLocaleDateString() : 'Just now',
                progress,
                createdAt: app.createdAt || new Date().toISOString()
            };
        });

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        mappedApps.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setApplications(mappedApps);
    }
  }, []);

  const pipelineCount = applications.filter(a => a.status === 'Processing').length;
  const actionCount = applications.filter(a => a.status === 'Requires Info' || a.risk === 'High').length;
  const approvedCount = applications.filter(a => a.status === 'Approved').length;

  return (
    <>
      <Header />

      <div className="flex-1 overflow-y-auto hide-scrollbar pb-8">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 tracking-tight mb-2">Active Applications</h1>
            <p className="text-gray-500">Monitor and process incoming corporate credit requests.</p>
          </div>
          <button className="bg-brand-600 hover:bg-brand-700 text-white px-6 py-2.5 rounded-xl font-medium transition-colors shadow-lg shadow-brand-500/30 flex items-center gap-2 group">
            <span>New Application</span>
            <ArrowRight className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="glass-panel p-6 rounded-[1.5rem] relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Clock weight="fill" className="text-6xl text-brand-600" />
            </div>
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">In Pipeline</p>
            <p className="text-4xl font-bold text-gray-900">{pipelineCount}<span className="text-lg text-gray-400 font-normal ml-2">applications</span></p>
          </div>
          <div className="glass-panel p-6 rounded-[1.5rem] relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <WarningCircle weight="fill" className="text-6xl text-warning-500" />
            </div>
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Needs Action</p>
            <p className="text-4xl font-bold text-gray-900">{actionCount}<span className="text-lg text-gray-400 font-normal ml-2">flagged</span></p>
          </div>
          <div className="glass-panel p-6 rounded-[1.5rem] relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <CheckCircle weight="fill" className="text-6xl text-success-500" />
            </div>
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Approvals</p>
            <p className="text-4xl font-bold text-gray-900">{approvedCount}<span className="text-lg text-gray-400 font-normal ml-2">completed</span></p>
          </div>
        </div>

        <div className="glass-panel rounded-[1.5rem] overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100/50 flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-900">Recent Activity</h2>
            <button className="text-sm text-brand-600 font-medium hover:text-brand-700">View All</button>
          </div>

          <div className="divide-y divide-gray-100/50">
            {applications.length === 0 ? (
                <div className="px-6 py-8 text-center text-gray-500">No applications found in the pipeline.</div>
            ) : applications.map((app) => (
              <Link href={`/applications/${app.id}`} key={app.id} className="block hover:bg-white/40 transition-colors p-6 group">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200/50 flex items-center justify-center text-gray-400 group-hover:scale-105 transition-transform shadow-sm">
                      <BuildingOffice weight="duotone" className="text-2xl text-brand-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-lg font-bold text-gray-900">{app.company}</h3>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-gray-100 text-gray-600">
                          {app.id}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">{app.sector} · Requested {app.requestedAmount}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-12">
                    <div className="w-32">
                      <div className="flex justify-between text-xs mb-1.5 font-medium">
                        <span className="text-gray-500">{app.status}</span>
                        <span className="text-brand-600">{app.progress}%</span>
                      </div>
                      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-1000 ${app.progress === 100 ? 'bg-success-500' : 'bg-brand-500'
                            }`}
                          style={{ width: `${app.progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="flex items-center gap-2 justify-end mb-1">
                        {app.risk === 'High' && <div className="w-2 h-2 rounded-full bg-danger-500 animate-pulse" />}
                        {app.risk === 'Medium' && <div className="w-2 h-2 rounded-full bg-warning-500" />}
                        {app.risk === 'Low' && <div className="w-2 h-2 rounded-full bg-success-500" />}
                        <span className="text-sm font-semibold text-gray-700">{app.risk} Risk</span>
                      </div>
                      <p className="text-xs text-gray-400">Updated {app.lastUpdated}</p>
                    </div>

                    <div className="w-8 flex justify-end">
                      <ArrowRight className="text-gray-300 group-hover:text-brand-600 group-hover:translate-x-1 transition-all text-xl" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
