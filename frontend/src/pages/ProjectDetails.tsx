import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { projectService } from '../services/project.service';
import { userService } from '../services/user.service';
import { AlertCircle } from 'lucide-react';
import type { Task } from '../types';

import { useToast } from '../components/ToastContext';
import GlobalLoader from '../components/GlobalLoader';
import ProjectHeader from './project/ProjectHeader';
import TaskList from './project/TaskList';
import TaskModals from './project/TaskModals';

const ProjectDetails = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [exporting, setExporting] = useState(false);
    const [exportUrl, setExportUrl] = useState<string | null>(null);
    const [currentUser, setCurrentUser] = useState<any>(null);

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            setCurrentUser(JSON.parse(userData));
        }
    }, []);

    // Modal State
    const [showTaskModal, setShowTaskModal] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [taskToDelete, setTaskToDelete] = useState<string | null>(null);

    const { data: users } = useQuery({
        queryKey: ['users'],
        queryFn: userService.getAll,
    });

    const { data: project, isLoading } = useQuery({
        queryKey: ['project', id],
        queryFn: () => projectService.getById(id!),
        enabled: !!id,
    });

    const handleExport = async () => {
        try {
            setExporting(true);
            setExportUrl(null); // Reset previous export
            showToast('Export started... This may take a moment.', 'info');

            const { id: exportId } = await projectService.exportProject(id!);

            // Poll for status
            const interval = setInterval(async () => {
                try {
                    const statusData = await projectService.getExportStatus(exportId);

                    if (statusData.status === 'completed' && statusData.file_path) {
                        clearInterval(interval);
                        setExporting(false);
                        setExportUrl(statusData.file_path);
                        showToast('Export ready! Click "Download Ready" button.', 'success');
                    } else if (statusData.status === 'failed') {
                        clearInterval(interval);
                        setExporting(false);
                        showToast('Export failed. Please try again.', 'error');
                    }
                } catch (e) {
                    // Ignore transient errors
                }
            }, 2000);

            // Cleanup timeout after 60s
            setTimeout(() => {
                clearInterval(interval);
                if (exporting) {
                    setExporting(false);
                    showToast('Export timed out. Please try again later.', 'error');
                }
            }, 60000);

        } catch (error) {
            console.error(error);
            setExporting(false);
            showToast('Failed to start export.', 'error');
        }
    };

    if (isLoading) return (
        <div className="flex flex-col items-center justify-center h-[80vh]">
            <GlobalLoader size={200} />
            <p className="text-slate-500 font-medium animate-pulse">Loading project details...</p>
        </div>
    );

    if (!project) return (
        <div className="flex flex-col items-center justify-center h-[60vh] text-center p-8">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                <AlertCircle size={40} className="text-slate-400" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Project not found</h2>
            <p className="text-slate-500 mb-8">The project you are looking for doesn't exist or has been removed.</p>
            <button
                onClick={() => navigate('/dashboard')}
                className="px-6 py-3 bg-primary-600 text-white rounded-xl font-bold shadow-lg hover:bg-primary-700 transition-all"
            >
                Back to Dashboard
            </button>
        </div>
    );

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out pb-10">
            {/* Project Header */}
            <ProjectHeader
                project={project}
                exporting={exporting}
                onExport={handleExport}
                onAddTask={() => setShowTaskModal(true)}
                exportUrl={exportUrl}
            />

            {/* Task List (With Filters) */}
            <TaskList
                tasks={project.tasks || []}
                users={users}
                onEdit={setEditingTask}
                onDelete={setTaskToDelete}
                onCreateTask={() => setShowTaskModal(true)}
            />

            {/* Modals Container */}
            <TaskModals
                projectId={id!}
                users={users}
                currentUser={currentUser}
                showCreateModal={showTaskModal}
                setShowCreateModal={setShowTaskModal}
                editingTask={editingTask}
                setEditingTask={setEditingTask}
                taskToDelete={taskToDelete}
                setTaskToDelete={setTaskToDelete}
            />
        </div>
    );
};

export default ProjectDetails;
