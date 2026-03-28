'use client';

import { 
    FilePdf, 
    FileXls, 
    CheckCircle, 
    WarningCircle,
    Clock,
    UploadSimple,
    LockKey,
    DotsThreeVertical,
    DownloadSimple,
    Trash
} from '@phosphor-icons/react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

export default function UserDocumentsPage() {
    const [dragActive, setDragActive] = useState(false);
    const [mockUploadProgress, setMockUploadProgress] = useState(0);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [documents, setDocuments] = useState<any[]>([]);
    
    // Dynamic Fields
    const [selectedBank, setSelectedBank] = useState('SBI');
    const [companyInfo, setCompanyInfo] = useState({ industry: '', name: 'Loading...' });
    
    const bankRequirements: Record<string, string[]> = {
        'SBI': ['3 Yr Audited Balance Sheet (PDF)', '12M Bank Statement (Excel)', '3 Yr ITR (PDF)', 'GST Returns (PDF)'],
        'HDFC': ['2 Yr Audited Balance Sheet (PDF)', '6M Bank Statement (Excel)', '2 Yr ITR (PDF)', 'GST Returns (PDF)'],
        'ICICI': ['1 Yr P&L Statement (PDF)', '6M Bank Statement (Excel)', 'GST Returns (PDF)'],
        'Axis': ['6M Bank Statement (Excel)', '1 Yr ITR (PDF)', 'Trade License (PDF)'],
    };

    useEffect(() => {
        const appsStr = localStorage.getItem('finlens_applications');
        let sessionOrg = '';
        let sessionInd = 'IT Services & Consulting';
        try {
            const sess = JSON.parse(localStorage.getItem('finlens_custom_session') || '{}');
            if (sess.orgName) sessionOrg = sess.orgName;
            if (sess.industryType) sessionInd = sess.industryType;
            setCompanyInfo({ name: sessionOrg, industry: sessionInd });
        } catch (e) {
            console.error(e);
        }

        let apps: any[] = [];
        if (appsStr) {
            try {
                apps = JSON.parse(appsStr);
            } catch (e) {
                 console.error(e);
            }
        }

        const myApps = apps.filter((a: any) => (sessionOrg && a.company === sessionOrg) || !a.company);
        myApps.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        
        if (myApps.length > 0 && myApps[0].bankName) {
            setSelectedBank(myApps[0].bankName);
        }

        const newDocs: any[] = [];
        myApps.forEach((app: any) => {
            if (app.documents?.pdf) {
                const pdfName = typeof app.documents.pdf === 'string' ? app.documents.pdf : app.documents.pdf.name;
                newDocs.push({
                    id: 'pdf-' + app.id,
                    name: pdfName,
                    type: 'pdf',
                    status: 'processing',
                    size: '1.2 MB',
                    date: new Date(app.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                });
            }
            if (app.documents?.excel) {
                const xlName = typeof app.documents.excel === 'string' ? app.documents.excel : app.documents.excel.name;
                newDocs.push({
                    id: 'xl-' + app.id,
                    name: xlName,
                    type: 'excel',
                    status: 'processing',
                    size: '2.5 MB',
                    date: new Date(app.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                });
            }
        });

        setDocuments(prev => {
            const allDocs = [...newDocs, ...prev];
            const unique = allDocs.filter((v, i, a) => a.findIndex(t => (t.name === v.name)) === i);
            return unique;
        });
    }, []);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            simulateUpload(e.dataTransfer.files[0]);
        }
    };

    const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            simulateUpload(e.target.files[0]);
        }
    };

    const simulateUpload = (file?: File) => {
        setMockUploadProgress(10);
        const fileName = file ? file.name : `New_Document_${Date.now()}.pdf`;
        const fileType = fileName.endsWith('.xls') || fileName.endsWith('.xlsx') || fileName.endsWith('.csv') ? 'excel' : 'pdf';

        let progress = 10;
        const interval = setInterval(() => {
            progress += 20;
            if (progress >= 100) {
                clearInterval(interval);
                setMockUploadProgress(100);
                setTimeout(() => {
                    setMockUploadProgress(0);
                    setDocuments(prevDocs => [{
                        id: Date.now(),
                        name: fileName,
                        type: fileType,
                        status: 'processing',
                        size: file ? (file.size / 1024 / 1024).toFixed(1) + ' MB' : '1.5 MB',
                        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                    }, ...prevDocs]);
                }, 500);
            } else {
                setMockUploadProgress(progress);
            }
        }, 300);
    };

    const handleAction = (action: string, docId: string, docName: string) => {
        if (action === 'download') alert(`Downloading ${docName}...`);
        if (action === 'menu') alert(`Opening menu for ${docName}...`);
        if (action === 'delete') {
            if (!confirm(`Are you sure you want to delete ${docName}?`)) return;
            setDocuments(prev => prev.filter(d => d.id !== docId));
            
            // Attempt to remove from localStorage apps
            const appsStr = localStorage.getItem('finlens_applications');
            if (appsStr) {
                try {
                    const apps = JSON.parse(appsStr);
                    let changed = false;
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    apps.forEach((app: any) => {
                        if (app.documents && docId === 'pdf-' + app.id) {
                            delete app.documents.pdf;
                            changed = true;
                        }
                        if (app.documents && docId === 'xl-' + app.id) {
                            delete app.documents.excel;
                            changed = true;
                        }
                    });
                    if (changed) {
                        localStorage.setItem('finlens_applications', JSON.stringify(apps));
                    }
                } catch (e) {
                   console.error(e);
                }
            }
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-6xl mx-auto">
            <header className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Documents Vault</h1>
                    <p className="text-gray-500 font-medium flex items-center gap-2">
                        <LockKey weight="fill" className="text-success-600" />
                        End-to-end encrypted file storage for AI analysis.
                    </p>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Upload Zone */}
                <div className="lg:col-span-1 flex flex-col gap-4">
                    <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
                        <h3 className="font-bold text-gray-900 mb-4 text-sm">Upload Requirements</h3>
                        <label className="text-xs font-bold text-gray-500 mb-1.5 block uppercase tracking-wider">Target Bank</label>
                        <select 
                            value={selectedBank}
                            disabled
                            className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-biz-green/40 font-bold text-gray-500 appearance-none mb-4 cursor-not-allowed"
                        >
                            <option value="SBI">State Bank of India (SBI)</option>
                            <option value="HDFC">HDFC Bank</option>
                            <option value="ICICI">ICICI Bank</option>
                            <option value="Axis">Axis Bank</option>
                        </select>
                        
                        <div className="bg-brand-50 rounded-xl p-4 border border-brand-100">
                            <p className="text-xs font-bold text-brand-900 mb-2">Required for {selectedBank}:</p>
                            <ul className="list-disc pl-4 space-y-1 text-xs text-brand-700 font-medium tracking-wide">
                                {bankRequirements[selectedBank].map((req, idx) => (
                                    <li key={idx}>{req}</li>
                                ))}
                                {companyInfo.industry === 'Healthcare' && <li>Medical Facility License (PDF)</li>}
                                {companyInfo.industry === 'Manufacturing' && <li>Pollution Control Board Clearance (PDF)</li>}
                            </ul>
                        </div>
                    </div>

                    <label 
                        className={cn(
                            "bg-white rounded-[2rem] border-2 border-dashed transition-all p-8 flex flex-col items-center justify-center text-center min-h-[350px] cursor-pointer relative",
                            dragActive ? "border-biz-green bg-biz-green/5 scale-[1.02]" : "border-gray-200 hover:border-biz-green/50 hover:bg-gray-50",
                            mockUploadProgress > 0 && "border-biz-green bg-biz-green/5 cursor-wait"
                        )}
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                    >
                        <input
                            type="file"
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-[0px]"
                            onChange={handleFileInput}
                            disabled={mockUploadProgress > 0}
                        />
                        {mockUploadProgress > 0 ? (
                            <div className="w-full max-w-[200px] flex flex-col items-center pointer-events-none">
                                <div className="text-xl font-black text-biz-green mb-4">{mockUploadProgress}%</div>
                                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-biz-green transition-all duration-300 ease-out"
                                        style={{ width: `${mockUploadProgress}%` }}
                                    ></div>
                                </div>
                                <p className="text-sm font-bold text-gray-500 mt-4">Encrypting & Uploading...</p>
                            </div>
                        ) : (
                            <div className="pointer-events-none flex flex-col items-center">
                                <div className="w-16 h-16 rounded-full bg-brand-50 flex items-center justify-center mb-4 text-brand-600">
                                    <UploadSimple weight="bold" className="text-3xl" />
                                </div>
                                <h3 className="font-bold text-gray-900 mb-2 mt-4 text-lg">Drop Files Here</h3>
                                <p className="text-xs text-gray-500 font-medium mb-6 px-4 text-center max-w-[200px]">
                                    Upload documents securely for {selectedBank} verification.
                                </p>
                                <div 
                                    className="px-6 py-2.5 bg-biz-black hover:bg-biz-green text-white rounded-xl font-bold transition-colors text-sm"
                                >
                                    Browse Files
                                </div>
                            </div>
                        )}
                    </label>
                </div>

                {/* Documents List */}
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden border-t">
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                            <h2 className="font-bold text-gray-900">Recent Uploads</h2>
                            <span className="text-xs font-bold text-gray-500 bg-gray-200 px-3 py-1 rounded-full">{documents.length} Files</span>
                        </div>
                        
                        <div className="divide-y divide-gray-100 h-[450px] overflow-y-auto">
                            {documents.length === 0 ? (
                                <div className="p-10 text-center text-gray-500 italic">No recent documents found. Please upload require files.</div>
                            ) : (
                                documents.map((doc) => (
                                    <div key={doc.id} className="p-5 flex items-center justify-between hover:bg-gray-50 transition-colors group">
                                    <div className="flex items-center gap-4">
                                        <div className={cn(
                                            "w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-sm",
                                            doc.type === 'pdf' ? "bg-red-50 text-red-500" : "bg-green-50 text-green-600"
                                        )}>
                                            {doc.type === 'pdf' ? <FilePdf weight="fill" className="text-2xl" /> : <FileXls weight="fill" className="text-2xl" />}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-900 text-sm mb-1">{doc.name}</h4>
                                            <div className="flex items-center gap-3 text-xs text-gray-400 font-medium">
                                                <span>{doc.size}</span>
                                                <span>&bull;</span>
                                                <span>{doc.date}</span>
                                                {doc.status === 'rejected' && doc.note && (
                                                    <>
                                                        <span>&bull;</span>
                                                        <span className="text-danger-500 italic">{doc.note}</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-6">
                                        {/* Status */}
                                        <div className="hidden sm:block">
                                            {doc.status === 'verified' && (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-success-50 text-success-700 text-xs font-bold border border-success-100">
                                                    <CheckCircle weight="fill" /> Verified
                                                </span>
                                            )}
                                            {doc.status === 'processing' && (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-warning-50 text-warning-700 text-xs font-bold border border-warning-100">
                                                    <Clock weight="fill" className="animate-spin-slow" /> AI Analyzing
                                                </span>
                                            )}
                                            {doc.status === 'rejected' && (
                                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-danger-50 text-danger-700 text-xs font-bold border border-danger-100">
                                                    <WarningCircle weight="fill" /> Rejected
                                                </span>
                                            )}
                                        </div>
                                        
                                        {/* Actions  */}
                                        <div className="flex gap-2">
                                            <button 
                                                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-biz-black hover:bg-gray-100 transition-colors"
                                                onClick={() => handleAction('download', doc.id, doc.name)}
                                            >
                                                <DownloadSimple weight="bold" />
                                            </button>
                                            <button 
                                                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-danger-500 hover:bg-danger-50 transition-colors"
                                                onClick={() => handleAction('delete', doc.id, doc.name)}
                                                title="Delete Document"
                                            >
                                                <Trash weight="bold" />
                                            </button>
                                            <button 
                                                className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-biz-black hover:bg-gray-100 transition-colors"
                                                onClick={() => handleAction('menu', doc.id, doc.name)}
                                            >
                                                <DotsThreeVertical weight="bold" />
                                            </button>
                                        </div>
                                    </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
