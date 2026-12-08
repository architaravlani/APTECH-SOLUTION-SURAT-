import { useState } from 'react';
import { Search, Bell, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useClickOutside } from '../hooks/useClickOutside';

const TopHeader = () => {
    const navigate = useNavigate();
    const userString = localStorage.getItem('user');
    const user = userString ? JSON.parse(userString) : { name: 'User' };
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const dropdownRef = useClickOutside(() => setIsDropdownOpen(false));

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <header className="h-16 bg-white border-b border-gray-300 flex items-center justify-between px-6 sticky top-0 z-30">
            {/* Search Bar */}
            <div className="flex items-center w-full max-w-md border  border-gray-400 rounded-lg">
                <div className="relative w-full ">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                        <Search className="h-4 w-4 text-gray-400" />
                    </span>
                    <input
                        type="text"
                        placeholder="Search projects, tasks..."
                        className="w-full py-2 pl-10 pr-4 text-sm text-gray-700 bg-gray-50 border-none rounded-lg focus:outline-none focus:ring-1 focus:ring-primary-100 transition-shadow"
                    />
                </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-4">
                {/* Notifications */}
                <button className="relative p-2 text-gray-500 hover:bg-gray-50 rounded-full transition-colors">
                    <Bell className="h-5 w-5" />
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full border border-white"></span>
                </button>

                {/* Profile */}
                <div
                    ref={dropdownRef}
                    className="flex items-center gap-3 pl-4 border-l border-gray-100 relative group cursor-pointer"
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                >
                    <div className="text-right hidden md:block">
                        <p className="text-sm font-semibold text-gray-800 leading-none">{user.name}</p>
                        <p className="text-xs text-gray-500 mt-1">Admin</p>
                    </div>
                    <div className="h-9 w-9 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center font-bold">
                        {user.name.charAt(0).toUpperCase()}
                    </div>
                    <ChevronDown className="h-4 w-4 text-gray-400" />

                    {/* Dropdown Menu */}
                    <div className={`absolute right-0 top-full mt-2 w-48 bg-white border border-gray-100 rounded-xl shadow-lg transition-all duration-200 transform origin-top-right ${isDropdownOpen ? 'opacity-100 visible scale-100' : 'opacity-0 invisible scale-95'}`}>
                        <div className="py-1">
                            <button onClick={() => navigate('/profile')} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Profile</button>
                            <button onClick={() => navigate('/settings')} className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Settings</button>
                            <hr className="my-1 border-gray-100" />
                            <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50">Sign out</button>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default TopHeader;
