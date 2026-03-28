'use client';

import {
    UploadSimple,
    FilePdf,
    FileXls,
    CheckCircle,
    SpinnerGap,
    WarningCircle
} from "@phosphor-icons/react";
import { useState, useEffect } from "react";

type FileItem = {
    id: number;
    name: string;
    type: string;
    size: string;
    status: 'extracted' | 'processing' | 'pending';
    time?: string;
    progress?: number;
};

const SIMULATED_FILES: FileItem[] = [
    { id: 1, name: "Q3_GST_Returns_2025.xlsx", type: "structured", size: "2.4 MB", status: "extracted", time: "1.2s" },
    { id: 2, name: "HDFC_Bank_Statement_Nov.csv", type: "structured", size: "1.8 MB", status: "extracted", time: "0.8s" },
    { id: 3, name: "Annual_Report_2024-25.pdf", type: "unstructured", size: "14.2 MB", status: "processing", progress: 68 },
    { id: 4, name: "Delhi_High_Court_Summons.pdf", type: "unstructured", size: "4.1 MB", status: "pending" }
];

export function DataIngestor() {
    const [isDragging, setIsDragging] = useState(false);
    const [files, setFiles] = useState(SIMULATED_FILES);

    // Simulate progress
    useEffect(() => {
        const timer = setInterval(() => {
            setFiles(current => current.map(f => {
                if (f.status === 'processing') {
                    const newProgress = (f.progress || 0) + 2;
                    if (newProgress >= 100) return { ...f, status: 'extracted', progress: 100, time: "4.5s" };
                    return { ...f, progress: newProgress };
                }
                if (f.status === 'pending' && current.some(cf => cf.status === 'extracted' && cf.id === 3)) {
                    return { ...f, status: 'processing', progress: 0 };
                }
                return f;
            }));
        }, 100);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="h-full flex gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

            {/* Upload Zone */}
            <div className="w-1/3 flex flex-col gap-6">
                <div
                    className={`flex-1 rounded-3xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center p-8 text-center
            ${isDragging ? 'border-brand-500 bg-brand-50/50' : 'border-gray-200/60 glass-panel hover:border-brand-300'}
          `}
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => { e.preventDefault(); setIsDragging(false); }}
                >
                    <div className="w-16 h-16 rounded-full bg-brand-50 flex items-center justify-center text-brand-600 mb-4 shadow-inner">
                        <UploadSimple weight="bold" className="text-3xl" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">Drop documents here</h3>
                    <p className="text-sm text-gray-500 mb-6">Support for PDFs, Excel, CSV, and word documents.</p>
                    <button className="bg-white border border-gray-200 text-gray-700 px-6 py-2.5 rounded-xl font-medium shadow-sm hover:bg-gray-50 transition-colors">
                        Browse Files
                    </button>
                </div>

                <div className="glass-panel rounded-3xl p-6">
                    <h4 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
                        Live Extraction Engine
                    </h4>
                    <div className="space-y-3">
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>Entity Recognition Models</span>
                            <span className="text-success-600 font-medium">Online (12ms latency)</span>
                        </div>
                        <div className="flex justify-between text-xs text-gray-500">
                            <span>OCR Vision Model V3</span>
                            <span className="text-success-600 font-medium">Online (45ms latency)</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Processing Queue & Cross-Referencing */}
            <div className="flex-1 flex flex-col gap-6">
                <div className="glass-panel flex-1 rounded-3xl p-8 overflow-hidden flex flex-col border-white/60">
                    <div className="flex items-center justify-between mb-6 flex-shrink-0">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Ingestion Pipeline</h2>
                            <p className="text-sm text-gray-500">Parsing complex unstructured data into standardized JSON.</p>
                        </div>
                        <span className="px-3 py-1 rounded-lg bg-gray-100/50 text-xs font-semibold text-gray-600 border border-gray-200/50">
                            {files.filter(f => f.status === 'extracted').length} / {files.length} Files Processed
                        </span>
                    </div>

                    <div className="flex-1 overflow-y-auto pr-2 space-y-3">
                        {files.map(file => (
                            <div key={file.id} className="p-4 rounded-2xl bg-white/40 border border-gray-100 flex items-center gap-4 group hover:bg-white/60 transition-colors">
                                <div className={`p-3 rounded-xl flex items-center justify-center
                  ${file.type === 'pdf' || file.name.endsWith('.pdf') ? 'bg-danger-50 text-danger-600' : 'bg-success-50 text-success-600'}
                `}>
                                    {file.name.endsWith('.pdf') ? <FilePdf weight="fill" className="text-2xl" /> : <FileXls weight="fill" className="text-2xl" />}
                                </div>

                                <div className="flex-1">
                                    <div className="flex justify-between mb-1">
                                        <span className="font-semibold text-gray-900 text-sm">{file.name}</span>
                                        {file.status === 'extracted' && <span className="text-xs font-semibold text-success-600">Done ({file.time})</span>}
                                        {file.status === 'pending' && <span className="text-xs font-semibold text-gray-400">Queued</span>}
                                    </div>

                                    {file.status === 'processing' && (
                                        <div className="mt-2">
                                            <div className="flex justify-between text-xs font-medium text-brand-600 mb-1">
                                                <span className="flex items-center gap-1.5">
                                                    <SpinnerGap className="animate-spin" /> Extracting Financials & Risks...
                                                </span>
                                                <span>{file.progress}%</span>
                                            </div>
                                            <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                                                <div className="h-full bg-brand-500 transition-all duration-200" style={{ width: `${file.progress}%` }} />
                                            </div>
                                        </div>
                                    )}

                                    {file.status === 'extracted' && (
                                        <p className="text-xs text-gray-500">Extracted {((file.id * 13) % 40) + 10} data points structure.</p>
                                    )}
                                    {file.status === 'pending' && (
                                        <p className="text-xs text-gray-500">Waiting for OCR Vision core...</p>
                                    )}
                                </div>

                                <div className="w-8 flex justify-end">
                                    {file.status === 'extracted' && <CheckCircle weight="fill" className="text-success-500 text-xl" />}
                                </div>
                            </div>
                        ))}
                    </div>

                </div>

                {/* Structured Synthesis Alert Demo */}
                <div className="glass-panel rounded-3xl p-6 border-warning-200 bg-gradient-to-r from-warning-50/30 to-transparent">
                    <div className="flex gap-4 items-start">
                        <div className="p-2 rounded-full bg-warning-100 text-warning-600 flex-shrink-0 mt-1">
                            <WarningCircle weight="fill" className="text-xl" />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-900 mb-1">Structured Synthesis Alert: Anomaly Detected</h3>
                            <p className="text-sm text-gray-600 mb-3 leading-relaxed">
                                Cross-leveraging ingested <strong>Q3_GST_Returns_2025.xlsx</strong> against <strong>HDFC_Bank_Statement_Nov.csv</strong> reveals a ₹14.5 Cr discrepancy. Highlighted transactions indicate potential circular trading with entity <em>&quot;Aditya Auto Spares&quot;</em>.
                            </p>
                            <button className="text-xs font-bold text-warning-700 bg-warning-100 hover:bg-warning-200 px-3 py-1.5 rounded-lg transition-colors">
                                View Transaction Matrix
                            </button>
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );
}
