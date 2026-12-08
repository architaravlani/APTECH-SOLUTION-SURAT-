
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDate, getStatusBadgeColor, getStatusLabel } from '../lib/utils';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectService } from '../services/project.service';
import type { Project, Export } from '../types';
import { Plus, Folder, BarChart3, CheckCircle2, MoreVertical, Calendar, ArrowUpRight } from 'lucide-react';

import SuccessAnimation from '../components/SuccessAnimation';
import GlobalLoader from '../components/GlobalLoader';

const Dashboard = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [user, setUser] = useState<{ name: string } | null>(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false); // Success State
    const [newProjectName, setNewProjectName] = useState('');
    const [newProjectDescription, setNewProjectDescription] = useState('');

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (!userData) {
            navigate('/login');
            return;
        }
        setUser(JSON.parse(userData));
    }, [navigate]);

    const { data: projects, isLoading } = useQuery({
        queryKey: ['projects'],
        queryFn: projectService.getAll,
    });

    const createMutation = useMutation({
        mutationFn: projectService.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['projects'] });
            setShowCreateModal(false);
            setNewProjectName('');
            setNewProjectDescription('');
            setShowSuccess(true); // Trigger Success Animation
        }
    });

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        createMutation.mutate({ name: newProjectName, description: newProjectDescription });
    };

    const { data: exports } = useQuery({
        queryKey: ['exports'],
        queryFn: projectService.getExports,
    });

    if (!user) return null;

    // Calculate Stats
    const totalProjects = projects?.length || 0;
    const totalTasks = projects?.reduce((acc: number, curr: Project) => acc + (curr._count?.tasks || 0), 0) || 0;

    const ExportHistoryCard = () => {
        const recentExports = exports?.slice(0, 3) || []; // Show last 3

        return (
            <div className="relative group bg-white border p-1 rounded-3xl shadow-[0_2px_20px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-300 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-white to-slate-50 rounded-3xl"></div>
                <div className="relative p-6 h-full flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-4">
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">Recent Exports</p>
                        <div className="w-10 h-10 bg-emerald-50 text-emerald-600 border rounded-2xl flex items-center justify-center shadow-inner">
                            <BarChart3 size={20} />
                        </div>
                    </div>

                    <div className="space-y-3">
                        {recentExports.length === 0 ? (
                            <p className="text-sm text-slate-400 font-medium">No exports yet.</p>
                        ) : (
                            recentExports.map((exp: Export) => (
                                <div key={exp.id} className="flex items-center justify-between text-sm">
                                    <span className="font-bold text-slate-700 truncate max-w-[100px]">
                                        {formatDate(exp.created_at)}
                                    </span>
                                    <span className={`px-2 py-0.5 rounded-md text-xs font-bold uppercase ${getStatusBadgeColor(exp.status)}`}>
                                        {exp.status}
                                    </span>
                                    {exp.status === 'completed' && exp.file_path && (
                                        <a
                                            href={exp.file_path.startsWith('http') ? exp.file_path : `http://localhost:3000${exp.file_path}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-primary-600 hover:text-primary-800"
                                        >
                                            <ArrowUpRight size={14} />
                                        </a>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-700 ease-out">
            {/* Page Header with Modern Gradient Text */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-primary-900 to-slate-800 tracking-tight pb-2">
                        Dashboard Overview
                    </h1>
                    <p className="text-slate-500 font-medium text-base max-w-lg leading-relaxed">
                        Welcome back, <span className="text-primary-600 font-bold">{user.name}</span>! Here's what's happening with your projects today.
                    </p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="group relative flex items-center justify-center gap-3 bg-slate-900 text-white px-7 py-3.5 rounded-2xl hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 hover:shadow-2xl hover:-translate-y-0.5 active:translate-y-0 overflow-hidden"
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                    <Plus size={20} className="relative z-10" />
                    <span className="font-bold text-sm tracking-wide relative z-10">New Project</span>
                </button>
            </div>

            {/* Premium Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 ">
                {[
                    { label: 'Total Projects', value: totalProjects, icon: Folder, color: 'text-blue-600', bg: 'bg-blue-50', gradient: 'from-blue-500 to-cyan-500' },
                    { label: 'Active Tasks', value: totalTasks, icon: CheckCircle2, color: 'text-indigo-600', bg: 'bg-indigo-50', gradient: 'from-indigo-500 to-purple-500' },
                    // { label: 'Productivity', value: '85%', icon: BarChart3, color: 'text-emerald-600', bg: 'bg-emerald-50', gradient: 'from-emerald-500 to-teal-500' }
                ].map((stat, index) => (
                    <div key={index} className="relative group bg-white border p-1 rounded-3xl shadow-[0_2px_20px_rgb(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-300">
                        <div className="absolute inset-0 bg-gradient-to-br from-white to-slate-50 rounded-3xl"></div>
                        <div className="relative p-6 h-full flex items-center justify-between">
                            <div>
                                <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">{stat.label}</p>
                                <h3 className="text-4xl font-black text-slate-900 tracking-tight">{stat.value}</h3>
                            </div>
                            <div className={`w-14 h-14 ${stat.bg} ${stat.color} border rounded-3xl flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-300`}>
                                <stat.icon size={28} />
                            </div>
                        </div>
                    </div>
                ))}

                {/* Export History Card */}
                <ExportHistoryCard />
            </div>

            {/* Projects Grid Headline */}
            <div className="flex items-center justify-between pt-4">
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 ml-3">
                    Recent Projects
                </h2>
                <button className="text-sm font-bold text-slate-400 hover:text-primary-600 transition-colors flex items-center gap-1 group">
                    View All <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </button>
            </div>

            {/* Detailed Projects Grid */}
            <div className="min-h-[300px]">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center h-64 gap-4">
                        <GlobalLoader size={200} />
                        <p className="text-slate-400 font-medium animate-pulse">Loading your workspace...</p>
                    </div>
                ) : projects?.length === 0 ? (
                    <div className="relative group overflow-hidden rounded-3xl border border-dashed border-slate-300 bg-slate-50/50 p-12 text-center hover:bg-slate-50 transition-colors mb-8">
                        <div className="absolute inset-0 bg-grid-slate-200/50 [mask-image:linear-gradient(0deg,white,rgba(255,255,255,0.6))]"></div>
                        <div className="relative z-10 flex flex-col items-center">
                            <div className="bg-white p-4 rounded-full shadow-xl mb-6 group-hover:scale-110 transition-transform duration-300 ring-4 ring-white">
                                <Folder className="w-12 h-12 text-primary-300" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-2">No projects found</h3>
                            <p className="text-slate-500 max-w-xs mx-auto mb-8 font-medium">Get started by creating your first project to organize your tasks effectively.</p>
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className="bg-white text-primary-600 px-6 py-3 rounded-xl font-bold shadow-lg shadow-slate-200 border border-slate-100 hover:bg-primary-50 transition-all hover:-translate-y-0.5"
                            >
                                Create First Project
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {projects?.map((project: Project, idx) => (
                            <div
                                key={project.id}
                                onClick={() => navigate(`/projects/${project.id}`)}
                                className="group relative bg-white rounded-[2rem] p-1 shadow-[0_2px_10px_rgb(0,0,0,0.03)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-1 cursor-pointer"
                                style={{ animationDelay: `${idx * 100}ms` }}
                            >
                                <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-slate-50 rounded-[2rem]"></div>

                                <div className="relative h-full flex flex-col p-6 z-10">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="w-12 h-12 bg-gradient-to-br from-primary-50 to-indigo-50 text-primary-600 rounded-2xl flex items-center justify-center font-black text-xl shadow-sm group-hover:scale-105 transition-transform duration-300 border border-primary-100/50">
                                            {project.name.charAt(0).toUpperCase()}
                                        </div>
                                        <button className="p-2 text-slate-300 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors opacity-0 group-hover:opacity-100">
                                            <MoreVertical size={18} />
                                        </button>
                                    </div>

                                    <div className="mb-6 flex-1">
                                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-primary-600 transition-colors line-clamp-1 mb-2">{project.name}</h3>
                                        <p className="text-sm text-slate-500 font-medium leading-relaxed line-clamp-2">
                                            {project.description || 'No description provided. Click to add details and manage tasks.'}
                                        </p>
                                    </div>

                                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 bg-slate-50 px-3 py-1.5 rounded-lg group-hover:bg-primary-50 group-hover:text-primary-600 transition-colors">
                                            <Calendar size={14} />
                                            <span>{formatDate(project.created_at)}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                                            <CheckCircle2 size={14} className="text-emerald-500" />
                                            {project._count?.tasks || 0} Tasks
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Create Project Modal (Simple & Clean) */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-gray-900/50 flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-xl scale-100 animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-gray-900">New Project</h3>
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-50"
                            >
                                <Plus size={24} className="rotate-45 border border-gray-400 rounded-full w-8 h-8" />
                            </button>
                        </div>

                        <form onSubmit={handleCreate}>
                            <div className="space-y-4 mb-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Project Name</label>
                                    <input
                                        autoFocus
                                        className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all text-gray-900"
                                        placeholder="Enter project name..."
                                        value={newProjectName}
                                        onChange={(e) => setNewProjectName(e.target.value)}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Description <span className="text-gray-400 font-normal">(Optional)</span></label>
                                    <textarea
                                        className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all text-gray-900 resize-none h-24"
                                        placeholder="What is this project about?"
                                        value={newProjectDescription}
                                        onChange={(e) => setNewProjectDescription(e.target.value)}
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="px-5 py-2.5 text-gray-600 hover:bg-gray-100 rounded-xl font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={createMutation.isPending}
                                    className="px-5 py-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:opacity-70 font-bold shadow-md shadow-primary-200 transition-all"
                                >
                                    {createMutation.isPending ? 'Creating...' : 'Create Project'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Success Animation */}
            <SuccessAnimation
                isOpen={showSuccess}
                onClose={() => setShowSuccess(false)}
                message="Project created successfully!"
            />
        </div>
    );
};

export default Dashboard;

