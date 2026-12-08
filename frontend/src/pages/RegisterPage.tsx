import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/auth.service';
import { Loader2, User, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import Lottie from 'lottie-react';
import loginAnimation from '../assets/people.json';
import { useToast } from '../components/ToastContext';

const RegisterPage = () => {
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    // Field-level validation state
    const [fieldErrors, setFieldErrors] = useState<{ name?: string; email?: string; password?: string }>({});
    const [loading, setLoading] = useState(false);

    const validateForm = () => {
        const errors: { name?: string; email?: string; password?: string } = {};
        let isValid = true;

        if (!name) {
            errors.name = 'Full name is required';
            isValid = false;
        }

        if (!email) {
            errors.email = 'Email is required';
            isValid = false;
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            errors.email = 'Please enter a valid email address';
            isValid = false;
        }

        if (!password) {
            errors.password = 'Password is required';
            isValid = false;
        } else if (password.length < 6) {
            errors.password = 'Password must be at least 6 characters';
            isValid = false;
        }

        setFieldErrors(errors);
        return isValid;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFieldErrors({});

        if (!validateForm()) return;

        setLoading(true);
        try {
            const response = await authService.register({ name, email, password });
            if (response.success) {
                showToast('Account created successfully! Please login.', 'success');
                navigate('/login');
            }
        } catch (err: any) {
            const errorMessage = err.response?.data?.error?.message || 'Registration failed. Please try again.';
            showToast(errorMessage, 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-white">
            {/* Left Side - Brand/Creative (Hidden on mobile) */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-indigo-900 to-primary-800 items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-pattern opacity-10"></div>

                <div className="relative z-10 flex flex-col items-center max-w-lg mx-auto w-full px-8">
                    {/* Lottie Animation (Reused for consistency but logic could differ) */}
                    <div className="w-full max-w-sm mb-8 bg-white/5 backdrop-blur-sm rounded-3xl p-6 shadow-2xl border border-white/10">
                        <Lottie
                            animationData={loginAnimation}
                            loop={true}
                            className="w-full h-auto"
                        />
                    </div>

                    <h1 className="text-4xl font-bold text-white mb-6 text-center">Join TaskFlow</h1>
                    <p className="indigo-100 text-lg text-center leading-relaxed font-medium text-white/80">
                        Start organizing your work today. Create an account and boost your productivity.
                    </p>
                </div>

                <div className="absolute top-0 right-0 w-96 h-96 bg-pink-500 rounded-full mix-blend-overlay filter blur-[100px] opacity-30 translate-x-1/2 -translate-y-1/2 animate-blob"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary-500 rounded-full mix-blend-overlay filter blur-[100px] opacity-30 -translate-x-1/2 translate-y-1/2 animate-blob animation-delay-2000"></div>
            </div>

            {/* Right Side - Form (Fully Responsive) */}
            <div className="flex-1 flex items-center justify-center p-6 sm:p-12 lg:p-16 relative bg-white min-h-screen lg:min-h-0 overflow-hidden">
                {/* Mobile Background Decoration */}
                <div className="lg:hidden absolute inset-0 bg-gradient-to-br from-indigo-50 to-white -z-10"></div>

                <div className="absolute top-0 left-0 -mt-20 -ml-20 w-80 h-80 bg-indigo-50 rounded-full blur-3xl opacity-40 pointer-events-none"></div>
                <div className="absolute bottom-0 right-0 -mb-20 -mr-20 w-80 h-80 bg-purple-50 rounded-full blur-3xl opacity-40 pointer-events-none"></div>

                <div className="max-w-md w-full space-y-8 animate-in fade-in slide-in-from-right-12 duration-1000 relative z-10">
                    <div className="text-center lg:text-left">
                        <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-700 tracking-tight pb-1">
                            Create Account
                        </h2>
                        <p className="mt-3 text-base text-slate-500 font-medium">
                            Already have an account?{' '}
                            <Link to="/login" className="font-bold text-indigo-600 hover:text-indigo-700 transition-colors hover:underline decoration-2 underline-offset-2">
                                Sign in
                            </Link>
                        </p>
                    </div>

                    <form className="mt-8 space-y-7" onSubmit={handleSubmit} noValidate>
                        <div className="space-y-6">
                            <div className="group">
                                <label htmlFor="name" className="block text-sm font-bold text-slate-700 mb-2 ml-1">
                                    Full Name
                                </label>
                                <div className={`relative rounded-2xl shadow-sm transition-all duration-300 ${fieldErrors.name ? 'ring-2 ring-red-100' : ''}`}>
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <User className={`h-5 w-5 transition-colors duration-300 ${fieldErrors.name ? 'text-red-400' : 'text-slate-400 group-focus-within:text-indigo-500'}`} aria-hidden="true" />
                                    </div>
                                    <input
                                        id="name"
                                        name="name"
                                        type="text"
                                        autoComplete="name"
                                        required
                                        value={name}
                                        onChange={(e) => {
                                            setName(e.target.value);
                                            if (fieldErrors.name) setFieldErrors(prev => ({ ...prev, name: undefined }));
                                        }}
                                        className={`appearance-none block w-full pl-12 pr-4 py-4 bg-slate-50 border border-transparent rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-4 transition-all duration-300 font-medium sm:text-sm ${fieldErrors.name
                                            ? 'focus:ring-red-500/10 focus:border-red-500'
                                            : 'focus:ring-indigo-500/10 focus:border-indigo-500'
                                            }`}
                                        placeholder="John Doe"
                                    />
                                </div>
                                {fieldErrors.name && (
                                    <p className="mt-2 text-sm text-red-600 font-medium animate-in slide-in-from-top-1 ml-1">
                                        {fieldErrors.name}
                                    </p>
                                )}
                            </div>

                            <div className="group">
                                <label htmlFor="email" className="block text-sm font-bold text-slate-700 mb-2 ml-1">
                                    Email Address
                                </label>
                                <div className={`relative rounded-2xl shadow-sm transition-all duration-300 ${fieldErrors.email ? 'ring-2 ring-red-100' : ''}`}>
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <Mail className={`h-5 w-5 transition-colors duration-300 ${fieldErrors.email ? 'text-red-400' : 'text-slate-400 group-focus-within:text-indigo-500'}`} aria-hidden="true" />
                                    </div>
                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        required
                                        value={email}
                                        onChange={(e) => {
                                            setEmail(e.target.value);
                                            if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: undefined }));
                                        }}
                                        className={`appearance-none block w-full pl-12 pr-4 py-4 bg-slate-50 border border-transparent rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-4 transition-all duration-300 font-medium sm:text-sm ${fieldErrors.email
                                            ? 'focus:ring-red-500/10 focus:border-red-500'
                                            : 'focus:ring-indigo-500/10 focus:border-indigo-500'
                                            }`}
                                        placeholder="you@example.com"
                                    />
                                </div>
                                {fieldErrors.email && (
                                    <p className="mt-2 text-sm text-red-600 font-medium animate-in slide-in-from-top-1 ml-1">
                                        {fieldErrors.email}
                                    </p>
                                )}
                            </div>

                            <div className="group">
                                <label htmlFor="password" className="block text-sm font-bold text-slate-700 mb-2 ml-1">
                                    Password
                                </label>
                                <div className={`relative rounded-2xl shadow-sm ${fieldErrors.password ? 'ring-2 ring-red-100' : ''}`}>
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <Lock className={`h-5 w-5 transition-colors duration-300 ${fieldErrors.password ? 'text-red-400' : 'text-slate-400 group-focus-within:text-indigo-500'}`} aria-hidden="true" />
                                    </div>
                                    <input
                                        id="password"
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        autoComplete="new-password"
                                        required
                                        value={password}
                                        onChange={(e) => {
                                            setPassword(e.target.value);
                                            if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: undefined }));
                                        }}
                                        className={`appearance-none block w-full pl-12 pr-12 py-4 bg-slate-50 border border-transparent rounded-2xl text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-4 transition-all duration-300 font-medium sm:text-sm ${fieldErrors.password
                                            ? 'focus:ring-red-500/10 focus:border-red-500'
                                            : 'focus:ring-indigo-500/10 focus:border-indigo-500'
                                            }`}
                                        placeholder="••••••••"
                                    />
                                    <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="text-slate-400 hover:text-slate-600 focus:outline-none transition-colors p-1 rounded-lg hover:bg-slate-100"
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-5 w-5" aria-hidden="true" />
                                            ) : (
                                                <Eye className="h-5 w-5" aria-hidden="true" />
                                            )}
                                        </button>
                                    </div>
                                </div>
                                {fieldErrors.password && (
                                    <p className="mt-2 text-sm text-red-600 font-medium animate-in slide-in-from-top-1 ml-1">
                                        {fieldErrors.password}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full flex justify-center items-center py-4 px-6 border border-transparent rounded-2xl shadow-lg shadow-indigo-500/25 text-base font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/30 disabled:opacity-70 disabled:cursor-not-allowed transition-all duration-300 transform hover:-translate-y-1 active:translate-y-0"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="animate-spin h-5 w-5 mr-2" />
                                        Creating Account...
                                    </>
                                ) : 'Create Free Account'}
                            </button>
                        </div>
                    </form>

                    {/* Divider */}
                    <div className="relative mt-8">
                        <div className="absolute inset-0 flex items-center" aria-hidden="true">
                            <div className="w-full border-t border-slate-200"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-4 bg-white text-slate-400 font-medium tracking-wide text-xs uppercase">or sign up with</span>
                        </div>
                    </div>

                    {/* Mock Social Buttons */}
                    <div className="grid grid-cols-2 gap-4 mt-6">
                        <button type="button" className="flex items-center justify-center w-full px-4 py-3 border border-slate-200 rounded-xl shadow-sm bg-white text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all hover:-translate-y-0.5">
                            <svg className="h-5 w-5 mr-2" aria-hidden="true" fill="currentColor" viewBox="0 0 24 24"><path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .533 5.333.533 12S5.867 24 12.48 24c3.44 0 6.013-1.133 8.053-3.24 2.08-2.12 2.653-5.387 2.653-7.853 0-.787-.08-1.547-.2-2.293h-10.51z" /></svg>
                            Google
                        </button>
                        <button type="button" className="flex items-center justify-center w-full px-4 py-3 border border-slate-200 rounded-xl shadow-sm bg-white text-sm font-semibold text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-all hover:-translate-y-0.5">
                            <svg className="h-5 w-5 mr-2 text-slate-900" aria-hidden="true" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" /></svg>
                            GitHub
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default RegisterPage;
