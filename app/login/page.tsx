'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck, ArrowRight, WarningCircle, Camera, CheckCircle, SpinnerGap } from '@phosphor-icons/react';

export default function LoginPage() {
    const router = useRouter();

    // Auth State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [justRegistered, setJustRegistered] = useState(false);

    // Face Scanning State
    const [isFaceScanMode, setIsFaceScanMode] = useState(false);
    const [scanState, setScanState] = useState<'initializing' | 'scanning' | 'success'>('initializing');
    const [scanningProgress, setScanningProgress] = useState(0);
    const [isModelsLoaded, setIsModelsLoaded] = useState(false);

    // URL Param Check
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search);
            if (params.get('registered') === 'true') {
                setJustRegistered(true);
            }
        }

        // Load Face API Models Dynamically
        const loadModels = async () => {
            try {
                // Dynamically import face-api to avoid SSR Webpack issues with TextEncoder
                const faceapi = await import('@vladmandic/face-api');

                const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
                await Promise.all([
                    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
                    faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
                    faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
                ]);
                setIsModelsLoaded(true);
            } catch (err) {
                console.error("Failed to load face-api models", err);
            }
        };
        loadModels();

        return () => {
            stopCamera();
        };
    }, []);

    // Camera Refs
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const stopCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
    };

    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user' }
            });

            streamRef.current = stream;

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }

            // Artificial delay for camera init UX
            setTimeout(() => {
                setScanState('scanning');
                startScanningAnimation();
            }, 1500);

        } catch (err) {
            console.error("Camera access denied or failed", err);
            setError("Camera access is required for Super Admin verification.");
            setIsFaceScanMode(false);
        }
    };

    const handleCancelScan = () => {
        stopCamera();
        setIsFaceScanMode(false);
        setScanState('initializing');
        setScanningProgress(0);
    };

    const startScanningAnimation = useCallback(() => {
        setScanningProgress(10);
        let attempts = 0;
        const maxAttempts = 40; // Approx 8-10 seconds of scanning

        const performScan = async () => {
            if (!videoRef.current || !streamRef.current) {
                if (attempts < maxAttempts) setTimeout(performScan, 400);
                return;
            }

            // Ensure stream is actually attached to the video element now that it's rendered
            if (videoRef.current.srcObject !== streamRef.current) {
                videoRef.current.srcObject = streamRef.current;
            }

            try {
                attempts++;
                // Progressively fill the bar up to 85% while scanning
                const calcProgress = Math.min(20 + (attempts * 2), 85);
                setScanningProgress(calcProgress);

                // Wait until the video stream is actually feeding data before analyzing
                if (videoRef.current.readyState < 2 || videoRef.current.videoWidth === 0) {
                    if (attempts >= maxAttempts) {
                        setError("Camera stream failed to load. Please verify browser permissions and try again.");
                        handleCancelScan();
                    } else {
                        setTimeout(performScan, 400); // Wait longer for camera warmup
                    }
                    return;
                }

                // Perform real face detection
                const faceapi = await import('@vladmandic/face-api');
                const detection = await faceapi.detectSingleFace(
                    videoRef.current,
                    new faceapi.TinyFaceDetectorOptions({ inputSize: 160, scoreThreshold: 0.5 })
                ).withFaceLandmarks().withFaceDescriptor();

                if (detection) {
                    setScanningProgress(90);

                    const storedFace = localStorage.getItem('finlens_biometric_id');

                    if (!storedFace) {
                        // First time login - register the face
                        localStorage.setItem('finlens_biometric_id', JSON.stringify(Array.from(detection.descriptor)));
                        setScanningProgress(100);
                        setScanState('success');
                        stopCamera();

                        setTimeout(() => {
                            localStorage.setItem('finlens_role', 'super_admin');
                            localStorage.setItem('face_verified', 'true');
                            router.push('/super-admin/dashboard');
                        }, 2000);
                    } else {
                        // Subsequent login - verify the face
                        const storedDescriptor = new Float32Array(JSON.parse(storedFace));
                        const distance = faceapi.euclideanDistance(detection.descriptor, storedDescriptor);

                        // Stricter distance threshold for exact face match (0.42 instead of default 0.6)
                        if (distance < 0.42) {
                            setScanningProgress(100);
                            setScanState('success');
                            stopCamera();

                            setTimeout(() => {
                                localStorage.setItem('finlens_role', 'super_admin');
                                localStorage.setItem('face_verified', 'true');
                                router.push('/super-admin/dashboard');
                            }, 2000);
                        } else {
                            setError("Identity Alert: You are not the Super Admin. Access Denied.");
                            handleCancelScan();
                        }
                    }
                } else {
                    // Face not found, retry if under max attempts
                    if (attempts >= maxAttempts) {
                        setError("No consistent face detected. Please ensure you are in a well-lit area and try again.");
                        handleCancelScan();
                    } else {
                        // Poll again after 200ms
                        setTimeout(performScan, 200);
                    }
                }
            } catch (err) {
                console.error(err);
                setError("Biometric scanning failed. Please check console.");
                handleCancelScan();
            }
        };

        // Artificial delay for camera init UX
        setTimeout(performScan, 1500);
    }, [router]);

    const handleLoginClick = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (email === 'lavudysiddarth22@gmail.com' && password === 'siddu123') {
            // Check if models loaded
            if (!isModelsLoaded) {
                setError("Please wait a moment while the biometric models are loading...");
                return;
            }
            // Super Admin found, trigger real face scan
            setIsFaceScanMode(true);
            setScanState('initializing');
            startCamera();
        } else {
            // Check custom registered users (signup, super admin created admins, etc.)
            const existingUsers = JSON.parse(localStorage.getItem('finlens_custom_users') || '[]');
            const userMatch = existingUsers.find((u: any) => u.email === email && u.password === password);

            if (userMatch) {
                // Check if account has been explicitly nuked by Super Admin
                if (userMatch.status === 'deleted') {
                    setError("You are not eligible to access this system. Your account has been permanently deactivated by the Super Admin.");
                    return;
                }

                // If it's a first time custom user who hasn't set credentials yet
                if (!userMatch.hasSetupCredentials) {
                    localStorage.setItem('finlens_pending_setup_email', email);
                    localStorage.setItem('finlens_pending_setup_role', userMatch.role);
                    router.push(`/setup-credentials`);
                } else {
                    localStorage.setItem('finlens_role', userMatch.role);
                    localStorage.setItem('finlens_custom_session', JSON.stringify(userMatch));
                    router.push(userMatch.role === 'admin' ? '/admin/dashboard' : '/user/dashboard');
                }
            } else {
                setError('Invalid credentials. Please register a new account or contact your Super Admin.');
            }
        }
    };

    return (
        <div className="min-h-screen bg-biz-bg flex flex-col justify-center items-center p-4">
            <Link href="/" className="flex items-center gap-3 mb-10 group">
                <div className="w-12 h-12 rounded-full bg-biz-black flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                    <ShieldCheck weight="fill" className="text-white text-3xl" />
                </div>
                <span className="text-3xl font-black tracking-tighter text-biz-black font-sans">
                    Fin<span className="text-biz-green">Lens</span>
                </span>
            </Link>

            <div className="w-full max-w-md bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8 sm:p-10 relative overflow-hidden transition-all duration-500">

                {/* Standard Login Form */}
                <div className={`transition-all duration-500 ${isFaceScanMode ? 'opacity-0 translate-x-[-100%] absolute inset-0 pointer-events-none' : 'opacity-100 translate-x-0 relative'}`}>
                    <h1 className="text-2xl font-bold text-biz-black mb-2 text-center">Welcome back</h1>
                    <p className="text-sm text-gray-500 mb-8 text-center font-medium">Enter your credentials to access FinLens Engine.</p>

                    {justRegistered && (
                        <div className="mb-6 p-4 bg-success-50 text-success-800 rounded-xl text-sm font-medium flex items-start gap-3 border border-success-200 animate-in fade-in slide-in-from-top-2">
                            <CheckCircle weight="fill" className="text-xl mt-0.5 shrink-0 text-success-600" />
                            <div>
                                <p className="font-bold text-success-900 mb-1">Registration Complete!</p>
                                <p className="text-success-700/90 text-xs">Your details have been saved and sent to the platform administrators. You may now log in using your new credentials.</p>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="mb-6 p-3 bg-danger-50 text-danger-600 rounded-xl text-sm font-medium flex items-start gap-2 border border-danger-100">
                            <WarningCircle weight="fill" className="text-lg mt-0.5 shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleLoginClick} className="space-y-5">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-1.5">Email ID</label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-biz-green/40 transition-all text-gray-900"
                                placeholder="name@company.com"
                            />
                        </div>
                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="block text-sm font-bold text-gray-700">Password</label>
                                <Link href="/forgot-password" className="text-xs font-bold text-biz-green hover:text-biz-black transition-colors">
                                    Forgot Password?
                                </Link>
                            </div>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-biz-green/40 transition-all text-gray-900"
                                placeholder="••••••••"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full mt-4 bg-biz-black hover:bg-biz-green text-white px-8 py-3.5 rounded-full font-bold transition-colors shadow-sm flex items-center justify-center gap-2 group"
                        >
                            Sign In System
                            <ArrowRight weight="bold" className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </form>

                    <div className="mt-8 text-center text-sm text-gray-500 font-medium">
                        New to FinLens?{' '}
                        <Link href="/signup" className="text-biz-green hover:text-biz-black font-bold transition-colors">
                            Sign Up
                        </Link>
                    </div>
                </div>

                {/* Face Scanning Interface */}
                <div className={`transition-all duration-500 ${!isFaceScanMode ? 'opacity-0 translate-x-[100%] absolute inset-0 pointer-events-none' : 'opacity-100 translate-x-0 relative flex flex-col items-center justify-center h-full'}`}>

                    {scanState === 'initializing' && (
                        <div className="flex flex-col items-center justify-center space-y-4 py-8 animate-in fade-in zoom-in duration-300">
                            <div className="w-20 h-20 rounded-full bg-brand-50 flex items-center justify-center border-4 border-brand-100">
                                <Camera className="text-4xl text-brand-600 animate-pulse" weight="duotone" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900 mt-4">Initializing Camera...</h2>
                            <p className="text-sm text-gray-500 text-center max-w-[250px]">Please ensure your face is well-lit for Super Admin verification.</p>
                        </div>
                    )}

                    {scanState === 'scanning' && (
                        <div className="w-full flex flex-col items-center justify-center animate-in fade-in duration-500">
                            <h2 className="text-xl font-bold text-biz-black mb-6 text-center">Face Biometric Scan</h2>

                            <div className="relative w-48 h-48 rounded-full overflow-hidden border-4 border-gray-100 shadow-xl mb-8">
                                {/* The Live Camera Feed */}
                                <video
                                    ref={videoRef}
                                    autoPlay
                                    playsInline
                                    muted
                                    className="w-full h-full object-cover scale-x-[-1]"
                                />

                                {/* Overlay Targeting Ring */}
                                <div className="absolute inset-0 border-4 border-dashed border-brand-400/70 rounded-full animate-spin-slow pointer-events-none"></div>

                                {/* Scanning line effect */}
                                <div
                                    className="absolute left-0 right-0 h-1 bg-brand-500 shadow-[0_0_15px_3px_rgba(59,130,246,0.6)] z-10 opacity-70"
                                    style={{
                                        top: `${scanningProgress}%`,
                                        transition: 'top 0.3s ease-out'
                                    }}
                                />

                                {/* Tint Overlay */}
                                <div className="absolute inset-0 bg-brand-900/10 mix-blend-overlay pointer-events-none"></div>
                            </div>

                            <div className="w-full space-y-2 mb-8">
                                <div className="flex justify-between text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    <span>Scanning Identity</span>
                                    <span>{scanningProgress}%</span>
                                </div>
                                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-brand-500 transition-all duration-300 ease-out"
                                        style={{ width: `${scanningProgress}%` }}
                                    />
                                </div>
                                <p className="text-center text-xs text-gray-400 mt-2 flex items-center justify-center gap-1.5">
                                    <SpinnerGap className="animate-spin" /> Analyzing facial topology...
                                </p>
                            </div>

                            <div className="flex gap-4">
                                <button
                                    onClick={handleCancelScan}
                                    className="px-6 py-2.5 rounded-full bg-white border border-gray-200 text-sm font-bold text-gray-700 hover:text-biz-black hover:border-gray-300 shadow-sm transition-all"
                                >
                                    Cancel Scan
                                </button>
                            </div>
                        </div>
                    )}

                    {scanState === 'success' && (
                        <div className="flex flex-col items-center justify-center space-y-4 py-8 animate-in fade-in zoom-in duration-500">
                            <div className="w-24 h-24 rounded-full bg-success-50 flex items-center justify-center border-4 border-success-100 scale-in-center">
                                <CheckCircle className="text-5xl text-success-600" weight="fill" />
                            </div>
                            <h2 className="text-2xl font-black text-gray-900 mt-4 text-center">Welcome Sir</h2>
                            <p className="text-sm font-bold text-success-600 text-center bg-success-50 px-4 py-2 rounded-full border border-success-100">
                                Face Identity Verified
                            </p>
                            <p className="text-xs text-gray-400 mt-4 animate-pulse">
                                Redirecting to Master Dashboard...
                            </p>
                        </div>
                    )}
                </div>

            </div>

            {/* Global style extension for scanning animations */}
            <style jsx global>{`
                @keyframes spin-slow {
                    to {
                        transform: rotate(360deg);
                    }
                }
                .animate-spin-slow {
                    animation: spin-slow 8s linear infinite;
                }
                .scale-in-center {
                    animation: scale-in-center 0.5s cubic-bezier(0.250, 0.460, 0.450, 0.940) both;
                }
                @keyframes scale-in-center {
                    0% { transform: scale(0); opacity: 1; }
                    100% { transform: scale(1); opacity: 1; }
                }
            `}</style>
        </div>
    );
}
