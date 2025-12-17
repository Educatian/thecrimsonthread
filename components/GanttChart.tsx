import React from 'react';
import { Task } from '../types';

interface GanttChartProps {
  tasks: Task[];
  onTaskClick: (task: Task) => void;
}

const phaseColors: { [key: string]: { bg: string; border: string; text: string, hoverBg: string } } = {
  Coursework: { bg: 'bg-blue-500', border: 'border-blue-700', text: 'text-white', hoverBg: 'hover:bg-blue-600' },
  Exams: { bg: 'bg-yellow-500', border: 'border-yellow-700', text: 'text-white', hoverBg: 'hover:bg-yellow-600' },
  Dissertation: { bg: 'bg-green-500', border: 'border-green-700', text: 'text-white', hoverBg: 'hover:bg-green-600' },
  Default: { bg: 'bg-gray-500', border: 'border-gray-700', text: 'text-white', hoverBg: 'hover:bg-gray-600' },
};

// Helper to parse date string as UTC to avoid timezone shifts
const parseDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-').map(Number);
    return new Date(Date.UTC(year, month - 1, day));
};

const diffInDays = (d2: Date, d1: Date) => {
    const timeDiff = d2.getTime() - d1.getTime();
    return Math.round(timeDiff / (1000 * 3600 * 24));
};

export const GanttChart: React.FC<GanttChartProps> = ({ tasks, onTaskClick }) => {
    if (tasks.length === 0) return null;

    const sortedTasks = [...tasks].sort((a, b) => parseDate(a.start_date).getTime() - parseDate(b.start_date).getTime());

    const projectStartDate = parseDate(sortedTasks[0].start_date);
    const projectEndDate = new Date(Math.max(...sortedTasks.map(t => parseDate(t.end_date).getTime())));

    // Add padding to the timeline
    projectStartDate.setUTCDate(projectStartDate.getUTCDate() - 15);
    projectEndDate.setUTCDate(projectEndDate.getUTCDate() + 15);

    const totalDurationDays = diffInDays(projectEndDate, projectStartDate);

    // Generate month markers with adaptive density
    const totalDurationMonths = (projectEndDate.getUTCFullYear() - projectStartDate.getUTCFullYear()) * 12 + (projectEndDate.getUTCMonth() - projectStartDate.getUTCMonth());

    let monthStep = 1;
    if (totalDurationMonths > 48) { // > 4 years
        monthStep = 6; // Semi-annually
    } else if (totalDurationMonths > 24) { // > 2 years
        monthStep = 3; // Quarterly
    } else if (totalDurationMonths > 12) { // > 1 year
        monthStep = 2; // Every 2 months
    }

    const monthMarkers = [];
    let currentDate = new Date(projectStartDate);
    currentDate.setUTCDate(1); // Start on the first of the month

    while (currentDate <= projectEndDate) {
        monthMarkers.push(new Date(currentDate));
        currentDate.setUTCMonth(currentDate.getUTCMonth() + monthStep);
    }
    
    let lastRenderedYear: number | null = null;
    
    return (
        <div className="w-full max-w-4xl mx-auto mt-8 bg-white p-6 rounded-xl shadow-lg border border-gray-200">
            <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Your PhD Gantt Chart</h2>
            <div className="relative overflow-x-auto">
                {/* Header with Adaptive Months/Years */}
                <div className="relative h-16 flex border-b-2 border-gray-300">
                    {monthMarkers.map((month, index) => {
                        const offsetDays = diffInDays(month, projectStartDate);
                        const left = (offsetDays / totalDurationDays) * 100;
                        
                        const nextMonth = new Date(month);
                        nextMonth.setUTCMonth(nextMonth.getUTCMonth() + monthStep);
                        const effectiveNextMonth = nextMonth > projectEndDate ? projectEndDate : nextMonth;
                        const width = (diffInDays(effectiveNextMonth, month) / totalDurationDays) * 100;

                        const year = month.getUTCFullYear();
                        const showYear = year !== lastRenderedYear;
                        if (showYear) {
                            lastRenderedYear = year;
                        }

                        return (
                            <div key={index} style={{ left: `${left}%`, width: `${width}%` }} className="absolute top-0 h-full pt-2 border-r border-gray-200 text-center">
                                <span className="text-xs text-gray-500 font-medium">
                                     {month.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' })}
                                </span>
                                {showYear && (
                                     <span className="block text-sm font-bold text-gray-700 mt-1">
                                        {year}
                                     </span>
                                )}
                            </div>
                        );
                    })}
                </div>
                
                {/* Task Rows */}
                <div className="mt-4 space-y-3">
                    {sortedTasks.map(task => {
                        const colors = phaseColors[task.phase] || phaseColors.Default;
                        const startDate = parseDate(task.start_date);
                        const endDate = parseDate(task.end_date);
                        
                        const offsetDays = diffInDays(startDate, projectStartDate);
                        const durationDays = diffInDays(endDate, startDate) || 1; // min 1 day width

                        const left = (offsetDays / totalDurationDays) * 100;
                        const width = (durationDays / totalDurationDays) * 100;
                        
                        const isClickable = task.name.toLowerCase() !== 'graduation';

                        return (
                             <div key={task.id} className="flex items-center group">
                                <div className="w-1/3 pr-4 text-right text-sm font-medium text-gray-600 truncate">{task.name}</div>
                                <div className="w-2/3 h-8 relative">
                                    <div 
                                        onClick={() => isClickable && onTaskClick(task)}
                                        style={{ left: `${left}%`, width: `${width}%` }}
                                        className={`absolute h-full rounded-md shadow-sm border ${colors.bg} ${colors.border} ${isClickable ? `${colors.hoverBg} cursor-pointer` : ''} transition-all duration-200 flex items-center justify-between px-2 overflow-hidden`}
                                        role={isClickable ? 'button' : undefined}
                                        tabIndex={isClickable ? 0 : -1}
                                        onKeyDown={(e) => {
                                           if (isClickable && (e.key === 'Enter' || e.key === ' ')) {
                                               e.preventDefault();
                                               onTaskClick(task);
                                           }
                                        }}
                                    >
                                       <span className={`text-xs font-semibold ${colors.text} whitespace-nowrap overflow-hidden`}>{task.name}</span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
