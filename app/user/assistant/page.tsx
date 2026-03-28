'use client';

import { 
    Robot, 
    PaperPlaneRight, 
    Info, 
    Lightbulb, 
    ShieldCheck, 
    Clock 
} from '@phosphor-icons/react';
import { useState, useEffect, useRef } from 'react';

export default function UserAssistantPage() {
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [messages, setMessages] = useState<any[]>([]);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [latestApp, setLatestApp] = useState<any>(null);

    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isTyping]);

    useEffect(() => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let app: any = null;
        let orgName = 'Your Company';
        try {
            const sessStr = localStorage.getItem('finlens_custom_session');
            if (sessStr) {
                const sess = JSON.parse(sessStr);
                if (sess.orgName) orgName = sess.orgName;
            }
            const appsStr = localStorage.getItem('finlens_applications');
            if (appsStr) {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const apps = JSON.parse(appsStr).filter((a: any) => a.company === orgName || !a.company);
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                apps.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
                if (apps.length > 0) app = apps[0];
            }
        } catch (e) {
            console.error(e);
        }

        setLatestApp(app);

        let initialMsg = '';
        if (app && app.score) {
            if (app.score >= 70) {
                initialMsg = `Hello ${orgName}! I see you recently applied for a ${app.amount} loan. With an excellent Risk Score of ${app.score}, your application looks very strong! 🚀 How can I assist you with your approval process today?`;
            } else if (app.score >= 50) {
                initialMsg = `Hello ${orgName}. Your latest application for ${app.amount} currently has a Risk Score of ${app.score}. This is a moderate risk categorisation. 📊 Would you like to know how to improve it or what additional documents might help?`;
            } else {
                initialMsg = `Hi ${orgName}. I see your application for ${app.amount}. With a Risk Score of ${app.score}, we might need to bolster your file with some additional data to improve your chances. 😔 What can I help you with?`;
            }
        } else {
            initialMsg = `Hello ${orgName}! I am your FinLens Assistant. I can help you understand your loan eligibility, guide you through document requirements, or explain components of your recent AI Risk Report. How can I assist you today?`;
        }

        setMessages([{
            sender: 'ai',
            message: initialMsg
        }]);
    }, []);

    const handleSend = () => {
        if (!input.trim()) return;
        
        const newMsg = { sender: 'user', message: input };
        setMessages(prev => [...prev, newMsg]);
        setInput('');
        setIsTyping(true);

        setTimeout(() => {
            let aiResponse = "";
            const lowerInput = newMsg.message.toLowerCase();
            
            const companyName = latestApp?.company || 'your company';
            const bankName = latestApp?.bankName || 'our partner bank';
            const reqAmount = latestApp?.amount || 'the requested loan';
            const reqType = latestApp?.type || 'Working Capital';
            const reqDate = latestApp?.createdAt ? new Date(latestApp.createdAt).toLocaleDateString() : 'recently';
            const curScore = latestApp?.score || 'Pending';
            const curStatus = latestApp?.status || 'Processing';
            const rev = latestApp?.revenue || 'your declared financials';
            
            // Complex response generation logic to mimic real AI understanding exact details
            if (lowerInput.includes('hello') || lowerInput.includes('hi ') || lowerInput === 'hi') {
                aiResponse = `Hello there! 😊 It is an absolute pleasure to speak with you today. I have ${companyName}'s file right here on my desk. How can I support your ${reqType} application for ${reqAmount} today?`;
            } else if (lowerInput.includes('how are you') || lowerInput.includes('feel')) {
                aiResponse = `I'm just a digital assistant, but honestly, I'm feeling incredibly optimistic today! 🌟 I was just reviewing ${companyName}'s file from ${reqDate}, and seeing businesses like yours grow is exactly what I'm built for. What's on your mind?`;
            } else if (lowerInput.includes('score') || lowerInput.includes('risk') || lowerInput.includes('calculate')) {
                if (curScore >= 70) {
                    aiResponse = `I completely understand why you're asking! I am thrilled to tell you that your Risk Score of ${curScore} is considered excellent! 🎉 It was calculated seamlessly by contrasting your strong declared revenue of ${rev} against the ${reqAmount} you are requesting for ${reqType}. ${bankName} loves seeing this ratio!`;
                } else if (curScore !== 'Pending' && curScore < 50) {
                    aiResponse = `I sense some concern, and honestly, I understand. Your Risk Score is currently ${curScore}. 🤝 Please don't be discouraged! This happens when the AI weighs your declared revenue (${rev}) against the high ${reqAmount} requested. We can work together to improve this by restructuring the request for ${bankName}.`;
                } else {
                    aiResponse = `Your Risk Score is currently sitting at ${curScore}. 📈 It's a solid middle ground! The AI calculates this exact number by taking your revenue (${rev}) and running deep comparisons against typical ${reqType} profiles at ${bankName}. By clarifying some numbers, we can make this even stronger!`;
                }
            } else if (lowerInput.includes('document') || lowerInput.includes('upload') || lowerInput.includes('prepare') || lowerInput.includes('pdf') || lowerInput.includes('excel')) {
                const docStatus = latestApp?.documentsValid === false ? 'flagged some anomalies' : (latestApp?.documents ? 'successfully verified' : 'still awaiting upload');
                aiResponse = `Absolutely, documents are practically my favorite topic. 📁 For your ${reqType} with ${bankName}, you need your GST/ITR (PDF) and Bank Statements (Excel). Right now, my records show your documents are ${docStatus}! Our AI engine cross-references the exact figures in those files against your stated ${rev} revenue.`;
            } else if (lowerInput.includes('status') || lowerInput.includes('progress') || lowerInput.includes('update') || lowerInput.includes('long')) {
                aiResponse = `I know waiting for capital can be stressful, so let me ease your mind right now. 😌 As of today, your application from ${reqDate} for ${reqAmount} is exactly marked as: **${curStatus.toUpperCase()}**. The credit officers at ${bankName} are actively reviewing the details for ${companyName}. I will notify you the exact moment the status changes!`;
            } else if (lowerInput.includes('explain') || lowerInput.includes('notification') || lowerInput.includes('mean') || lowerInput.includes('alert')) {
                aiResponse = `I would be happy to explain! 🔍 When analyzing an application for ${reqAmount}, if the AI finds that the uploads (like your GST/ITR) don't align perfectly with the stated ${rev} revenue, it generates an instant notification. It's just a safeguard to make sure ${companyName} presents a flawless file to ${bankName}. Everything must be exact!`;
            } else if (lowerInput.includes('detail') || lowerInput.includes('exact') || lowerInput.includes('specific')) {
                aiResponse = `You want exact details? I love that! 🎯 Here is exactly what I see in my system right now for ${companyName}:\n\n- Applied To: ${bankName}\n- Loan Amount: ${reqAmount} (${reqType})\n- Revenue Declared: ${rev}\n- Submission Date: ${reqDate}\n- Current Risk Score: ${curScore}\n- Live Status: ${curStatus}\n\nI have every detail memorized. What specific aspect would you like to discuss?`;
            } else if (lowerInput.includes('thank')) {
                aiResponse = `You are most definitely welcome! 💚 I am constantly monitoring ${companyName}'s profile and the ${bankName} integration to ensure your ${reqAmount} request goes smoothly. Have a wonderful day!`;
            } else {
                aiResponse = `That is a fascinating point you bring up... 🤔 As an AI, I am constantly trying to align what you just said with the exact details of your ${reqType} application for ${reqAmount}. Since your current status with ${bankName} is ${curStatus}, ensuring absolute accuracy regarding your ${rev} revenue is our top priority. Could you elaborate slightly on what you mean so I can give you a 100% precise answer?`;
            }

            setMessages(prev => [...prev, { sender: 'ai', message: aiResponse }]);
            setIsTyping(false);
        }, 1800);
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-5xl mx-auto h-[calc(100vh-80px)] flex flex-col">
            <header className="mb-4 shrink-0">
                <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">FinLens Assistant</h1>
                <p className="text-gray-500 font-medium flex items-center gap-2">
                    <ShieldCheck weight="fill" className="text-success-600" />
                    Always-on context-aware guidance powered by Generative AI.
                </p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-[600px] mb-6">
                
                {/* Main Chat Interface */}
                <div className="lg:col-span-3 bg-white rounded-[2rem] border border-gray-100 shadow-sm flex flex-col overflow-hidden relative">
                    <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center relative">
                            <Robot weight="fill" className="text-xl" />
                            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-success-500 rounded-full border-2 border-white"></span>
                        </div>
                        <div>
                            <h2 className="font-bold text-gray-900 text-sm">FinLens Copilot</h2>
                            <p className="text-[10px] text-success-600 font-bold uppercase tracking-wider">Online</p>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-6">
                        {messages.map((msg, index) => (
                            <div key={index} className={`flex gap-4 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${msg.sender === 'ai' ? 'bg-gradient-to-tr from-brand-600 to-biz-black text-white' : 'bg-gray-100 text-gray-600 font-bold text-xs'}`}>
                                    {msg.sender === 'ai' ? <Robot weight="fill" /> : 'U'}
                                </div>
                                <div className={`max-w-[85%] ${msg.sender === 'user' ? 'flex flex-col items-end' : ''}`}>
                                    <div className={`p-4 text-sm leading-relaxed shadow-sm ${
                                        msg.sender === 'ai' 
                                            ? 'bg-white border border-gray-100 rounded-2xl rounded-tl-sm text-gray-700 whitespace-pre-wrap' 
                                            : 'bg-biz-black text-white rounded-2xl rounded-tr-sm'
                                    }`}>
                                        {msg.message}
                                    </div>
                                    <span className="text-[10px] font-bold text-gray-400 mt-2 block mx-1">
                                        <Clock weight="bold" className="inline mr-1" /> Just now
                                    </span>
                                </div>
                            </div>
                        ))}

                        {isTyping && (
                            <div className="flex gap-4">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brand-600 to-biz-black text-white flex items-center justify-center shrink-0 shadow-sm">
                                    <Robot weight="fill" />
                                </div>
                                <div className="bg-white border border-gray-100 p-4 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-1.5 w-16 h-12">
                                    <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></div>
                                    <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce delay-75"></div>
                                    <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce delay-150"></div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="p-4 bg-white border-t border-gray-100">
                        <div className="relative">
                            <input 
                                type="text" 
                                placeholder="Message Copilot..." 
                                className="w-full pl-5 pr-14 py-4 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-biz-green/40 transition-all shadow-inner"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleSend();
                                }}
                            />
                            <button 
                                className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-biz-black text-white flex items-center justify-center hover:bg-biz-green transition-colors shadow-sm disabled:opacity-50"
                                onClick={handleSend}
                                disabled={!input.trim()}
                            >
                                <PaperPlaneRight weight="fill" />
                            </button>
                        </div>
                        <p className="text-center text-[10px] text-gray-400 mt-3 font-medium">FinLens AI can make mistakes. Always verify critical information.</p>
                    </div>
                </div>

                {/* Suggestions Sidebar */}
                <div className="lg:col-span-1 space-y-4">
                    <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
                        <h3 className="font-bold text-gray-900 text-sm mb-2 flex items-center gap-2">
                            <Info weight="fill" className="text-gray-400 text-lg" />
                            Context Aware
                        </h3>
                        <p className="text-xs text-gray-500 leading-relaxed">
                            The assistant is grounded on your active application data to proactively assist with your specific scenario.
                        </p>
                    </div>
                </div>

            </div>
        </div>
    );
}
