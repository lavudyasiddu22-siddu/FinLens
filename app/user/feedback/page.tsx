'use client';

import { 
    ChatCircleText, 
    CheckCircle, 
    Clock, 
    PaperPlaneRight,
    WarningCircle,
    FileText,
    XCircle,
    UserCircle
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { useState, useEffect, useRef } from 'react';

export default function UserFeedbackPage() {
    const [newMessage, setNewMessage] = useState('');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [timelineEvents, setTimelineEvents] = useState<any[]>([]);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [messages, setMessages] = useState<any[]>([]);
    const [currentAppId, setCurrentAppId] = useState<string | null>(null);
    const [targetBank, setTargetBank] = useState<string>('');
    const [companyName, setCompanyName] = useState<string>('');
    const [isTyping, setIsTyping] = useState<boolean>(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        const appsStr = localStorage.getItem('finlens_applications');
        let sessionOrg = 'Your Company';
        try {
            const sess = JSON.parse(localStorage.getItem('finlens_custom_session') || '{}');
            if (sess.orgName) sessionOrg = sess.orgName;
        } catch (e) {
            console.error(e);
        }

        if (appsStr) {
            try {
                const apps = JSON.parse(appsStr);
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const myApps = apps.filter((a: any) => a.company === sessionOrg || !a.company);
                
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                myApps.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
                
                let latest = myApps.length > 0 ? myApps[0] : null;
                const activeIdStr = localStorage.getItem('finlens_active_application_id');
                if (activeIdStr) {
                    const foundApp = myApps.find((a: any) => a.id === activeIdStr);
                    if (foundApp) latest = foundApp;
                }

                if (latest) {
                    setCurrentAppId(latest.id);
                    setTargetBank(latest.bankName || 'the bank');
                    setCompanyName(latest.company || sessionOrg);

                    const createDate = new Date(latest.createdAt);
                    const isDecided = latest.status === 'approved' || latest.status === 'rejected';

                    setTimelineEvents([
                        {
                            id: 1,
                            title: 'Documents Submitted',
                            description: `${latest.type || 'Working Capital Loan'} application and required documents securely submitted to ${latest.bankName || 'the bank'}.`,
                            date: createDate.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }),
                            status: 'completed',
                            icon: FileText
                        },
                        {
                            id: 2,
                            title: 'Financial Analysis',
                            description: 'AI extracted data from GST & Financial statements.',
                            date: new Date(createDate.getTime() + 2 * 60000).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }),
                            status: 'completed',
                            icon: Clock
                        },
                        {
                            id: 3,
                            title: 'Risk Score Generated',
                            description: `AI Risk Engine computed the credit profile. Score: ${latest.score}`,
                            date: new Date(createDate.getTime() + 4 * 60000).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }),
                            status: 'completed',
                            icon: CheckCircle
                        },
                        {
                            id: 4,
                            title: `Under ${latest.bankName || 'Bank'} Review`,
                            description: `Application routed to ${latest.bankName || 'Bank'} Credit Officer for manual evaluation.`,
                            date: new Date(createDate.getTime() + 30 * 60000).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }),
                            status: isDecided ? 'completed' : 'pending',
                            icon: isDecided ? CheckCircle : WarningCircle
                        },
                        {
                            id: 5,
                            title: 'Decision Received',
                            description: isDecided 
                                ? `Application was ${latest.status}.` 
                                : 'Waiting for final confirmation from the bank.',
                            date: isDecided ? new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'Pending',
                            status: isDecided ? 'completed' : 'pending',
                            icon: latest.status === 'approved' ? CheckCircle : latest.status === 'rejected' ? XCircle : Clock
                        }
                    ]);

                    // Look for messages for this specific app
                    const msgKey = `finlens_messages_${latest.id}`;
                    const savedMsgs = localStorage.getItem(msgKey);
                    if (savedMsgs) {
                        setMessages(JSON.parse(savedMsgs));
                    } else {
                        // Init with a greeting based on status
                        const initialMsgs = [
                            {
                                id: Date.now() - 100000,
                                sender: 'bank',
                                text: isDecided 
                                    ? `Hello ${sessionOrg}! Update on your application ${latest.id} with ${latest.bankName}: It has been ${latest.status}. Please let me know if you have any questions.`
                                    : `Hello ${sessionOrg}! We are currently reviewing your application ${latest.id} at ${latest.bankName}. We'll send updates here if we need any additional clarification.`,
                                time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
                            }
                        ];
                        setMessages(initialMsgs);
                        localStorage.setItem(msgKey, JSON.stringify(initialMsgs));
                    }
                }
            } catch (e) {
                 console.error(e);
            }
        }
    }, []);

    const sendMessage = () => {
        if (!newMessage.trim() || !currentAppId) return;

        const newMsgObj = {
            id: Date.now(),
            sender: 'user',
            text: newMessage,
            time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
        };

        const updatedMsgs = [...messages, newMsgObj];
        setMessages(updatedMsgs);
        setNewMessage('');

        const msgKey = `finlens_messages_${currentAppId}`;
        localStorage.setItem(msgKey, JSON.stringify(updatedMsgs));

        setIsTyping(true);

        // Generate a dynamic, contextual reply
        setTimeout(() => {
            const appsStr = localStorage.getItem('finlens_applications');
            let latestApp: any = null;
            if (appsStr) {
                try {
                    const apps = JSON.parse(appsStr);
                    latestApp = apps.find((a: any) => a.id === currentAppId);
                } catch (e) {}
            }

            const bankName = latestApp ? latestApp.bankName : 'our risk committee';
            const company = latestApp ? latestApp.company : 'your business';
            const amt = latestApp ? latestApp.amount : 'the requested loan';
            const purpose = latestApp ? latestApp.type : 'working capital';
            
            const userMsg = newMessage.toLowerCase();
            let aiText = `Thank you for the update on behalf of ${company}. We have added this note to your file. We will notify you once ${bankName} completes the review.`;

            if (userMsg.includes('how long') || userMsg.includes('when')) {
                aiText = `The standard SLA for ${bankName} to process a ${purpose} request of ${amt} is 3-5 business days from document verification. We will expedite where possible.`;
            } else if (userMsg.includes('document') || userMsg.includes('upload') || userMsg.includes('pdf') || userMsg.includes('excel')) {
                aiText = `We have received your recent documents. The AI Risk Engine at ${bankName} is currently parsing them to verify the financials for ${company}.`;
            } else if (userMsg.includes('hello') || userMsg.includes('hi ')) {
                aiText = `Hello! How can the support team at ${bankName} assist you with your application today?`;
            } else if (userMsg.includes('status') || userMsg.includes('update')) {
                aiText = `Your application for ${amt} is currently ${latestApp?.status === 'review' ? 'under review by the credit team' : latestApp?.status || 'processing'}. We'll alert you as soon as ${bankName} makes a decision.`;
            }

            const replyMsgObj = {
                id: Date.now(),
                sender: 'bank',
                text: aiText,
                time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
            };
            const postReplyMsgs = [...updatedMsgs, replyMsgObj];
            setIsTyping(false);
            setMessages(postReplyMsgs);
            localStorage.setItem(msgKey, JSON.stringify(postReplyMsgs));
        }, 1500 + Math.random() * 2000);
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-5xl mx-auto">
            <header className="mb-8">
                <h1 className="text-3xl font-black text-biz-black tracking-tight mb-2">Decision & Feedback</h1>
                <p className="text-gray-500 font-medium">Track your application status and communicate with loan officers.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Timeline */}
                <div className="lg:col-span-1 space-y-6 bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8 max-h-[600px] overflow-y-auto">
                    <h2 className="font-bold text-gray-900 mb-6">Application Journey</h2>
                    
                    {timelineEvents.length === 0 ? (
                        <div className="text-sm text-gray-500 italic">No applications found. Please apply for a loan first.</div>
                    ) : (
                        <div className="relative border-l-2 border-gray-100 ml-4 space-y-8">
                            {timelineEvents.map((event) => {
                                const Icon = event.icon;
                                
                                return (
                                    <div key={event.id} className="relative pl-8">
                                        <div className={cn(
                                            "absolute -left-[17px] top-0 w-8 h-8 rounded-full flex items-center justify-center border-4 border-white",
                                            event.status === 'completed' ? "bg-biz-green text-white" : "bg-gray-200 text-gray-500"
                                        )}>
                                            <Icon weight="fill" className="text-sm" />
                                        </div>
                                        
                                        <div>
                                            <h3 className={cn("font-bold text-sm", event.status === 'completed' ? "text-gray-900" : "text-gray-500")}>
                                                {event.title}
                                            </h3>
                                            <p className="text-xs text-gray-500 mt-1 mb-2 leading-relaxed">{event.description}</p>
                                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{event.date}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Secure Messaging */}
                <div className="lg:col-span-2 bg-white rounded-[2rem] border border-gray-100 shadow-sm flex flex-col h-[600px] overflow-hidden">
                    <div className="p-6 border-b border-gray-100 bg-gray-50 flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center shrink-0">
                            <ChatCircleText weight="fill" className="text-2xl" />
                        </div>
                        <div>
                            <h2 className="font-bold text-gray-900">
                                {targetBank ? `Secure Messaging with ${targetBank}` : 'Secure Messaging'}
                            </h2>
                            <p className="text-xs text-brand-600 font-bold">End-to-End Encrypted &bull; {companyName}</p>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/50">
                        {messages.length === 0 && (
                            <div className="flex flex-col items-center justify-center h-full text-center opacity-50">
                                <ChatCircleText weight="duotone" className="text-6xl text-gray-400 mb-4" />
                                <p className="text-sm font-bold text-gray-500">No active conversations</p>
                            </div>
                        )}
                        {messages.map((msg) => (
                            <div key={msg.id} className={cn("flex gap-4", msg.sender === 'user' ? "flex-row-reverse" : "")}>
                                <div className={cn(
                                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold shadow-sm text-white",
                                    msg.sender === 'user' ? "bg-brand-600" : "bg-biz-black"
                                )}>
                                    {msg.sender === 'user' ? 'U' : 'B'}
                                </div>
                                <div className={cn("flex-1 max-w-[80%] flex flex-col", msg.sender === 'user' ? "items-end" : "items-start")}>
                                    <div className={cn(
                                        "p-4 rounded-2xl shadow-sm text-sm leading-relaxed",
                                        msg.sender === 'user' 
                                            ? "bg-brand-600 text-white rounded-tr-sm text-right" 
                                            : "bg-white border border-gray-100 text-gray-700 rounded-tl-sm"
                                    )}>
                                        <p>{msg.text}</p>
                                    </div>
                                    <span className="text-[10px] font-bold text-gray-400 mt-2 block mx-1">{msg.time}</span>
                                </div>
                            </div>
                        ))}

                        {isTyping && (
                            <div className="flex gap-4">
                                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold shadow-sm text-white bg-biz-black">
                                    B
                                </div>
                                <div className="flex-1 max-w-[80%] flex flex-col items-start">
                                    <div className="p-4 rounded-2xl shadow-sm text-sm leading-relaxed bg-white border border-gray-100 text-gray-700 rounded-tl-sm flex items-center gap-1.5 h-[52px]">
                                        <div className="w-2 h-2 rounded-full bg-gray-300 animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                        <div className="w-2 h-2 rounded-full bg-gray-300 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                        <div className="w-2 h-2 rounded-full bg-gray-300 animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                    </div>
                                    <span className="text-[10px] font-bold text-gray-400 mt-2 block mx-1">Typing...</span>
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </div>

                    <div className="p-4 bg-white border-t border-gray-100 relative">
                        <input 
                            type="text" 
                            placeholder={currentAppId ? "Type a secure message..." : "Apply for a loan to activate messaging"} 
                            className="w-full pl-5 pr-14 py-4 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all disabled:opacity-50"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            disabled={!currentAppId}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    sendMessage();
                                }
                            }}
                        />
                        <button 
                            className="absolute right-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-biz-black text-white flex items-center justify-center hover:bg-biz-green transition-colors disabled:opacity-50"
                            onClick={sendMessage}
                            disabled={!currentAppId || !newMessage.trim()}
                        >
                            <PaperPlaneRight weight="fill" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
