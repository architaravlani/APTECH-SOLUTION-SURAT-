import React, { useState, useEffect } from 'react';
import type { Task, User } from '../../types';
import { Plus, X, Trash2 } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { taskService } from '../../services/task.service';
import SuccessAnimation from '../../components/SuccessAnimation';

interface TaskModalsProps {
    projectId: string;
    users: User[] | undefined;
    currentUser: User | null;
    showCreateModal: boolean;
    setShowCreateModal: (show: boolean) => void;
    editingTask: Task | null;
    setEditingTask: (task: Task | null) => void;
    taskToDelete: string | null;
    setTaskToDelete: (id: string | null) => void;
}

const TaskModals: React.FC<TaskModalsProps> = ({
    projectId,
    users,
    currentUser,
    showCreateModal,
    setShowCreateModal,
    editingTask,
    setEditingTask,
    taskToDelete,
    setTaskToDelete
}) => {
    const queryClient = useQueryClient();
    const [showSuccess, setShowSuccess] = useState(false); // Success State

    // Create State
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newTaskDescription, setNewTaskDescription] = useState('');
    const [newTaskStatus, setNewTaskStatus] = useState<'todo' | 'in_progress' | 'done'>('todo');
    const [newTaskPriority, setNewTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');
    const [newTaskAssignee, setNewTaskAssignee] = useState('');
    const [newTaskDueDate, setNewTaskDueDate] = useState('');

    // Edit State
    const [editTaskTitle, setEditTaskTitle] = useState('');
    const [editTaskDescription, setEditTaskDescription] = useState('');
    const [editTaskStatus, setEditTaskStatus] = useState<'todo' | 'in_progress' | 'done'>('todo');
    const [editTaskPriority, setEditTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');
    const [editTaskAssignee, setEditTaskAssignee] = useState('');
    const [editTaskDueDate, setEditTaskDueDate] = useState('');

    useEffect(() => {
        if (editingTask) {
            setEditTaskTitle(editingTask.title);
            setEditTaskDescription(editingTask.description || '');
            setEditTaskStatus(editingTask.status);
            setEditTaskPriority(editingTask.priority);
            setEditTaskAssignee(editingTask.assigned_to || '');
            setEditTaskDueDate(editingTask.due_date ? editingTask.due_date.split('T')[0] : '');
        }
    }, [editingTask]);

    const createTaskMutation = useMutation({
        mutationFn: (data: Partial<Task>) => taskService.create({ ...data, project_id: projectId }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['project', projectId] });
            setShowCreateModal(false);
            setNewTaskTitle('');
            setNewTaskDescription('');
            setNewTaskPriority('medium');
            setNewTaskAssignee('');
            setNewTaskDueDate('');
            setShowSuccess(true); // Trigger Success Animation
        }
    });

    const updateTaskMutation = useMutation({
        mutationFn: (data: Partial<Task>) => taskService.update(editingTask!.id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['project', projectId] });
            setEditingTask(null);
        }
    });

    const deleteTaskMutation = useMutation({
        mutationFn: taskService.delete,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['project', projectId] });
            setTaskToDelete(null);
        }
    });

    return (
        <>
            {/* Add Task Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-gray-900/50 flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl p-8 w-full max-w-2xl shadow-xl scale-100 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-gray-900">Add New Task</h3>
                            <button
                                onClick={() => setShowCreateModal(false)}
                                className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100"
                            >
                                <Plus size={24} className="rotate-45" />
                            </button>
                        </div>

                        <form onSubmit={(e) => {
                            e.preventDefault();
                            createTaskMutation.mutate({
                                title: newTaskTitle,
                                description: newTaskDescription,
                                status: newTaskStatus,
                                priority: newTaskPriority,
                                assigned_to: newTaskAssignee,
                                due_date: newTaskDueDate ? new Date(newTaskDueDate).toISOString() : undefined
                            });
                        }}>
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Task Title <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        autoFocus
                                        className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all text-gray-900"
                                        placeholder="What needs to be done?"
                                        value={newTaskTitle}
                                        onChange={(e) => setNewTaskTitle(e.target.value)}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Description <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all text-gray-900 h-24 resize-none"
                                        placeholder="Add details..."
                                        value={newTaskDescription}
                                        onChange={(e) => setNewTaskDescription(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Priority</label>
                                        <select
                                            className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all text-gray-900 bg-white"
                                            value={newTaskPriority}
                                            onChange={(e) => setNewTaskPriority(e.target.value as any)}
                                        >
                                            <option value="low">Low</option>
                                            <option value="medium">Medium</option>
                                            <option value="high">High</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">
                                            Due Date <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all text-gray-900"
                                            value={newTaskDueDate}
                                            min={new Date().toISOString().split('T')[0]}
                                            onChange={(e) => setNewTaskDueDate(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">
                                            Assignee <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all text-gray-900 bg-white"
                                            value={newTaskAssignee}
                                            onChange={(e) => setNewTaskAssignee(e.target.value)}
                                            required
                                        >
                                            <option value="" disabled>Select Name</option>
                                            {users?.filter((u: User) => u.email !== currentUser?.email).map((user: User) => (
                                                <option key={user.id} value={user.id}>
                                                    {user.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Initial Status</label>
                                        <div className="grid grid-cols-3 gap-3">
                                            {[
                                                { id: 'todo', label: 'To Do' },
                                                { id: 'in_progress', label: 'In Progress' },
                                                { id: 'done', label: 'Done' }
                                            ].map((status) => (
                                                <button
                                                    key={status.id}
                                                    type="button"
                                                    onClick={() => setNewTaskStatus(status.id as any)}
                                                    className={`py-2 rounded-lg text-sm font-medium border transition-all ${newTaskStatus === status.id
                                                        ? 'bg-primary-50 border-primary-500 text-primary-700'
                                                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                                                        }`}
                                                >
                                                    {status.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 mt-8">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="px-5 py-2.5 text-gray-600 hover:bg-gray-100 rounded-xl font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={createTaskMutation.isPending}
                                    className="px-5 py-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:opacity-70 font-bold shadow-md shadow-primary-200 transition-all"
                                >
                                    {createTaskMutation.isPending ? 'Adding...' : 'Create Task'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Task Modal */}
            {editingTask && (
                <div className="fixed inset-0 bg-gray-900/50 flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl p-8 w-full max-w-2xl shadow-xl scale-100 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-gray-900">Edit Task</h3>
                            <button
                                onClick={() => setEditingTask(null)}
                                className="text-gray-400 hover:text-gray-600 transition-colors p-1 rounded-full hover:bg-gray-100"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={(e) => {
                            e.preventDefault();
                            updateTaskMutation.mutate({
                                title: editTaskTitle,
                                description: editTaskDescription,
                                status: editTaskStatus,
                                priority: editTaskPriority,
                                assigned_to: editTaskAssignee,
                                due_date: editTaskDueDate ? new Date(editTaskDueDate).toISOString() : undefined
                            });
                        }}>
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Task Title <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all text-gray-900"
                                        value={editTaskTitle}
                                        onChange={(e) => setEditTaskTitle(e.target.value)}
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                                    <textarea
                                        className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all text-gray-900 h-24 resize-none"
                                        value={editTaskDescription}
                                        onChange={(e) => setEditTaskDescription(e.target.value)}
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Priority</label>
                                        <select
                                            className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all text-gray-900 bg-white"
                                            value={editTaskPriority}
                                            onChange={(e) => setEditTaskPriority(e.target.value as any)}
                                        >
                                            <option value="low">Low</option>
                                            <option value="medium">Medium</option>
                                            <option value="high">High</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">
                                            Due Date <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="date"
                                            className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all text-gray-900"
                                            value={editTaskDueDate}
                                            min={new Date().toISOString().split('T')[0]}
                                            onChange={(e) => setEditTaskDueDate(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">
                                            Assignee <span className="text-red-500">*</span>
                                        </label>
                                        <select
                                            className="w-full border border-gray-300 p-3 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all text-gray-900 bg-white"
                                            value={editTaskAssignee}
                                            onChange={(e) => setEditTaskAssignee(e.target.value)}
                                            required
                                        >
                                            <option value="" disabled>Select Name</option>
                                            {users?.filter((u: User) => u.email !== currentUser?.email).map((user: User) => (
                                                <option key={user.id} value={user.id}>
                                                    {user.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Status</label>
                                        <div className="grid grid-cols-3 gap-3">
                                            {[
                                                { id: 'todo', label: 'To Do' },
                                                { id: 'in_progress', label: 'In Progress' },
                                                { id: 'done', label: 'Done' }
                                            ].map((status) => (
                                                <button
                                                    key={status.id}
                                                    type="button"
                                                    onClick={() => setEditTaskStatus(status.id as any)}
                                                    className={`py-2 rounded-lg text-sm font-medium border transition-all ${editTaskStatus === status.id
                                                        ? 'bg-primary-50 border-primary-500 text-primary-700'
                                                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                                                        }`}
                                                >
                                                    {status.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 mt-8">
                                <button
                                    type="button"
                                    onClick={() => setEditingTask(null)}
                                    className="px-5 py-2.5 text-gray-600 hover:bg-gray-100 rounded-xl font-medium transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={updateTaskMutation.isPending}
                                    className="px-5 py-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 disabled:opacity-70 font-bold shadow-md shadow-primary-200 transition-all"
                                >
                                    {updateTaskMutation.isPending ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {taskToDelete && (
                <div className="fixed inset-0 bg-gray-900/50 flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-xl scale-100 animate-in zoom-in-95 duration-200 text-center">
                        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Trash2 size={32} className="text-red-500" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Task?</h3>
                        <p className="text-slate-500 mb-8">
                            Are you sure you want to delete this task? This action cannot be undone.
                        </p>
                        <div className="flex gap-4 justify-center">
                            <button
                                onClick={() => setTaskToDelete(null)}
                                className="px-6 py-3 text-gray-600 hover:bg-gray-100 rounded-xl font-bold transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => deleteTaskMutation.mutate(taskToDelete!)}
                                className="px-6 py-3 bg-red-600 text-white rounded-xl font-bold shadow-lg hover:bg-red-700 transition-all"
                            >
                                {deleteTaskMutation.isPending ? 'Deleting...' : 'Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* Success Animation */}
            <SuccessAnimation
                isOpen={showSuccess}
                onClose={() => setShowSuccess(false)}
                message="Task created successfully!"
            />
        </>
    );
};

export default TaskModals;
