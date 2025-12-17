import React, { useState, useEffect } from 'react';
import { Task, TaskDetails } from '../types';
import { XIcon, CheckCircleIcon, CircleIcon, MinusCircleIcon, InfoIcon } from './Icons';

interface TaskDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    task: Task | null;
    details: TaskDetails | null;
    isLoading: boolean;
}

interface TaskStatus {
    status: 'in-progress' | 'completed';
    date?: string; // Completion date
}

const STORAGE_KEY = 'phdPlannerCompletedTasks';

const LoadingSkeleton: React.FC = () => (
    <div className="animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
        <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
        <div className="h-4 bg-gray-200 rounded w-5/6 mb-6"></div>
        <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
        <div className="space-y-4 mt-8">
            <div className="h-5 bg-gray-300 rounded w-1/3 mb-4"></div>
            <div className="p-4 border border-gray-200 rounded-lg">
                <div className="h-4 bg-gray-200 rounded w-full mb-3"></div>
                <div className="h-4 bg-gray-200 rounded w-4/5 mb-3"></div>
                <div className="h-4 bg-gray-200 rounded w-full"></div>
            </div>
             <div className="p-4 border border-gray-200 rounded-lg">
                <div className="h-4 bg-gray-200 rounded w-full mb-3"></div>
                <div className="h-4 bg-gray-200 rounded w-4/5"></div>
            </div>
        </div>
    </div>
);

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({ isOpen, onClose, task, details, isLoading }) => {
    // Key: "groupIndex-actionIndex", Value: TaskStatus object
    const [taskStatuses, setTaskStatuses] = useState<Map<string, TaskStatus>>(new Map());

    // Effect to load completion status from localStorage when the task changes.
    useEffect(() => {
        if (task) {
            try {
                const storedData = localStorage.getItem(STORAGE_KEY);
                const allTasksData = storedData ? JSON.parse(storedData) : {};
                const currentTaskData = allTasksData[task.id] || {};

                const newStatuses = new Map<string, TaskStatus>();
                // Handle new and old data structures for backward compatibility
                for (const key in currentTaskData) {
                    const value = currentTaskData[key];
                    if (typeof value === 'string') {
                        // Old format: value is a date string. Treat as 'completed'.
                        newStatuses.set(key, { status: 'completed', date: value });
                    } else if (typeof value === 'object' && value.status) {
                        // New format
                        newStatuses.set(key, value);
                    }
                }
                setTaskStatuses(newStatuses);
            } catch (error) {
                console.error("Failed to load task completion status from localStorage:", error);
                setTaskStatuses(new Map()); // Reset on error
            }
        } else {
             setTaskStatuses(new Map()); // Clear state if no task is selected
        }
    }, [task]);
    
    if (!isOpen || !task) return null;

    const handleTaskStatusChange = (subTaskId: string) => {
        if (!task) return;

        const newStatuses = new Map(taskStatuses);
        const currentStatus = newStatuses.get(subTaskId);
        
        if (!currentStatus) {
            // Unstarted -> In-Progress
            newStatuses.set(subTaskId, { status: 'in-progress' });
        } else if (currentStatus.status === 'in-progress') {
            // In-Progress -> Completed
            newStatuses.set(subTaskId, { status: 'completed', date: new Date().toISOString().split('T')[0] });
        } else if (currentStatus.status === 'completed') {
            // Completed -> Unstarted
            newStatuses.delete(subTaskId);
        }

        setTaskStatuses(newStatuses);

        // Save the updated state to localStorage
        try {
            const storedData = localStorage.getItem(STORAGE_KEY);
            const allTasksData = storedData ? JSON.parse(storedData) : {};
            
            const currentTaskDataForStorage = Object.fromEntries(newStatuses);
            
            // If the task has no items, remove it from storage to keep it clean.
            if (Object.keys(currentTaskDataForStorage).length === 0) {
                 delete allTasksData[task.id];
            } else {
                allTasksData[task.id] = currentTaskDataForStorage;
            }

            localStorage.setItem(STORAGE_KEY, JSON.stringify(allTasksData));
        } catch (error) {
            console.error("Failed to save task completion status to localStorage:", error);
        }
    };

    const renderNoteContent = (content: string) => {
        const parts = content.split('**');
        return parts.map((part, i) => 
            i % 2 === 1 ? <strong key={i}>{part}</strong> : <React.Fragment key={i}>{part}</React.Fragment>
        );
    };

    return (
        <div 
            className="fixed inset-0 bg-gray-800 bg-opacity-75 flex items-center justify-center z-50 p-4"
            onClick={onClose}
            aria-modal="true"
            role="dialog"
        >
            <div 
                className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
                    <div className="flex justify-between items-start">
                        <div>
                           <h2 className="text-2xl font-bold text-gray-800">{task.name}</h2>
                           <span className="text-sm font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 border border-gray-300 mt-1 inline-block">{task.phase}</span>
                        </div>
                        <button 
                            onClick={onClose} 
                            className="text-gray-400 hover:text-gray-600 transition-colors"
                            aria-label="Close"
                        >
                            <XIcon className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                <div className="p-6 flex-grow">
                    {isLoading ? (
                       <LoadingSkeleton />
                    ) : details ? (
                        <div className="space-y-8">
                            <div>
                                <h3 className="text-lg font-semibold text-red-800 mb-2">What is this?</h3>
                                <p className="text-gray-600 leading-relaxed">{details.what}</p>
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-red-800 mb-2">Why is it important?</h3>
                                <p className="text-gray-600 leading-relaxed">{details.why}</p>
                            </div>
                            
                            {details.notes && details.notes.length > 0 && (
                                <div className="space-y-4">
                                    {details.notes.map((note, index) => (
                                        <div key={index} className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-r-md">
                                            <div className="flex">
                                                <div className="flex-shrink-0">
                                                    <InfoIcon className="h-5 w-5 text-blue-500 mt-0.5" aria-hidden="true" />
                                                </div>
                                                <div className="ml-3">
                                                    <p className="text-sm font-bold text-blue-800">{note.title}</p>
                                                    <p className="mt-1 text-sm text-blue-700">{renderNoteContent(note.content)}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {details.sub_task_groups && details.sub_task_groups.length > 0 && (
                                <div>
                                    <h3 className="text-lg font-semibold text-red-800 mb-3">Detailed Breakdown</h3>
                                    <div className="space-y-5">
                                        {details.sub_task_groups.map((group, groupIndex) => {
                                            const totalTasks = group.tasks.length;
                                            const completedCount = group.tasks.filter((_, actionIndex) => taskStatuses.get(`${groupIndex}-${actionIndex}`)?.status === 'completed').length;
                                            const progress = totalTasks > 0 ? (completedCount / totalTasks) * 100 : 0;

                                            return (
                                                <div key={groupIndex} className="p-4 border border-gray-200 rounded-lg bg-gray-50/75">
                                                    <div className="flex justify-between items-center mb-3">
                                                        <h4 className="font-semibold text-md text-gray-800">{group.title}</h4>
                                                        {group.estimated_duration_months > 0 && (
                                                            <span className="text-xs font-medium text-gray-600 bg-gray-200 px-2 py-1 rounded-full">
                                                                Est: {group.estimated_duration_months} {group.estimated_duration_months === 1 ? 'Month' : 'Months'}
                                                            </span>
                                                        )}
                                                    </div>
                                                    
                                                    <div className="w-full bg-gray-200 rounded-full h-1.5 mb-4">
                                                        <div className="bg-green-600 h-1.5 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                                                    </div>

                                                    <ul className="space-y-3">
                                                        {group.tasks.map((action, actionIndex) => {
                                                            const subTaskId = `${groupIndex}-${actionIndex}`;
                                                            const taskStatus = taskStatuses.get(subTaskId);
                                                            const isCompleted = taskStatus?.status === 'completed';
                                                            const isInProgress = taskStatus?.status === 'in-progress';
                                                            const completionDate = taskStatus?.date;

                                                            return (
                                                                <li key={actionIndex}>
                                                                    <button
                                                                        onClick={() => handleTaskStatusChange(subTaskId)}
                                                                        className="flex items-start w-full text-left rounded-md p-1 -ml-1 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
                                                                        aria-pressed={isCompleted || isInProgress}
                                                                    >
                                                                        {isCompleted ? (
                                                                            <CheckCircleIcon className="w-5 h-5 text-green-600 mr-3 mt-0.5 flex-shrink-0" />
                                                                        ) : isInProgress ? (
                                                                            <MinusCircleIcon className="w-5 h-5 text-yellow-600 mr-3 mt-0.5 flex-shrink-0" />
                                                                        ) : (
                                                                            <CircleIcon className="w-5 h-5 text-gray-400 mr-3 mt-0.5 flex-shrink-0" />
                                                                        )}
                                                                        <div className="flex-grow">
                                                                            <span className={`text-sm transition-colors ${
                                                                                isCompleted ? 'text-gray-400 line-through' :
                                                                                isInProgress ? 'text-gray-800 font-medium' : 
                                                                                'text-gray-700'
                                                                            }`}>
                                                                                {action}
                                                                            </span>
                                                                            {isCompleted && completionDate && (
                                                                                <p className="text-xs text-gray-500 mt-0.5">
                                                                                    Completed on: {new Date(completionDate).toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'short', day: 'numeric' })}
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                    </button>
                                                                </li>
                                                            );
                                                        })}
                                                    </ul>
                                                </div>
                                            );
                                        })}
                                    </div>
                                 </div>
                            )}
                        </div>
                    ) : (
                         <p className="text-gray-500">Could not load details for this task.</p>
                    )}
                </div>
                 <div className="p-4 bg-gray-50 border-t border-gray-200 sticky bottom-0">
                    <button 
                        onClick={onClose} 
                        className="w-full sm:w-auto bg-red-800 text-white font-semibold py-2 px-6 rounded-md shadow-sm hover:bg-red-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};