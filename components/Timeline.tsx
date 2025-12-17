
import React, { useState } from 'react';
import { Task } from '../types';
import { CalendarIcon } from './Icons';

interface TaskItemProps {
  task: Task;
  onExport: (task: Task, setExporting: React.Dispatch<React.SetStateAction<boolean>>) => void;
  onTaskClick: (task: Task) => void;
  isFirst: boolean;
  isLast: boolean;
}

const phaseColors: { [key: string]: { bg: string; border: string; text: string; hoverBorder: string } } = {
  Coursework: { bg: 'bg-blue-50', border: 'border-blue-500', text: 'text-blue-800', hoverBorder: 'hover:border-blue-600' },
  Exams: { bg: 'bg-yellow-50', border: 'border-yellow-500', text: 'text-yellow-800', hoverBorder: 'hover:border-yellow-600' },
  Dissertation: { bg: 'bg-green-50', border: 'border-green-500', text: 'text-green-800', hoverBorder: 'hover:border-green-600' },
  Default: { bg: 'bg-gray-50', border: 'border-gray-500', text: 'text-gray-800', hoverBorder: 'hover:border-gray-600' },
};

const formatDisplayDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
        timeZone: 'UTC',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
};

const TaskItem: React.FC<TaskItemProps> = ({ task, onExport, onTaskClick, isFirst, isLast }) => {
  const [isExporting, setExporting] = useState(false);
  const colors = phaseColors[task.phase] || phaseColors.Default;
  const showExport = task.name.toLowerCase() !== 'graduation';
  const isClickable = task.name.toLowerCase() !== 'graduation';


  return (
    <li className="relative flex gap-x-4">
       <div className={`absolute left-0 top-0 flex w-6 justify-center ${isFirst ? 'h-[calc(100%-1.5rem)] mt-6' : isLast ? 'h-6' : '-bottom-6'}`}>
         {!isLast && <div className="w-px bg-gray-200"></div>}
      </div>
      <div className="relative flex h-6 w-6 flex-none items-center justify-center bg-white">
        <div className={`h-1.5 w-1.5 rounded-full ring-1 ${colors.bg} ring-gray-300`}></div>
      </div>
      <div className={`flex-auto py-0.5 rounded-md -mt-1.5 mb-4`}>
        <div 
             onClick={() => isClickable && onTaskClick(task)}
             className={`p-4 rounded-lg shadow-sm border ${colors.border} ${colors.bg} ${isClickable ? `cursor-pointer transition-all duration-200 hover:shadow-lg ${colors.hoverBorder}` : ''}`}
             role={isClickable ? 'button' : undefined}
             tabIndex={isClickable ? 0 : -1}
             onKeyDown={(e) => {
                if (isClickable && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onTaskClick(task);
                }
             }}
        >
            <div className="flex justify-between items-start">
                <div>
                    <p className={`text-sm font-semibold leading-6 ${colors.text}`}>{task.name}</p>
                    <p className="mt-1 flex items-baseline gap-x-2 text-xs leading-5 text-gray-500">
                        <span className={`font-semibold px-2 py-0.5 rounded-full ${colors.bg} ${colors.text} border ${colors.border}`}>{task.phase}</span>
                        <span>{formatDisplayDate(task.start_date)} to {formatDisplayDate(task.end_date)}</span>
                    </p>
                </div>
                {showExport && (
                 <button
                    onClick={(e) => {
                        e.stopPropagation(); // Prevent modal from opening
                        onExport(task, setExporting);
                    }}
                    disabled={isExporting}
                    className="ml-4 flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors z-10"
                >
                    <CalendarIcon className="w-4 h-4" />
                    {isExporting ? 'Exporting...' : 'Add to Calendar'}
                </button>
                )}
            </div>
        </div>
      </div>
    </li>
  );
};


interface TimelineProps {
  tasks: Task[];
  onExport: (task: Task, setExporting: React.Dispatch<React.SetStateAction<boolean>>) => void;
  onTaskClick: (task: Task) => void;
}

export const Timeline: React.FC<TimelineProps> = ({ tasks, onExport, onTaskClick }) => {
  if (tasks.length === 0) return null;

  return (
    <div className="w-full max-w-4xl mx-auto mt-8">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Your Personalized PhD Timeline</h2>
        <ol className="p-4">
            {tasks.map((task, index) => (
                <TaskItem
                    key={task.id}
                    task={task}
                    onExport={onExport}
                    onTaskClick={onTaskClick}
                    isFirst={index === 0}
                    isLast={index === tasks.length - 1}
                />
            ))}
        </ol>
    </div>
  );
};
