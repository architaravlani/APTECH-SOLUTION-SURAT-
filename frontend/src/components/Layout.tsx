import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Menu, X, LogOut } from 'lucide-react';
import TopHeader from './TopHeader';

import logo from '../assets/logo.png';

export default function Layout() {
    const location = useLocation();
    const navigate = useNavigate();
    const [isSidebarOpen, setSidebarOpen] = useState(true);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    ];

    return (
        <div className="flex h-screen bg-slate-50 relative">
            {/* Mobile/Collapsed Sidebar Toggle Button */}
            <button
                onClick={() => setSidebarOpen(!isSidebarOpen)}
                className="absolute top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-md hover:bg-slate-50 md:hidden"
            >
                {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>


            {/* Sidebar */}
            <aside
                className={`
                    absolute md:relative z-40 h-full bg-white border-r border-slate-200 flex flex-col transition-all duration-300 ease-in-out
                    ${isSidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0 md:w-[72px]'}
                `}
            >
                {/* Logo Section */}
                <div className={`border-b border-gray-100 flex items-center transition-all duration-300 ${isSidebarOpen ? 'p-6 justify-between' : 'p-4 flex-col gap-4 justify-center'}`}>
                    <div className={`flex items-center gap-3 ${!isSidebarOpen && 'flex-col'}`}>
                        <img
                            src={logo}
                            alt="Logo"
                            className={`transition-all duration-300 ${isSidebarOpen ? 'h-10' : 'h-8'}`}
                        />
                        {isSidebarOpen && (
                            <div className="flex flex-col">
                                <h1 className="font-bold text-slate-900 text-sm leading-tight tracking-wide">APTECH</h1>
                                <span className="text-[10px] text-primary-600 font-semibold tracking-wider">SOLUTION</span>
                            </div>
                        )}
                    </div>

                    {/* Desktop Toggle */}
                    <button
                        onClick={() => setSidebarOpen(!isSidebarOpen)}
                        className={`hidden md:block p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-all ${!isSidebarOpen && 'mt-2'}`}
                    >
                        {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>

                    {/* Mobile Close Button */}
                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="md:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-full"
                    >
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                    {navItems.map((item) => {
                        const isActive = location.pathname.startsWith(item.path);
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group whitespace-nowrap overflow-hidden ${isActive
                                    ? 'bg-primary-50 text-primary-600 shadow-sm'
                                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                                    } ${!isSidebarOpen && 'justify-center px-2'}`}
                                title={!isSidebarOpen ? item.label : ''}
                            >
                                <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-primary-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                                <span className={`font-medium transition-opacity ${!isSidebarOpen ? 'opacity-0 w-0 hidden' : 'opacity-100'}`}>
                                    {item.label}
                                </span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Fallback Logout in Sidebar (optional, good to have) */}
                <div className="p-4 border-t border-slate-100">
                    <button
                        onClick={handleLogout}
                        className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-slate-600 hover:bg-red-50 hover:text-red-600 transition-colors whitespace-nowrap overflow-hidden ${!isSidebarOpen && 'justify-center px-2'}`}
                        title={!isSidebarOpen ? "Sign Out" : ''}
                    >
                        <LogOut className="w-5 h-5 flex-shrink-0" />
                        <span className={`font-medium transition-opacity ${!isSidebarOpen ? 'opacity-0 w-0 hidden' : 'opacity-100'}`}>
                            Sign Out
                        </span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden bg-slate-50 relative w-full">
                {/* Mobile Overlay */}
                {isSidebarOpen && (
                    <div
                        className="fixed inset-0 bg-black/20 z-30 md:hidden"
                        onClick={() => setSidebarOpen(false)}
                    ></div>
                )}

                <TopHeader />

                <div className="flex-1 overflow-auto p-4 md:p-8">
                    {/* Mobile Header Spacer */}
                    <div className="md:hidden h-4"></div>
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
