import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merges Tailwind classes safely.
 */
export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

/**
 * Formats a date string into a localized date string.
 * @param dateString - ISO date string.
 * @returns Formatted date string (e.g., "1/25/2026").
 */
export const formatDate = (dateString?: string | null): string => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString();
};

/**
 * Returns Tailwind classes for a status badge.
 * @param status - 'todo', 'in_progress', 'done', 'completed', 'failed', etc.
 */
export const getStatusBadgeColor = (status: string) => {
    switch (status) {
        case 'done':
        case 'completed':
            return 'bg-emerald-50 text-emerald-700 border-emerald-100';
        case 'in_progress':
        case 'processing':
            return 'bg-blue-50 text-blue-700 border-blue-100';
        case 'failed':
        case 'high': // Reusing red for high priority/failed
            return 'bg-red-50 text-red-700 border-red-100';
        case 'medium':
            return 'bg-orange-50 text-orange-700 border-orange-100';
        case 'todo':
        case 'pending':
        default:
            return 'bg-slate-50 text-slate-600 border-slate-100';
    }
};

/**
 * Returns a human-readable label for a status.
 */
export const getStatusLabel = (status: string) => {
    return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};

/**
 * Returns Tailwind classes for a priority badge.
 */
export const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
        case 'high':
            return 'bg-red-50 text-red-600 border-red-100';
        case 'medium':
            return 'bg-orange-50 text-orange-600 border-orange-100';
        case 'low':
        default:
            return 'bg-blue-50 text-blue-600 border-blue-100';
    }
};
