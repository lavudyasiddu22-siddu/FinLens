'use client';

import { 
    MagnifyingGlass, 
    GlobeHemisphereWest, 
    Scales, 
    NewspaperClipping,
    CheckCircle,
    WarningCircle,
    ArrowUpRight
} from '@phosphor-icons/react';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

export default function AdminResearchPage() {
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [applications, setApplications] = useState<any[]>([]);
    const [searchResult, setSearchResult] = useState<any | null>(null);
    const [mockCin, setMockCin] = useState<string>('');
    const [hasSearched, setHasSearched] = useState(false);

    useEffect(() => {
        const apps = JSON.parse(localStorage.getItem('finlens_applications') || '[]');
        setApplications(apps);
    }, []);

    const handleSearch = () => {
        if (!searchQuery.trim()) return;
        setIsSearching(true);
        setHasSearched(true);
        
        // Simulate web scraping / API delay
        setTimeout(() => {
            const query = searchQuery.toLowerCase();
            const match = applications.find(app => 
                app.company?.toLowerCase().includes(query) || 
                app.id?.toLowerCase().includes(query)
            );
            
            if (match) {
                setMockCin(match.cin || `U${Math.floor(10000 + Math.random() * 90000)}KA20${Math.floor(10 + Math.random() * 14)}PTC${Math.floor(100000 + Math.random() * 900000)}`);
            }
            
            setSearchResult(match || null);
            setIsSearching(false);
        }, 2000);
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-6xl mx-auto">
            <header className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">AI Research Agent</h1>
                    <p className="text-gray-500 font-medium flex items-center gap-2">
                        <GlobeHemisphereWest weight="fill" className="text-brand-600" />
                        Automated multi-source background checks and sentiment analysis.
                    </p>
                </div>
            </header>

            <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-4 md:p-8">
                <div className="relative max-w-2xl mx-auto mb-10">
                    <MagnifyingGlass className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 text-xl" />
                    <input 
                        type="text" 
                        className="w-full pl-14 pr-32 py-5 bg-gray-50 border border-gray-200 rounded-2xl text-lg font-bold outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-inner"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search company name, CIN, or Director..."
                    />
                    <button 
                        className="absolute right-3 top-1/2 -translate-y-1/2 px-6 py-3 bg-biz-black text-white hover:bg-brand-600 rounded-xl font-bold transition-colors shadow-sm disabled:opacity-50"
                        onClick={handleSearch}
                        disabled={isSearching || !searchQuery.trim()}
                    >
                        {isSearching ? 'Searching...' : 'Scan Web'}
                    </button>
                </div>

                {/* Results Area */}
                <div className={`transition-all duration-500 ${isSearching ? 'opacity-30 pointer-events-none' : 'opacity-100'}`}>
                    
                    {!hasSearched ? (
                        <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-gray-100 rounded-2xl bg-gray-50/50">
                            <GlobeHemisphereWest weight="duotone" className="text-6xl text-gray-300 mb-4" />
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Ready to Scan</h3>
                            <p className="text-sm text-gray-500 max-w-sm">Enter a company name, Director name, or CIN above to unleash the AI research agent across public databases, news outlets, and legal registries.</p>
                        </div>
                    ) : isSearching ? (
                        <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-brand-100 rounded-2xl bg-brand-50/30">
                            <MagnifyingGlass weight="duotone" className="text-6xl text-brand-400 mb-4 animate-pulse" />
                            <h3 className="text-lg font-bold text-brand-900 mb-2">Compiling Dossier...</h3>
                            <p className="text-sm text-brand-600/80 max-w-sm">Scraping MCA registries, scanning news sentiment, and checking litigation history across e-Courts.</p>
                            <div className="w-full max-w-xs h-1.5 bg-brand-100 rounded-full overflow-hidden mt-6">
                                <div className="h-full bg-brand-500 animate-[pulse_1s_ease-in-out_infinite] w-1/2"></div>
                            </div>
                        </div>
                    ) : !searchResult ? (
                         <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-warning-200 rounded-2xl bg-warning-50/50">
                            <WarningCircle weight="duotone" className="text-6xl text-warning-400 mb-4" />
                            <h3 className="text-lg font-bold text-gray-900 mb-2">No Records Found</h3>
                            <p className="text-sm text-gray-500 max-w-sm">The AI Agent could not find any significant digital footprint, MCA registry, or public mentions for "{searchQuery}". This indicates a potentially very new or unregistered entity.</p>
                        </div>
                    ) : (

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4">
                        {/* Legal/MCA Scrape */}
                        <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 flex flex-col h-full">
                            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2 pb-4 border-b border-gray-200">
                                <Scales weight="fill" className="text-gray-400 text-xl" /> Legal & Compliance
                            </h3>
                            <div className="flex-1 space-y-4">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-sm font-bold text-gray-900">MCA Status</p>
                                        <p className="text-xs text-gray-500 mt-1">CIN: {mockCin}</p>
                                    </div>
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-success-50 text-success-700 text-xs font-bold border border-success-100">
                                        <CheckCircle weight="fill" /> Active
                                    </span>
                                </div>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-sm font-bold text-gray-900">Litigation Check</p>
                                        <p className="text-xs text-gray-500 mt-1">e-Courts, NCLT</p>
                                    </div>
                                    {searchResult.score > 75 ? (
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-success-50 text-success-700 text-xs font-bold border border-success-100">
                                            <CheckCircle weight="fill" /> Clear
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-warning-50 text-warning-700 text-xs font-bold border border-warning-100">
                                            <WarningCircle weight="fill" /> {searchResult.score < 50 ? '3 Matches' : '1 Match'}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <button className="text-xs font-bold text-brand-600 hover:text-brand-800 flex items-center justify-center gap-1 mt-6 pt-4 border-t border-gray-200">
                                View Full Legal Report <ArrowUpRight weight="bold" />
                            </button>
                        </div>

                        {/* News Sentiment */}
                        <div className="md:col-span-2 bg-gray-50 p-6 rounded-2xl border border-gray-100 flex flex-col h-full">
                            <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-200">
                                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                                    <NewspaperClipping weight="fill" className="text-gray-400 text-xl" /> PR & News Sentiment
                                </h3>
                                <div className="text-right">
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-0.5">30-Day Web Outlook</span>
                                    <span className={cn("text-sm font-black", searchResult.score > 75 ? "text-success-600" : searchResult.score > 50 ? "text-warning-600" : "text-danger-600")}>
                                        {searchResult.score > 75 ? 'Highly Positive' : searchResult.score > 50 ? 'Mixed Signals' : 'Negative Trends'}
                                    </span>
                                </div>
                            </div>

                            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs font-bold text-gray-400">Financial Express</span>
                                        {searchResult.score > 60 ? (
                                            <span className="text-[10px] bg-success-50 text-success-700 px-2 py-0.5 rounded font-bold">+0.8 Score</span>
                                        ) : (
                                            <span className="text-[10px] bg-danger-50 text-danger-700 px-2 py-0.5 rounded font-bold">-0.5 Score</span>
                                        )}
                                    </div>
                                    <h4 className="font-bold text-gray-900 text-sm mb-2 group-hover:text-brand-600 transition-colors">
                                        {searchResult.score > 60 
                                            ? `${searchResult.company} announces strategic expansion in Q3, projecting strong revenue growth.`
                                            : `Concerns raised over ${searchResult.company}'s recent supply chain disruptions.`}
                                    </h4>
                                    <span className="text-xs text-gray-500">2 days ago</span>
                                </div>
                                <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs font-bold text-gray-400">Industry Blogs</span>
                                        <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-bold">Neutral</span>
                                    </div>
                                    <h4 className="font-bold text-gray-900 text-sm mb-2 group-hover:text-brand-600 transition-colors">
                                        Sector report analyzes market positioning for {searchResult.company} amid changing regulations.
                                    </h4>
                                    <span className="text-xs text-gray-500">1 week ago</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    )}
                </div>
            </div>
        </div>
    );
}
