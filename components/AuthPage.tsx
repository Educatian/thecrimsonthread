import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

interface AuthPageProps {
    onSuccess?: () => void;
}

// Floating particle component for scientific background
const FloatingParticles: React.FC = () => {
    const particles = Array.from({ length: 30 }, (_, i) => ({
        id: i,
        size: Math.random() * 4 + 2,
        left: Math.random() * 100,
        top: Math.random() * 100,
        duration: Math.random() * 20 + 15,
        delay: Math.random() * 10,
    }));

    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {particles.map((p) => (
                <div
                    key={p.id}
                    className="absolute rounded-full bg-red-300/30 animate-float"
                    style={{
                        width: `${p.size}px`,
                        height: `${p.size}px`,
                        left: `${p.left}%`,
                        top: `${p.top}%`,
                        animationDuration: `${p.duration}s`,
                        animationDelay: `${p.delay}s`,
                    }}
                />
            ))}
        </div>
    );
};

// 3D Floating Network - centered behind the auth card
const FloatingNetwork3D: React.FC = () => {
    // Create nodes in a more centered, 3D-like arrangement
    const nodes = [
        // Center cluster
        { x: 50, y: 50, z: 1, size: 8 },
        { x: 45, y: 35, z: 0.8, size: 6 },
        { x: 55, y: 40, z: 0.9, size: 7 },
        { x: 40, y: 55, z: 0.7, size: 5 },
        { x: 60, y: 60, z: 0.85, size: 6 },
        { x: 50, y: 70, z: 0.75, size: 5 },
        // Outer nodes
        { x: 30, y: 30, z: 0.5, size: 4 },
        { x: 70, y: 25, z: 0.6, size: 5 },
        { x: 25, y: 65, z: 0.55, size: 4 },
        { x: 75, y: 70, z: 0.5, size: 4 },
        { x: 35, y: 80, z: 0.45, size: 3 },
        { x: 65, y: 85, z: 0.4, size: 3 },
        // Far nodes
        { x: 15, y: 45, z: 0.3, size: 3 },
        { x: 85, y: 50, z: 0.35, size: 3 },
        { x: 20, y: 20, z: 0.25, size: 2 },
        { x: 80, y: 15, z: 0.3, size: 2 },
    ];

    // Define connections between nodes
    const connections = [
        [0, 1], [0, 2], [0, 3], [0, 4], [0, 5],
        [1, 2], [1, 6], [2, 7], [3, 8], [4, 9],
        [5, 10], [5, 11], [6, 12], [7, 13],
        [6, 14], [7, 15], [1, 7], [3, 4],
        [8, 10], [9, 11], [12, 14], [13, 15],
    ];

    return (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
            <svg className="w-full h-full max-w-4xl mx-auto" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
                <defs>
                    {/* Glow filter */}
                    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="0.5" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                    {/* Gradient for lines */}
                    <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#dc2626" stopOpacity="0.3" />
                        <stop offset="50%" stopColor="#991b1b" stopOpacity="0.5" />
                        <stop offset="100%" stopColor="#dc2626" stopOpacity="0.3" />
                    </linearGradient>
                </defs>

                {/* Animated connection lines */}
                {connections.map(([from, to], i) => (
                    <line
                        key={`line-${i}`}
                        x1={nodes[from].x}
                        y1={nodes[from].y}
                        x2={nodes[to].x}
                        y2={nodes[to].y}
                        stroke="url(#lineGradient)"
                        strokeWidth={0.15 + nodes[from].z * 0.1}
                        opacity={0.3 + nodes[from].z * 0.3}
                        className="animate-pulse"
                        style={{ animationDelay: `${i * 0.1}s`, animationDuration: '3s' }}
                    />
                ))}

                {/* Animated nodes */}
                {nodes.map((node, i) => (
                    <g key={`node-${i}`}>
                        {/* Outer glow */}
                        <circle
                            cx={node.x}
                            cy={node.y}
                            r={node.size * 0.6}
                            fill="#dc2626"
                            opacity={0.1 + node.z * 0.15}
                            className="animate-ping"
                            style={{
                                animationDuration: `${3 + i * 0.2}s`,
                                transformOrigin: `${node.x}px ${node.y}px`
                            }}
                        />
                        {/* Main node */}
                        <circle
                            cx={node.x}
                            cy={node.y}
                            r={node.size * 0.3}
                            fill="#991b1b"
                            opacity={0.4 + node.z * 0.4}
                            filter="url(#glow)"
                            style={{
                                animation: `float3D ${4 + i * 0.3}s ease-in-out infinite`,
                                animationDelay: `${i * 0.15}s`,
                                transformOrigin: `${node.x}px ${node.y}px`
                            }}
                        />
                        {/* Inner bright spot */}
                        <circle
                            cx={node.x}
                            cy={node.y}
                            r={node.size * 0.15}
                            fill="#fca5a5"
                            opacity={0.5 + node.z * 0.3}
                        />
                    </g>
                ))}

                {/* Data pulse animations along connections */}
                {connections.slice(0, 8).map(([from, to], i) => (
                    <circle
                        key={`pulse-${i}`}
                        r="0.4"
                        fill="#f87171"
                        opacity="0.8"
                    >
                        <animateMotion
                            dur={`${2 + i * 0.5}s`}
                            repeatCount="indefinite"
                            path={`M${nodes[from].x},${nodes[from].y} L${nodes[to].x},${nodes[to].y}`}
                        />
                    </circle>
                ))}
            </svg>
        </div>
    );
};

// Orbiting rings animation (subtle background)
const OrbitingRings: React.FC = () => (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-5">
        <div className="relative w-[800px] h-[800px]">
            <div className="absolute inset-0 border border-red-600 rounded-full animate-spin-slow" />
            <div
                className="absolute inset-16 border border-red-400 rounded-full animate-spin-slow"
                style={{ animationDirection: 'reverse', animationDuration: '30s' }}
            />
            <div
                className="absolute inset-32 border border-red-300 rounded-full animate-spin-slow"
                style={{ animationDuration: '40s' }}
            />
        </div>
    </div>
);

export const AuthPage: React.FC<AuthPageProps> = ({ onSuccess }) => {
    const [isSignUp, setIsSignUp] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [mounted, setMounted] = useState(false);

    const { signIn, signUp } = useAuth();

    useEffect(() => {
        setMounted(true);
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setMessage(null);

        if (!email || !password) {
            setError('Please fill in all fields.');
            return;
        }

        if (isSignUp && password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }

        setLoading(true);

        try {
            if (isSignUp) {
                const { error } = await signUp(email, password);
                if (error) {
                    setError(error.message);
                } else {
                    setMessage('Check your email for the confirmation link!');
                }
            } else {
                const { error } = await signIn(email, password);
                if (error) {
                    setError(error.message);
                } else {
                    onSuccess?.();
                }
            }
        } catch (err) {
            setError('An unexpected error occurred.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-gray-100 flex items-center justify-center p-4 relative overflow-hidden">
            {/* Animated background elements */}
            <FloatingParticles />
            <FloatingNetwork3D />
            <OrbitingRings />

            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-white/80 via-transparent to-white/40 pointer-events-none" />

            <div className={`max-w-md w-full relative z-10 transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                {/* Logo Section with entrance animation */}
                <div className="text-center mb-8">
                    <div className={`transition-all duration-700 delay-300 ${mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}>
                        <div className="relative inline-block">
                            <img
                                src="/app-icon.png"
                                alt="The Crimson Thread"
                                className="w-28 h-28 mx-auto mb-4 rounded-2xl shadow-2xl ring-4 ring-white/50 hover:scale-105 transition-transform duration-300"
                            />
                            {/* Glow effect */}
                            <div className="absolute inset-0 w-28 h-28 mx-auto rounded-2xl bg-red-500/20 blur-xl -z-10 animate-pulse" />
                        </div>
                    </div>
                    <h1 className={`text-4xl font-bold text-red-800 mb-2 transition-all duration-700 delay-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                        The Crimson Thread
                    </h1>
                    <p className={`text-gray-600 transition-all duration-700 delay-700 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
                        Navigate your doctoral journey with confidence
                    </p>
                    {/* Decorative line */}
                    <div className={`mt-4 mx-auto w-24 h-1 bg-gradient-to-r from-transparent via-red-600 to-transparent rounded-full transition-all duration-700 delay-900 ${mounted ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'}`} />
                </div>

                {/* Auth Card with glassmorphism */}
                <div className={`bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden border border-white/50 transition-all duration-700 delay-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                    {/* Tab Switcher */}
                    <div className="flex border-b border-gray-200/50">
                        <button
                            onClick={() => { setIsSignUp(false); setError(null); setMessage(null); }}
                            className={`flex-1 py-4 text-center font-medium transition-all duration-300 ${!isSignUp
                                ? 'text-red-800 border-b-2 border-red-800 bg-red-50/50'
                                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50/50'
                                }`}
                        >
                            Sign In
                        </button>
                        <button
                            onClick={() => { setIsSignUp(true); setError(null); setMessage(null); }}
                            className={`flex-1 py-4 text-center font-medium transition-all duration-300 ${isSignUp
                                ? 'text-red-800 border-b-2 border-red-800 bg-red-50/50'
                                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50/50'
                                }`}
                        >
                            Sign Up
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="p-8 space-y-6">
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm animate-shake">
                                {error}
                            </div>
                        )}

                        {message && (
                            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                                {message}
                            </div>
                        )}

                        <div className="space-y-1">
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                Email Address
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="student@ua.edu"
                                className="w-full px-4 py-3 bg-white/70 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200 placeholder:text-gray-400"
                                disabled={loading}
                            />
                        </div>

                        <div className="space-y-1">
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                                Password
                            </label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-4 py-3 bg-white/70 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200 placeholder:text-gray-400"
                                disabled={loading}
                            />
                        </div>

                        {isSignUp && (
                            <div className="space-y-1 animate-fadeIn">
                                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                                    Confirm Password
                                </label>
                                <input
                                    id="confirmPassword"
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full px-4 py-3 bg-white/70 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200 placeholder:text-gray-400"
                                    disabled={loading}
                                />
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-red-700 to-red-800 text-white font-semibold py-3 px-4 rounded-lg hover:from-red-800 hover:to-red-900 focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:from-red-400 disabled:to-red-500 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                    </svg>
                                    {isSignUp ? 'Creating Account...' : 'Signing In...'}
                                </span>
                            ) : (
                                isSignUp ? 'Create Account' : 'Sign In'
                            )}
                        </button>
                    </form>
                </div>

                {/* Footer with animated elements */}
                <div className={`text-center mt-6 transition-all duration-700 delay-1000 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
                    <p className="text-gray-500 text-sm">
                        University of Alabama
                    </p>
                    <p className="text-gray-400 text-xs mt-1">
                        Instructional Leadership PhD Program
                    </p>
                    {/* PhD journey icon trail */}
                    <div className="flex items-center justify-center gap-2 mt-4 text-red-300">
                        <span className="text-lg">📚</span>
                        <span className="text-xs">→</span>
                        <span className="text-lg">📝</span>
                        <span className="text-xs">→</span>
                        <span className="text-lg">🔬</span>
                        <span className="text-xs">→</span>
                        <span className="text-lg">🎓</span>
                    </div>
                </div>
            </div>

            {/* Custom CSS for animations */}
            <style>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0) translateX(0); }
                    25% { transform: translateY(-20px) translateX(10px); }
                    50% { transform: translateY(-10px) translateX(-5px); }
                    75% { transform: translateY(-30px) translateX(5px); }
                }
                @keyframes float3D {
                    0%, 100% { transform: scale(1) translateY(0); }
                    50% { transform: scale(1.1) translateY(-2px); }
                }
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-5px); }
                    75% { transform: translateX(5px); }
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-float { animation: float linear infinite; }
                .animate-spin-slow { animation: spin 20s linear infinite; }
                .animate-shake { animation: shake 0.3s ease-in-out; }
                .animate-fadeIn { animation: fadeIn 0.3s ease-out; }
            `}</style>
        </div>
    );
};
