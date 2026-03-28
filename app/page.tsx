import { MarketingNavbar } from "@/components/MarketingNavbar";
import Link from "next/link";
import {
  ArrowRight,
  Database,
  MagnifyingGlass,
  Clock,
  ShieldWarning,
  GlobeHemisphereWest,
  Robot,
  Scales,
  Buildings,
  Users,
  Rocket,
  Info,
  CheckCircle,
  Browsers
} from "@phosphor-icons/react/dist/ssr";

export default function Home() {
  return (
    <>
      <MarketingNavbar />

      <main className="flex-1 overflow-y-auto pb-12 px-2 bg-white selection:bg-biz-green selection:text-white">

        {/* Hero Section */}
        <div className="text-center w-full max-w-4xl mx-auto mb-20 mt-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <h1 className="text-6xl md:text-7xl font-black text-biz-black tracking-tighter mb-8 leading-[1.1] font-sans">
            Where <span className="text-biz-green">AI</span><br />
            Transforms <span className="text-biz-green underline decoration-8 underline-offset-[16px] decoration-biz-green/20">Credit Decisions</span>
          </h1>
          <p className="text-xl text-gray-500 mb-10 leading-relaxed max-w-2xl mx-auto font-medium">
            Automating the end-to-end preparation of a Comprehensive Credit Appraisal Memo (CAM) by ingesting multi-source data, performing deep web-scale research, and synthesizing primary due diligence.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/login" className="bg-biz-black hover:bg-biz-green text-white px-8 py-4 rounded-full font-bold transition-colors shadow-xl shadow-gray-200 flex items-center gap-3 group text-lg">
              Launch FinLens Engine
              <div className="w-8 h-8 rounded-full bg-white text-biz-black flex items-center justify-center group-hover:scale-110 transition-transform">
                <ArrowRight weight="bold" />
              </div>
            </Link>
          </div>
        </div>

        {/* Platform Section */}
        <div id="platform" className="scroll-mt-24 mb-24">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-black text-biz-black mb-4">The FinLens <span className="text-biz-green">Platform</span></h2>
            <p className="text-gray-500 max-w-2xl mx-auto text-lg">A unified ecosystem for modern corporate credit intelligence.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            {/* Context / Background */}
            <div className="glass-panel p-8 rounded-[2rem] relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-64 h-64 bg-accent-100/50 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent-400 to-accent-600 flex items-center justify-center text-white shadow-lg shadow-accent-500/30">
                    <Database weight="fill" />
                  </div>
                  The Data Paradox
                </h2>
                <p className="text-gray-600 leading-relaxed mb-4">
                  The corporate lending process is overwhelmed by information. Analyzing creditworthiness requires stitching together:
                </p>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-start gap-3">
                    <Database className="text-xl text-brand-500 mt-1 flex-shrink-0" weight="duotone" />
                    <span className="text-sm text-gray-700"><strong>Structured Data:</strong> GST filings, ITRs, Bank Statements.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <MagnifyingGlass className="text-xl text-brand-500 mt-1 flex-shrink-0" weight="duotone" />
                    <span className="text-sm text-gray-700"><strong>Unstructured Data:</strong> Annual Reports, Board Minutes, Ratings.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <GlobeHemisphereWest className="text-xl text-brand-500 mt-1 flex-shrink-0" weight="duotone" />
                    <span className="text-sm text-gray-700"><strong>External Intel:</strong> News, MCA filings, e-Courts Litigations.</span>
                  </li>
                </ul>
                <div className="p-4 rounded-2xl bg-warning-50/50 border border-warning-100 text-warning-800 text-sm font-medium">
                  Result: The current manual process takes weeks and frequently misses hidden "early warning signals".
                </div>
              </div>
            </div>

            {/* Problem Statement */}
            <div className="glass-panel p-8 rounded-[2rem] relative overflow-hidden group">
              <div className="relative z-10">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-danger-400 to-danger-600 flex items-center justify-center text-white shadow-lg shadow-danger-500/30">
                    <ShieldWarning weight="fill" />
                  </div>
                  Core Problems
                </h2>
                <div className="space-y-4">
                  <div className="flex gap-4 p-3 rounded-xl hover:bg-white/40 transition-colors">
                    <div className="p-2 rounded-lg bg-gray-100/50 text-gray-500 shrink-0"><Database weight="fill" /></div>
                    <div><strong className="text-gray-900 block text-sm">Data Fragmentation</strong><span className="text-xs text-gray-500">Information is siloed across disparate platforms making integration impossible without automation.</span></div>
                  </div>
                  <div className="flex gap-4 p-3 rounded-xl hover:bg-white/40 transition-colors">
                    <div className="p-2 rounded-lg bg-gray-100/50 text-gray-500 shrink-0"><Clock weight="fill" /></div>
                    <div><strong className="text-gray-900 block text-sm">Delayed Credit Decisions</strong><span className="text-xs text-gray-500">Manually synthesizing this data into a comprehensive CAM delays critical business growth.</span></div>
                  </div>
                  <div className="flex gap-4 p-3 rounded-xl hover:bg-white/40 transition-colors">
                    <div className="p-2 rounded-lg bg-gray-100/50 text-gray-500 shrink-0"><ShieldWarning weight="fill" /></div>
                    <div><strong className="text-gray-900 block text-sm">Hidden Risk Signals</strong><span className="text-xs text-gray-500">Essential negative indicators buried in unstructured text are routinely missed.</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Solutions Section */}
        <div id="solutions" className="scroll-mt-24 mb-24">
          <div className="glass-panel p-12 rounded-[3rem] bg-biz-black text-white relative overflow-hidden">
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-biz-green/20 rounded-full blur-[120px]" />
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-4xl font-black mb-6">Tailored <span className="text-biz-green">Solutions</span></h2>
                <p className="text-gray-400 text-lg mb-8 leading-relaxed">
                  FinLens provides specialized modules for every stage of the credit lifecycle, designed for high-stakes financial institutions.
                </p>
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-biz-green">
                      <Buildings size={24} weight="bold" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">Commercial Banks</h4>
                      <p className="text-sm text-gray-400">Accelerate SME and Corporate loan processing by 10x.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-biz-green">
                      <Users size={24} weight="bold" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">NBFCs & FinTechs</h4>
                      <p className="text-sm text-gray-400">Highly scalable risk assessment for agile lending models.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-biz-green">
                      <Scales size={24} weight="bold" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">Investment Firms</h4>
                      <p className="text-sm text-gray-400">Deep-dive due diligence for private equity and venture debt.</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                  <div className="text-3xl font-black text-biz-green mb-1">90%</div>
                  <div className="text-xs text-gray-400 uppercase tracking-wider font-bold">Reduction in TAT</div>
                </div>
                <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm mt-8">
                  <div className="text-3xl font-black text-biz-green mb-1">100+</div>
                  <div className="text-xs text-gray-400 uppercase tracking-wider font-bold">Data Sources</div>
                </div>
                <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm -mt-4">
                  <div className="text-3xl font-black text-biz-green mb-1">Zero</div>
                  <div className="text-xs text-gray-400 uppercase tracking-wider font-bold">Human Bias</div>
                </div>
                <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm mt-4">
                  <div className="text-3xl font-black text-biz-green mb-1">24/7</div>
                  <div className="text-xs text-gray-400 uppercase tracking-wider font-bold">Risk Monitoring</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Products Section */}
        <div id="ai-products" className="scroll-mt-24 mb-24">
          <div className="glass-panel p-12 rounded-[3rem] border-2 border-biz-green/20">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-black text-biz-black mb-4">Our <span className="text-biz-green">AI Suite</span></h2>
              <p className="text-gray-500 max-w-2xl mx-auto text-lg">Harnessing advanced LLMs and specialized agents to redefine credit analysis.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="p-8 rounded-3xl bg-gradient-to-b from-white to-gray-50 border border-gray-100 shadow-sm hover:shadow-xl hover:border-biz-green/50 transition-all group">
                <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform"><Database weight="duotone" /></div>
                <h3 className="text-xl font-black text-gray-900 mb-4">The Data Ingestor</h3>
                <p className="text-sm text-gray-600 leading-relaxed mb-6">Multi-format support pipeline. Parses complex PDFs and utilizes Structured Synthesis to cross-reference data, catching circular trading and financial anomalies automatically.</p>
                <div className="flex items-center gap-2 text-biz-green font-bold text-xs uppercase tracking-widest">
                  <CheckCircle weight="fill" /> Real-time Parsing
                </div>
              </div>
              <div className="p-8 rounded-3xl bg-gradient-to-b from-white to-gray-50 border border-gray-100 shadow-sm hover:shadow-xl hover:border-biz-green/50 transition-all group">
                <div className="w-16 h-16 rounded-2xl bg-accent-50 text-accent-600 flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform"><Robot weight="duotone" /></div>
                <h3 className="text-xl font-black text-gray-900 mb-4">The Research Agent</h3>
                <p className="text-sm text-gray-600 leading-relaxed mb-6">The "Digital Credit Manager". Automatically crawls the web for sector headwinds and litigation, while integrating primary observations from the Credit Officer with web-scale intelligence.</p>
                <div className="flex items-center gap-2 text-biz-green font-bold text-xs uppercase tracking-widest">
                  <CheckCircle weight="fill" /> Web-Scale Search
                </div>
              </div>
              <div className="p-8 rounded-3xl bg-gradient-to-b from-white to-gray-50 border border-gray-100 shadow-sm hover:shadow-xl hover:border-biz-green/50 transition-all group">
                <div className="w-16 h-16 rounded-2xl bg-success-50 text-success-600 flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform"><Scales weight="duotone" /></div>
                <h3 className="text-xl font-black text-gray-900 mb-4">Recommendation Engine</h3>
                <p className="text-sm text-gray-600 leading-relaxed mb-6">Generates the final CAM. Uses explainable algorithms referencing the "Five Cs of Credit" to suggest limit amounts and provide explicit risk premium justifications.</p>
                <div className="flex items-center gap-2 text-biz-green font-bold text-xs uppercase tracking-widest">
                  <CheckCircle weight="fill" /> Explainable AI
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* About Us Section */}
        <div id="about" className="scroll-mt-24 mb-24">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-biz-green/10 text-biz-green text-sm font-bold mb-6">
              <Info weight="bold" /> Our Mission
            </div>
            <h2 className="text-5xl font-black text-biz-black mb-8 tracking-tighter">Revolutionizing Credit with <span className="text-biz-green">Intelligence</span></h2>
            <p className="text-xl text-gray-500 leading-relaxed mb-12">
              FinLens was born out of a simple observation: the human element in credit analysis is vital, but the manual data gathering is a bottleneck. We build the bridge between raw data and human wisdom.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
              <div className="p-8 rounded-[2rem] bg-gray-50 border border-gray-100">
                <Rocket className="text-4xl text-biz-green mb-4" />
                <h4 className="text-lg font-bold mb-2">Our Vision</h4>
                <p className="text-gray-600 text-sm">To be the global standard for AI-powered credit underwriting, enabling faster and fairer access to capital for businesses worldwide.</p>
              </div>
              <div className="p-8 rounded-[2rem] bg-gray-50 border border-gray-100">
                <Browsers className="text-4xl text-biz-green mb-4" />
                <h4 className="text-lg font-bold mb-2">Our Tech</h4>
                <p className="text-gray-600 text-sm">Combining state-of-the-art LLMs with specialized financial data connectors to provide accuracy that exceeds traditional manual processes.</p>
              </div>
            </div>
          </div>
        </div>

      </main>
    </>
  );
}
