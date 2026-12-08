import React, { useState } from 'react';
import { formatDate, getStatusBadgeColor, getStatusLabel, getPriorityBadgeColor } from '../../lib/utils';
import type { Task, User } from '../../types';
import { Calendar, Clock, Pencil, Trash2, ChevronDown, Check, Circle } from 'lucide-react';
import { useClickOutside } from '../../hooks/useClickOutside';

interface TaskListProps {
    tasks: Task[];
    users: User[] | undefined;
    onEdit: (task: Task) => void;
    onDelete: (taskId: string) => void;
    onCreateTask: () => void;
}

const TaskList: React.FC<TaskListProps> = ({ tasks, users, onEdit, onDelete, onCreateTask }) => {
    const [statusFilter, setStatusFilter] = useState<'all' | 'todo' | 'in_progress' | 'done'>('all');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const filterRef = useClickOutside(() => setIsFilterOpen(false));

    const filteredTasks = tasks?.filter((task: Task) => {
        if (statusFilter === 'all') return true;
        return task.status === statusFilter;
    }) || [];

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'todo': return 'To Do';
            case 'in_progress': return 'In Progress';
            case 'done': return 'Done';
            default: return 'All Statuses';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-slate-800">Tasks</h2>
                <div className="relative" ref={filterRef}>
                    <button
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-slate-300 hover:bg-slate-50 transition-all text-sm font-bold text-slate-700 min-w-[160px] justify-between"
                    >
                        <span className="flex items-center gap-2">
                            <span className="text-slate-400 font-medium">Filter:</span>
                            {getStatusLabel(statusFilter)}
                        </span>
                        <ChevronDown size={16} className={`text-slate-400 transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isFilterOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 p-1.5 z-20 animate-in fade-in zoom-in-95 duration-100">
                            {[
                                { id: 'all', label: 'All Statuses', icon: Circle },
                                { id: 'todo', label: 'To Do', icon: Circle, color: 'text-slate-400' },
                                { id: 'in_progress', label: 'In Progress', icon: Circle, color: 'text-blue-500' },
                                { id: 'done', label: 'Done', icon: Check, color: 'text-emerald-500' }
                            ].map((option) => (
                                <button
                                    key={option.id}
                                    onClick={() => {
                                        setStatusFilter(option.id as any);
                                        setIsFilterOpen(false);
                                    }}
                                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-bold transition-colors ${statusFilter === option.id
                                        ? 'bg-primary-50 text-primary-700'
                                        : 'text-slate-600 hover:bg-slate-50'
                                        }`}
                                >
                                    <span className="flex items-center gap-2">
                                        <option.icon size={14} className={option.id === statusFilter ? 'text-primary-600' : (option.color || 'text-slate-300')} />
                                        {option.label}
                                    </span>
                                    {statusFilter === option.id && <Check size={14} className="text-primary-600" />}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100">
                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">Task Name</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">Status</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">Priority</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">Due Date</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">Created At</th>
                                <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">Assignee</th>
                                <th className="px-6 py-4 text-right text-xs font-bold text-slate-500 uppercase tracking-wider whitespace-nowrap">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredTasks.length === 0 ? (
                                <tr>
                                    <td colSpan={7}>
                                        <div className="h-64 flex flex-col items-center justify-center text-center p-8">
                                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 text-slate-300">
                                                <Clock size={32} />
                                            </div>
                                            <h3 className="text-xl font-bold text-slate-800 mb-2">No tasks found</h3>
                                            <p className="text-slate-500 max-w-sm mx-auto">
                                                {statusFilter === 'all'
                                                    ? "This project doesn't have any tasks yet. Create one to get started!"
                                                    : `No tasks found with status "${statusFilter.replace('_', ' ')}".`}
                                            </p>
                                            {statusFilter === 'all' && (
                                                <button
                                                    onClick={onCreateTask}
                                                    className="mt-6 px-6 py-2.5 bg-primary-50 text-primary-700 font-bold rounded-xl hover:bg-primary-100 transition-colors"
                                                >
                                                    Create New Task
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredTasks.map((task: Task) => {
                                    // Resolve Assignee Name
                                    const assigneeUser = users?.find((u: User) => u.id === task.assigned_to);
                                    const assigneeName = assigneeUser ? assigneeUser.name : (task.assigned_to ? 'Unknown' : null);
                                    const assigneeInitial = assigneeName ? assigneeName.charAt(0).toUpperCase() : '?';

                                    return (
                                        <tr
                                            key={task.id}
                                            onClick={() => onEdit(task)}
                                            className="group hover:bg-slate-50/50 transition-colors cursor-pointer"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-slate-800 group-hover:text-primary-700 transition-colors text-base truncate max-w-[200px]">{task.title}</span>
                                                    <span className="text-xs text-slate-500 font-medium line-clamp-1 max-w-[200px]">
                                                        {task.description || "No description"}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide border items-center gap-1.5 ${getStatusBadgeColor(task.status)}`}>
                                                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                                                    {getStatusLabel(task.status)}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className={`inline-flex px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${getPriorityBadgeColor(task.priority)}`}>
                                                    {task.priority || 'medium'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2 text-sm font-medium text-slate-600 whitespace-nowrap">
                                                    <Calendar size={14} className={task.due_date ? "text-slate-400" : "text-transparent"} />
                                                    <span>{task.due_date ? formatDate(task.due_date) : '-'}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-medium text-slate-500 whitespace-nowrap">
                                                    {formatDate(task.created_at)}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2" title="Assignee">
                                                    {assigneeName ? (
                                                        <>
                                                            <div className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold shadow-sm group-hover:bg-primary-50 group-hover:border-primary-100 group-hover:text-primary-700 transition-colors">
                                                                {assigneeInitial}
                                                            </div>
                                                            <span className="text-sm font-bold text-slate-700 truncate max-w-[100px]">{assigneeName}</span>
                                                        </>
                                                    ) : (
                                                        <span className="text-slate-400 italic text-xs">Unassigned</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); onEdit(task); }}
                                                        className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                                        title="Edit Task"
                                                    >
                                                        <Pencil size={18} />
                                                    </button>
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
                                                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Delete Task"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default TaskList;
