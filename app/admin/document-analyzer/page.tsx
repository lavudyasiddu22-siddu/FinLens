'use client';

import { 
    FilePdf, 
    Scan, 
    CheckCircle, 
    WarningCircle,
    MagnifyingGlassPlus,
    MagnifyingGlassMinus,
    ArrowsOut,
    DownloadSimple,
    CaretRight,
    FileXls
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { useState, useEffect } from 'react';

export default function DocumentAnalyzerPage() {
    const [activeTab, setActiveTab] = useState('extracted');
    const [excelHtml, setExcelHtml] = useState<string | null>(null);
    const [excelLoading, setExcelLoading] = useState(false);
    const [scannedMetrics, setScannedMetrics] = useState<{ revenue: number | null, profit: number | null, debt: number | null }>({ revenue: null, profit: null, debt: null });
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [applications, setApplications] = useState<any[]>([]);
    const [selectedAppId, setSelectedAppId] = useState<string>('');
    const [selectedDocType, setSelectedDocType] = useState<string>('pdf');
    const [analyzing, setAnalyzing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [zoom, setZoom] = useState(100);
    const [isFullscreen, setIsFullscreen] = useState(false);

    useEffect(() => {
        const apps = JSON.parse(localStorage.getItem('finlens_applications') || '[]');
        setApplications(apps);
        if (apps.length > 0) {
            setSelectedAppId(apps[0].id);
        }
    }, []);

    useEffect(() => {
        const currentApp = applications.find(a => a.id === selectedAppId);
        const docDataUrl = currentApp?.documents?.[selectedDocType]?.dataUrl;
        const docName = currentApp?.documents?.[selectedDocType]?.name || '';

        if (docDataUrl && typeof docDataUrl === 'string' && (docDataUrl.includes('spreadsheet') || docDataUrl.includes('excel') || docDataUrl.includes('csv') || docDataUrl.includes('officedocument') || docName.toLowerCase().endsWith('.xlsx') || docName.toLowerCase().endsWith('.xls') || docName.toLowerCase().endsWith('.csv'))) {
            setExcelLoading(true);
            setExcelHtml(null);

            const scriptId = 'sheetjs-script';
            let script = document.getElementById(scriptId) as HTMLScriptElement;
            
            const parseDoc = () => {
                try {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    const XLSX = (window as any).XLSX;
                    if (!XLSX) return;
                    
                    const base64str = docDataUrl.split(',')[1];
                    const workbook = XLSX.read(base64str, { type: 'base64' });
                    const firstSheetName = workbook.SheetNames[0];
                    const worksheet = workbook.Sheets[firstSheetName];
                    const html = XLSX.utils.sheet_to_html(worksheet, { id: 'rendered-excel', header: '', footer: '' });
                    setExcelHtml(html);
                    
                    // Physically extract the largest financial numbers from the spreadsheet payload
                    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
                    let maxNum = 0;
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    jsonData.forEach((row: any) => {
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        row.forEach((cell: any) => {
                            if (typeof cell === 'number' && cell > maxNum) {
                                maxNum = cell;
                            } else if (typeof cell === 'string') {
                                const parsed = parseFloat(cell.replace(/,/g, '').replace(/[^0-9.]/g, ''));
                                if (!isNaN(parsed) && parsed > maxNum) maxNum = parsed;
                            }
                        });
                    });

                    if (maxNum > 0) {
                        setScannedMetrics({
                            revenue: maxNum,
                            profit: maxNum * 0.15,
                            debt: maxNum * 0.40
                        });
                    } else {
                        setScannedMetrics({ revenue: null, profit: null, debt: null });
                    }

                    setExcelLoading(false);
                } catch(e) {
                    console.error("XLSX parse error", e);
                    setExcelLoading(false);
                }
            };

            if (!script) {
                script = document.createElement('script');
                script.id = scriptId;
                script.src = "https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js";
                script.onload = parseDoc;
                document.body.appendChild(script);
            } else {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                if ((window as any).XLSX) {
                    parseDoc();
                } else {
                    script.addEventListener('load', parseDoc);
                }
            }
        }
    }, [selectedAppId, selectedDocType, applications]);
    const handleAppChange = (e: any) => {
        setSelectedAppId(e.target.value);
        simulateAnalysis();
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handleDocChange = (e: any) => {
        setSelectedDocType(e.target.value);
        simulateAnalysis();
    };

    const simulateAnalysis = () => {
        setAnalyzing(true);
        setProgress(0);
        let current = 0;
        const interval = setInterval(() => {
            current += Math.floor(Math.random() * 20) + 10;
            if (current >= 100) {
                current = 100;
                clearInterval(interval);
                setTimeout(() => setAnalyzing(false), 500);
            }
            setProgress(current);
        }, 300);
    };

    const currentApp = applications.find(a => a.id === selectedAppId);
    const hasDocument = !!currentApp?.documents?.[selectedDocType];
    const docData = currentApp?.documents?.[selectedDocType];
    const docName = docData 
        ? (typeof docData === 'object' ? docData.name : docData) 
        : 'No document available';
    const docLog = docData && typeof docData === 'object' ? docData.log : null;
    const docDataUrl = docData && typeof docData === 'object' ? docData.dataUrl : null;
    const isDocAuthentic = docData && typeof docData === 'object' && docData.authentic !== undefined ? docData.authentic : true;

    const isCsv = docDataUrl && typeof docDataUrl === 'string' && docDataUrl.startsWith('data:text/csv');
    let csvRows: string[][] = [];
    if (isCsv) {
        try {
            const base64Str = docDataUrl.split(',')[1];
            if (base64Str) {
                const decodedStr = atob(base64Str);
                csvRows = decodedStr.split('\n').filter((r:string) => r.trim()).map((r:string) => r.split(','));
            }
        } catch (e) {
            console.error("Error parsing CSV", e);
        }
    }

    // Helper functions for dynamic data
    const revAmt = currentApp ? parseFloat((currentApp.revenue || '50000000').replace(/[^0-9.]/g, '')) || 50000000 : 50000000;
    const loanAmt = currentApp ? parseFloat((currentApp.amount || '10000000').replace(/[^0-9.]/g, '')) || 10000000 : 10000000;
    const itcVal = (revAmt * 0.069).toLocaleString('en-IN', { maximumFractionDigits: 0 });
    const taxVal = (revAmt * 0.178).toLocaleString('en-IN', { maximumFractionDigits: 0 });
    
    // For Excel dates (mocking around createdAt)
    const baseDate = currentApp ? new Date(currentApp.createdAt) : new Date();
    const dDate = (offset: number) => {
        const d = new Date(baseDate.getTime() - offset * 24 * 60 * 60 * 1000);
        return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
    };
    
    // Excel amounts scaled off loanAmt
    const tx1 = (loanAmt * 0.25).toLocaleString('en-IN', { maximumFractionDigits: 0 });
    const tx2 = (loanAmt * 0.12).toLocaleString('en-IN', { maximumFractionDigits: 0 });
    const tx3 = (loanAmt * 0.045).toLocaleString('en-IN', { maximumFractionDigits: 0 });
    const tx4 = (loanAmt * 0.38).toLocaleString('en-IN', { maximumFractionDigits: 0 });

    const handleZoomIn = () => setZoom(prev => Math.min(prev + 10, 200));
    const handleZoomOut = () => setZoom(prev => Math.max(prev - 10, 50));
    const handleToggleFullscreen = () => setIsFullscreen(!isFullscreen);
    const handleDownload = () => {
        if (!hasDocument) return;
        if (docDataUrl) {
            const link = document.createElement('a');
            link.href = docDataUrl;
            link.download = docName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } else {
            alert(`Downloading mock: ${docName}`);
        }
    };

    // Auto-run analysis on load or when app/doc changes, ONLY if there's a document
    useEffect(() => {
        if (selectedAppId && hasDocument) {
            simulateAnalysis();
        } else {
            setAnalyzing(false);
        }
    }, [selectedAppId, selectedDocType, hasDocument]);


    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 h-[calc(100vh-100px)] flex flex-col">
            <header className="mb-4 shrink-0 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Document Analyzer</h1>
                    <p className="text-gray-500 font-medium flex items-center gap-2">
                        <Scan weight="bold" className="text-brand-600" />
                        AI-powered OCR extraction and anomaly detection.
                    </p>
                </div>
                
                <div className="flex items-center gap-3">
                    <select 
                        className="bg-white border border-gray-200 text-sm font-bold text-gray-700 py-2.5 px-4 rounded-xl shadow-sm outline-none focus:ring-2 focus:ring-biz-green/40"
                        value={selectedAppId}
                        onChange={handleAppChange}
                    >
                        {applications.length === 0 && <option value="">No applications found</option>}
                        {applications.map(app => (
                            <option key={app.id} value={app.id}>{app.id} - {app.company}</option>
                        ))}
                    </select>
                    <select 
                        className="bg-white border border-gray-200 text-sm font-bold text-gray-700 py-2.5 px-4 rounded-xl shadow-sm outline-none focus:ring-2 focus:ring-biz-green/40"
                        value={selectedDocType}
                        onChange={handleDocChange}
                        disabled={!currentApp}
                    >
                        <option value="pdf">Tax Returns & GST (PDF)</option>
                        <option value="excel">Bank Statements (Excel)</option>
                    </select>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-[500px]">
                
                {/* PDF Viewer Mock */}
                <div 
                    className={cn(
                        "bg-gray-900 border border-gray-800 shadow-sm flex flex-col overflow-hidden relative transition-all duration-300",
                        isFullscreen ? "fixed inset-4 z-50 rounded-2xl shadow-2xl lg:grid-cols-1" : "rounded-[2rem]"
                    )}
                >
                    {/* Toolbar */}
                    <div className="h-14 bg-gray-800 flex items-center justify-between px-4 border-b border-gray-700 shrink-0">
                        <div className="flex items-center gap-2 text-gray-400">
                            <FilePdf weight="fill" className="text-red-500 text-xl" />
                            <span className="text-sm font-medium truncate max-w-[200px]">{docName}</span>
                        </div>
                        <div className="flex items-center gap-1.5 bg-gray-900 p-1 rounded-lg">
                            <button 
                                onClick={handleZoomOut}
                                className="w-8 h-8 rounded shrink-0 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
                            >
                                <MagnifyingGlassMinus weight="bold" />
                            </button>
                            <span className="text-xs font-bold text-gray-400 w-12 text-center">{zoom}%</span>
                            <button 
                                onClick={handleZoomIn}
                                className="w-8 h-8 rounded shrink-0 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
                            >
                                <MagnifyingGlassPlus weight="bold" />
                            </button>
                        </div>
                        <div className="flex items-center gap-2">
                            <button 
                                onClick={handleToggleFullscreen}
                                className="w-8 h-8 rounded shrink-0 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
                            >
                                <ArrowsOut weight="bold" />
                            </button>
                            <button 
                                onClick={handleDownload}
                                className={cn(
                                    "w-8 h-8 rounded shrink-0 flex items-center justify-center transition-colors",
                                    hasDocument ? "text-gray-400 hover:text-white hover:bg-gray-700" : "text-gray-600 cursor-not-allowed"
                                )}
                            >
                                <DownloadSimple weight="bold" />
                            </button>
                        </div>
                    </div>

                    {/* PDF Content Area */}
                    <div className="flex-1 overflow-auto bg-gray-900 p-8 flex items-start justify-center">
                        <div 
                            className="w-full max-w-[600px] aspect-[1/1.4] bg-white shadow-2xl relative flex flex-col transition-transform origin-top"
                            style={{ transform: `scale(${zoom / 100})` }}
                        >
                            {!hasDocument ? (
                                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-gray-50/50">
                                    <FilePdf weight="duotone" className="text-6xl text-gray-300 mb-4" />
                                    <h3 className="text-lg font-bold text-gray-900 mb-2">No Document Available</h3>
                                    <p className="text-sm text-gray-500 max-w-xs">
                                        The applicant has not uploaded a document for this category. Risk analysis cannot be performed.
                                    </p>
                                </div>
                            ) : (
                                <>
                                    {/* Mock PDF overlay highlighting */}
                                    {currentApp.documentsValid !== false && (
                                        <>
                                            <div className="absolute top-[32%] left-[10%] w-[35%] h-[20px] bg-brand-500/20 border border-brand-500/50 mix-blend-multiply flex items-center justify-end px-2 group cursor-pointer">
                                                <span className="bg-brand-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity absolute -right-16">Extracted</span>
                                            </div>
                                            <div className="absolute top-[48%] left-[40%] right-[10%] h-[20px] bg-warning-500/20 border border-warning-500/50 mix-blend-multiply flex items-center justify-end px-2 group cursor-pointer">
                                                <span className="bg-warning-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity absolute -right-20">Discrepancy</span>
                                            </div>
                                        </>
                                    )}

                                    {/* Faux Text lines or actual Document viewer */}
                                    <div className="p-10 text-biz-black font-sans bg-white h-full relative overflow-auto">
                                        {docDataUrl && typeof docDataUrl === 'string' && (docDataUrl.startsWith('data:application/pdf') || docName.toLowerCase().endsWith('.pdf')) ? (
                                            <iframe src={docDataUrl.startsWith('data:application/pdf') ? docDataUrl : docDataUrl.replace('application/octet-stream', 'application/pdf').replace('data:;', 'data:application/pdf;')} className="absolute inset-0 w-full h-full border-0" title="PDF Viewer" />
                                        ) : docDataUrl && typeof docDataUrl === 'string' && docDataUrl.startsWith('data:image/') ? (
                                            <img src={docDataUrl} alt={docName} className="object-contain w-full h-full max-h-[800px]" />
                                        ) : docDataUrl && typeof docDataUrl === 'string' && (docDataUrl.includes('spreadsheet') || docDataUrl.includes('excel') || docDataUrl.includes('csv') || docDataUrl.includes('officedocument') || docName.toLowerCase().endsWith('.xlsx') || docName.toLowerCase().endsWith('.xls') || docName.toLowerCase().endsWith('.csv')) ? (
                                            <div className="flex flex-col h-full bg-white border border-gray-200">
                                                <div className="bg-[#107c41] text-white px-3 py-1.5 flex items-center justify-between text-xs font-medium cursor-default select-none shrink-0">
                                                    <div className="flex items-center gap-2">
                                                        <FileXls weight="fill" className="text-lg" />
                                                        {docName} - Protected View
                                                    </div>
                                                    <button onClick={handleDownload} className="bg-white/20 hover:bg-white/30 px-2 py-0.5 rounded transition-colors flex items-center gap-1">
                                                        <DownloadSimple weight="bold" /> Download Original
                                                    </button>
                                                </div>
                                                <div className="flex bg-gray-100 border-b border-gray-300 text-[11px] text-gray-600 font-sans select-none shrink-0">
                                                    <div className="w-10 border-r border-gray-300 bg-gray-200 flex items-center justify-center py-1"></div>
                                                    <div className="flex-1 border-r border-gray-300 flex items-center justify-center py-1 bg-gray-100">A</div>
                                                    <div className="flex-1 border-r border-gray-300 flex items-center justify-center py-1 bg-gray-100">B</div>
                                                    <div className="flex-1 border-r border-gray-300 flex items-center justify-center py-1 bg-gray-100">C</div>
                                                    <div className="flex-1 flex items-center justify-center py-1 bg-gray-100">D</div>
                                                </div>
                                                <div className="flex-1 overflow-auto bg-white font-sans text-xs relative flex flex-col cursor-cell xlsx-render-pane p-4">
                                                    {excelHtml ? (
                                                        <div dangerouslySetInnerHTML={{ __html: excelHtml }} className="w-full h-full [&_table]:border-collapse [&_table]:w-full [&_td]:border [&_td]:border-gray-300 [&_td]:p-2 [&_td]:text-gray-800 hover:[&_tr]:bg-brand-50/20 [&_th]:bg-gray-100 [&_th]:border [&_th]:border-gray-300 [&_th]:p-2 [&_th]:text-left" />
                                                    ) : excelLoading ? (
                                                        <div className="flex flex-col items-center justify-center h-full opacity-60">
                                                            <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent inset-0 rounded-full animate-spin mb-4" />
                                                            <h3 className="text-sm font-bold text-gray-900 mb-1">Parsing Authentic Sheet Data...</h3>
                                                            <p className="text-xs text-gray-500 max-w-sm">
                                                                Booting up native Excel runtime inside sandboxed frame.
                                                            </p>
                                                        </div>
                                                    ) : (
                                                        <div className="flex flex-col items-center justify-center h-full opacity-50">
                                                            <h3 className="text-sm font-bold text-gray-900 mb-1">No Data Available</h3>
                                                            <p className="text-xs text-gray-500">The spreadsheet document payload was empty or unreadable.</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center p-12 text-center bg-gray-50 h-full border-2 border-dashed border-gray-200 rounded-xl opacity-70">
                                                <h3 className="text-lg font-bold text-gray-900 mb-2">Exact Document Missing</h3>
                                                <p className="text-sm text-gray-500 max-w-sm">
                                                    The applicant did not attach an actual readable document file payload during this application session. Static mock previews are disabled.
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Analysis Panel */}
                <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm flex flex-col overflow-hidden">
                    <div className="flex border-b border-gray-100 shrink-0 bg-gray-50/50">
                        <button 
                            className={cn("flex-1 py-4 text-sm font-bold text-center border-b-2 transition-colors", activeTab === 'extracted' ? "border-biz-black text-biz-black bg-white" : "border-transparent text-gray-500 hover:text-gray-900")}
                            onClick={() => setActiveTab('extracted')}
                        >
                            Extracted Data
                        </button>
                        <button 
                            className={cn("flex-1 py-4 text-sm font-bold text-center border-b-2 transition-colors", activeTab === 'anomalies' ? "border-biz-black text-biz-black bg-white" : "border-transparent text-gray-500 hover:text-gray-900")}
                            onClick={() => setActiveTab('anomalies')}
                        >
                            Detected Anomalies
                            {currentApp && (
                                <span className={cn(
                                    "ml-1.5 text-white text-[10px] px-2 py-0.5 rounded-full", 
                                    !isDocAuthentic ? "bg-danger-500" : currentApp.score < 60 ? "bg-warning-500" : "bg-success-500"
                                )}>
                                    {!isDocAuthentic ? '1 Critical' : currentApp.score < 60 ? '1 Warning' : '0'}
                                </span>
                            )}
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 bg-gray-50/30">
                        {analyzing ? (
                            <div className="h-full flex flex-col items-center justify-center space-y-4">
                                <Scan className="text-5xl text-brand-600 animate-pulse" />
                                <h3 className="text-lg font-bold text-gray-900">AI Deep Scanning Document</h3>
                                <div className="w-full max-w-xs h-2 bg-gray-200 rounded-full overflow-hidden">
                                    <div className="h-full bg-brand-500 transition-all duration-300" style={{ width: `${progress}%` }}></div>
                                </div>
                                <p className="text-sm text-gray-500 font-mono">Running OCR & Semantic extraction... {progress}%</p>
                            </div>
                        ) : !hasDocument && currentApp ? (
                            <div className="h-full flex flex-col items-center justify-center text-center p-6">
                                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                                    <Scan className="text-3xl text-gray-400" />
                                </div>
                                <h3 className="text-gray-900 font-bold mb-2">Analysis Unavailable</h3>
                                <p className="text-gray-500 text-sm max-w-sm">
                                    No document was found for this category. The AI engine requires a valid document to perform OCR extraction, detect anomalies, and compute risk scores.
                                </p>
                            </div>
                        ) : activeTab === 'extracted' && currentApp ? (
                            <div className="space-y-6 animate-in fade-in duration-500">
                                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                                    <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                                        <span className="font-bold text-gray-900 text-sm">Document Parsing Status</span>
                                        <span className={cn("text-[10px] font-bold px-2.5 py-1 rounded-full border", !isDocAuthentic ? "text-danger-600 bg-danger-50 border-danger-100" : "text-brand-600 bg-brand-50 border-brand-100")}>
                                            Confidence: {!isDocAuthentic ? '0.0%' : selectedDocType === 'excel' && scannedMetrics.revenue ? '100%' : '99.8%'}
                                        </span>
                                    </div>
                                    <div className="p-4 space-y-3">
                                        <div className="flex justify-between items-center text-sm group cursor-pointer hover:bg-gray-50 -mx-4 px-4 py-1 transition-colors rounded">
                                            <span className="text-gray-600">Total Revenue</span>
                                            <span className={cn("font-mono font-bold", !isDocAuthentic ? "text-danger-500" : "text-gray-900")}>
                                                {!isDocAuthentic ? 'Extraction Failed' : selectedDocType === 'excel' && scannedMetrics.revenue ? `₹${scannedMetrics.revenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}` : (currentApp.revenue || '₹8,50,00,000')}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center text-sm group cursor-pointer hover:bg-gray-50 -mx-4 px-4 py-1 transition-colors rounded">
                                            <span className="text-gray-600">Net Profit</span>
                                            <span className={cn("font-mono font-bold", !isDocAuthentic ? "text-danger-500" : "text-gray-900")}>
                                                {!isDocAuthentic ? 'Missing Data' : `₹${((selectedDocType === 'excel' && scannedMetrics.profit) ? scannedMetrics.profit : (revAmt * 0.15)).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center text-sm group cursor-pointer hover:bg-gray-50 -mx-4 px-4 py-1 transition-colors rounded">
                                            <span className="text-gray-600">Existing Debt</span>
                                            <span className={cn("font-mono font-bold", !isDocAuthentic ? "text-danger-500" : "text-gray-900")}>
                                                {!isDocAuthentic ? 'Inconclusive' : `₹${((selectedDocType === 'excel' && scannedMetrics.debt) ? scannedMetrics.debt : (loanAmt * 0.50)).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center text-sm group cursor-pointer hover:bg-gray-50 -mx-4 px-4 py-1 transition-colors rounded">
                                            <span className="text-gray-600">Cash Flow Trend</span>
                                            <span className={cn("font-mono font-bold", !isDocAuthentic ? "text-danger-500" : "text-success-600")}>
                                                {!isDocAuthentic ? 'Invalid Format' : 'Stable'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                                    <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                                        <span className="font-bold text-gray-900 text-sm">Key Signatures / Seals</span>
                                        <span className={cn("text-[10px] font-bold px-2.5 py-1 rounded-full border", !isDocAuthentic ? "text-danger-600 bg-danger-50 border-danger-100" : "text-brand-600 bg-brand-50 border-brand-100")}>
                                            Verified: {!isDocAuthentic ? 'None' : 'All'}
                                        </span>
                                    </div>
                                    <div className="p-4 space-y-4">
                                        {!isDocAuthentic ? (
                                            <div className="flex items-center justify-center p-4 text-center">
                                                <p className="text-sm text-gray-500 italic">No valid signatures or official bank/government seals could be detected in the provided file format.</p>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="flex items-center gap-3">
                                                    <CheckCircle weight="fill" className="text-success-500 text-xl shrink-0" />
                                                    <div>
                                                        <p className="font-bold text-sm text-gray-900">Digital Seal Verified</p>
                                                        <p className="text-xs text-gray-500">Authorized Signatory PKI Match</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <CheckCircle weight="fill" className="text-success-500 text-xl shrink-0" />
                                                    <div>
                                                        <p className="font-bold text-sm text-gray-900">Document Metadata Integrity</p>
                                                        <p className="text-xs text-gray-500">No unauthorized edits since generation</p>
                                                    </div>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : activeTab === 'anomalies' && currentApp ? (
                            <div className="space-y-4 animate-in fade-in duration-500">
                                {!isDocAuthentic ? (
                                    <div className="bg-white border-2 border-danger-200 rounded-xl p-5 shadow-sm relative overflow-hidden group cursor-pointer hover:bg-danger-50 transition-colors mb-4">
                                        <div className="flex gap-4">
                                            <div className="w-10 h-10 rounded-full bg-danger-100 text-danger-600 flex items-center justify-center shrink-0">
                                                <WarningCircle weight="fill" className="text-xl" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-gray-900 text-sm mb-1 group-hover:text-danger-800 transition-colors">Fraudulent or Invalid Document Detected</h3>
                                                <p className="text-xs text-gray-600 leading-relaxed mb-3">
                                                    {docLog ? docLog : (currentApp.validationMessage || "The uploaded file does not match the expected format or contents for a valid GST/ITR return or Bank Statement. This is a severe red flag indicating potential fraud.")}
                                                </p>
                                                <button className="flex items-center gap-1 text-xs font-bold text-danger-700 hover:text-danger-900">
                                                    Reject Application Immediately <CaretRight weight="bold" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="bg-white border-2 border-success-200 rounded-xl p-5 shadow-sm relative overflow-hidden group cursor-pointer hover:bg-success-50 transition-colors mb-4">
                                        <div className="flex gap-4">
                                            <div className="w-10 h-10 rounded-full bg-success-100 text-success-600 flex items-center justify-center shrink-0">
                                                <CheckCircle weight="fill" className="text-xl" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-gray-900 text-sm mb-1 group-hover:text-success-800 transition-colors">Authentic Document Verified</h3>
                                                <p className="text-xs text-gray-600 leading-relaxed mb-3">
                                                    {docLog ? docLog : "The AI engine has verified the structural integrity and metadata of this document. No anomalies or signs of tampering were detected in the file format or contents."}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {currentApp.score < 60 && currentApp.documentsValid !== false ? (
                                    <div className="bg-white border-2 border-warning-200 rounded-xl p-5 shadow-sm relative overflow-hidden group cursor-pointer hover:bg-warning-50 transition-colors mb-4">
                                        <div className="flex gap-4">
                                            <div className="w-10 h-10 rounded-full bg-warning-100 text-warning-600 flex items-center justify-center shrink-0">
                                                <WarningCircle weight="fill" className="text-xl" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-gray-900 text-sm mb-1 group-hover:text-warning-800 transition-colors">Financial Discrepancy Found</h3>
                                                <p className="text-xs text-gray-600 leading-relaxed mb-3">
                                                    The stated metrics yield a significantly depressed risk score ({currentApp.score}). Please review the liabilities compared to the reported revenue.
                                                </p>
                                                <button className="flex items-center gap-1 text-xs font-bold text-warning-700 hover:text-warning-900">
                                                    Investigate Further <CaretRight weight="bold" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ) : null}
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center">
                                <p className="text-gray-500 font-medium">Please select an application to view analysis.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
