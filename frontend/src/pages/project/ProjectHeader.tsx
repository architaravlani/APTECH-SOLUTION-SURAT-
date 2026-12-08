import React from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDate } from '../../lib/utils';
import { ArrowLeft, Calendar, Download, Plus } from 'lucide-react';
import GlobalLoader from '../../components/GlobalLoader';
import type { Project } from '../../types';

interface ProjectHeaderProps {
    project: Project;
    exporting: boolean;
    onExport: () => void;
    onAddTask: () => void;
    exportUrl: string | null;
}

const ProjectHeader: React.FC<ProjectHeaderProps> = ({ project, exporting, onExport, onAddTask, exportUrl }) => {
    const navigate = useNavigate();

    const handleDownload = () => {
        if (exportUrl) {
            // Prepend backend URL if the path is relative
            const fullUrl = exportUrl.startsWith('http')
                ? exportUrl
                : `http://localhost:3000${exportUrl}`;
            window.open(fullUrl, '_blank');
        }
    };

    return (
        <div className="relative bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 overflow-hidden group">
            <div className="relative z-10 flex flex-col xl:flex-row xl:items-start justify-between gap-6">
                <div className="flex flex-col md:flex-row items-start gap-6">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="group/btn p-4 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 hover:border-slate-300 text-slate-400 hover:text-slate-700 transition-all shadow-sm hover:shadow-md hidden md:block"
                    >
                        <ArrowLeft size={24} className="group-hover/btn:-translate-x-1 transition-transform" />
                    </button>
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3 md:mb-2 flex-wrap">
                            <button
                                onClick={() => navigate('/dashboard')}
                                className="md:hidden p-2 -ml-2 text-slate-400"
                            >
                                <ArrowLeft size={24} />
                            </button>
                            <h1 className="text-2xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight">{project.name}</h1>
                            <span className="px-3 py-1 bg-primary-50 text-primary-700 text-xs font-bold uppercase tracking-wider rounded-full border border-primary-100 whitespace-nowrap">
                                Project
                            </span>
                        </div>
                        <p className="text-slate-500 max-w-2xl text-base md:text-lg leading-relaxed font-medium">
                            {project.description || 'No description provided for this project.'}
                        </p>

                        <div className="flex flex-wrap items-center gap-4 md:gap-6 mt-6">
                            <div className="flex items-center gap-2 text-sm font-semibold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                                <Calendar size={16} className="text-slate-400" />
                                <span>Created {formatDate(project.created_at)}</span>
                            </div>
                            <div className="flex -space-x-2">
                                {[
                                    "https://img.freepik.com/free-photo/portrait-beautiful-young-businesswoman-office_329181-11738.jpg?semt=ais_hybrid&w=740&q=80",
                                    "https://img.freepik.com/free-photo/attractive-successful-business-professional-holding-microphone-against-colored-background_662251-271.jpg?semt=ais_hybrid&w=740&q=80",
                                    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRUtv1Lmf8HUhgLenEjmkbZHvyaa4E1feo8Zw&s"
                                ].map((src, i) => (
                                    <div key={i} className="w-8 h-8 rounded-full border-2 border-white shadow-sm overflow-hidden bg-white">
                                        <img
                                            src={src}
                                            alt={`User ${i + 1}`}
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                ))}
                                <div className="w-8 h-8 rounded-full bg-primary-100 border-2 border-white flex items-center justify-center text-xs font-bold text-primary-600 shadow-sm">+2</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-3 self-start w-full md:w-auto mt-2 md:mt-0">
                    {exportUrl ? (
                        <button
                            onClick={handleDownload}
                            className="flex-1 md:flex-none justify-center flex items-center gap-2 px-5 py-3 bg-emerald-500 text-white font-bold rounded-2xl hover:bg-emerald-600 transition-all shadow-lg hover:shadow-emerald-200 active:scale-95 whitespace-nowrap"
                        >
                            <Download size={20} />
                            <span>Download Ready</span>
                        </button>
                    ) : exporting ? (
                        <div className="px-4 py-3 bg-blue-50 text-blue-700 rounded-2xl text-sm font-bold flex items-center gap-2 border border-blue-100 animate-pulse">
                            <GlobalLoader size={30} />
                            Generating Export...
                        </div>
                    ) : (
                        <button
                            onClick={onExport}
                            className="flex-1 md:flex-none justify-center flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-2xl hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm active:scale-95 whitespace-nowrap"
                        >
                            <Download size={20} />
                            <span className="">Export Project</span>
                        </button>
                    )}

                    <button
                        onClick={onAddTask}
                        className="flex-1 md:flex-none justify-center flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-2xl hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 hover:shadow-2xl hover:-translate-y-0.5 active:translate-y-0 font-bold whitespace-nowrap"
                    >
                        <Plus size={20} />
                        <span>Add Task</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProjectHeader;
