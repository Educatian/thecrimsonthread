import React, { useState, useCallback, useEffect } from 'react';
import { generateTimeline } from './services/geminiService';
import { getStaticTaskDetails, createStaticCalendarEvent } from './services/staticContent';
import { Task, TaskDetails } from './types';
import { Timeline } from './components/Timeline';
import { downloadIcsFile } from './utils/ics';
import WelcomePage from './components/Welcome';
import { TaskDetailModal } from './components/TaskDetailModal';
import { GanttChart } from './components/GanttChart';
import { GanttChartIcon, ListIcon, UsersIcon } from './components/Icons';
import Footer from './components/Footer';
import ContributorsPage from './components/Contributors';
import { Chatbot } from './components/Chatbot';
import { useAuth } from './contexts/AuthContext';
import { AuthPage } from './components/AuthPage';
import { saveTimeline, getHistory, deleteHistoryItem, TimelineHistory } from './services/historyService';

type View = 'welcome' | 'planner' | 'contributors';

const LoadingSpinner: React.FC = () => (
    <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-800"></div>
    </div>
);

const ErrorMessage: React.FC<{ message: string }> = ({ message }) => (
    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-md relative my-4 max-w-4xl mx-auto" role="alert">
        <strong className="font-bold">An error occurred: </strong>
        <span className="block sm:inline">{message}</span>
    </div>
);

// Calculates a realistic default graduation date ~4.5 years in the future,
// aligning with typical US academic commencement schedules (May or December).
const getSmartDefaultGradDate = (): string => {
    // Start by calculating a date exactly 4.5 years (54 months) from today.
    const targetDate = new Date();
    targetDate.setMonth(targetDate.getMonth() + 54);

    const targetYear = targetDate.getFullYear();
    const targetMonth = targetDate.getMonth(); // 0-11

    let gradYear: number;
    let gradMonth: number; // 1-12
    let gradDay: number;

    // Based on the calculated target date, find the *next* major commencement period.
    // Spring commencement is typically early May.
    // Fall commencement is typically early-to-mid December.

    // If the target month is May or earlier (Jan-May, month 0-4),
    // we can realistically aim for that Spring's graduation.
    if (targetMonth <= 4) {
        gradYear = targetYear;
        gradMonth = 5; // May
        gradDay = 5; // Align with user feedback of "May 2-4 first week"
    }
    // If the target month is after May (June-Dec, month 5-11),
    // the next realistic target is the Fall graduation in December.
    else {
        gradYear = targetYear;
        gradMonth = 12; // December
        gradDay = 10; // Align with user feedback of "December first/second week"
    }

    // Format to YYYY-MM-DD
    const date = new Date(gradYear, gradMonth - 1, gradDay);
    return date.toISOString().split('T')[0];
};


const App: React.FC = () => {
    const { user, loading: authLoading, signOut } = useAuth();
    const [graduationDate, setGraduationDate] = useState<string>(getSmartDefaultGradDate());
    const [tasks, setTasks] = useState<Task[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [currentView, setCurrentView] = useState<View>('welcome');
    const [viewMode, setViewMode] = useState<'timeline' | 'gantt'>('timeline');

    // State for the modal
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [taskDetails, setTaskDetails] = useState<TaskDetails | null>(null);
    const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const [isModalLoading, setIsModalLoading] = useState<boolean>(false);

    // History state
    const [history, setHistory] = useState<TimelineHistory[]>([]);
    const [showHistory, setShowHistory] = useState<boolean>(false);

    // Load history when user logs in
    useEffect(() => {
        if (user) {
            loadHistory();
        }
    }, [user]);

    const loadHistory = async () => {
        const { data } = await getHistory();
        if (data) {
            setHistory(data);
        }
    };

    const handleGeneratePlan = useCallback(async () => {
        if (!graduationDate) {
            setError("Please select a target graduation date.");
            return;
        }
        setIsLoading(true);
        setError(null);
        setTasks([]);

        try {
            const generatedTasks = await generateTimeline(graduationDate);
            setTasks(generatedTasks);
            // Save to history if user is logged in
            if (user) {
                await saveTimeline(graduationDate, generatedTasks);
                await loadHistory();
            }
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("An unknown error occurred.");
            }
        } finally {
            setIsLoading(false);
        }
    }, [graduationDate]);

    const handleExportTask = useCallback((task: Task, setExporting: React.Dispatch<React.SetStateAction<boolean>>) => {
        setExporting(true);
        setError(null);
        try {
            const calendarEvent = createStaticCalendarEvent(task);
            downloadIcsFile(calendarEvent);
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("An unknown error occurred while exporting.");
            }
        } finally {
            setExporting(false);
        }
    }, []);

    const handleTaskClick = useCallback((task: Task) => {
        if (task.name.toLowerCase() === 'graduation') return;

        setIsModalOpen(true);
        setSelectedTask(task);
        setError(null);

        // Use static content - no API call needed
        const details = getStaticTaskDetails(task);
        setTaskDetails(details);
        setIsModalLoading(false);
    }, []);

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedTask(null);
        setTaskDetails(null);
    };

    const renderResults = () => {
        if (isLoading) return <LoadingSpinner />;
        if (tasks.length === 0) {
            return (
                <div className="text-center mt-12">
                    <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <h3 className="mt-2 text-sm font-semibold text-gray-900">Your timeline will appear here</h3>
                    <p className="mt-1 text-sm text-gray-500">Get started by selecting a date and generating your plan.</p>
                </div>
            );
        }

        return (
            <>
                <div className="my-6 flex justify-center">
                    <div className="inline-flex rounded-md shadow-sm" role="group">
                        <button
                            type="button"
                            onClick={() => setViewMode('timeline')}
                            className={`px-4 py-2 text-sm font-medium flex items-center gap-2 rounded-l-lg border transition-colors ${viewMode === 'timeline' ? 'bg-red-800 text-white border-red-800 z-10' : 'bg-white text-gray-900 border-gray-200 hover:bg-gray-100'}`}
                        >
                            <ListIcon className="w-4 h-4" />
                            Timeline
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('gantt')}
                            className={`px-4 py-2 text-sm font-medium flex items-center gap-2 rounded-r-md border transition-colors ${viewMode === 'gantt' ? 'bg-red-800 text-white border-red-800 z-10' : 'bg-white text-gray-900 border-gray-200 hover:bg-gray-100'}`}
                        >
                            <GanttChartIcon className="w-4 h-4" />
                            Gantt Chart
                        </button>
                    </div>
                </div>
                {viewMode === 'timeline' ? (
                    <Timeline tasks={tasks} onExport={handleExportTask} onTaskClick={handleTaskClick} />
                ) : (
                    <GanttChart tasks={tasks} onTaskClick={handleTaskClick} />
                )}
            </>
        );
    }

    const renderContent = () => {
        switch (currentView) {
            case 'welcome':
                return <WelcomePage onGetStarted={() => setCurrentView('planner')} />;
            case 'contributors':
                return <ContributorsPage onBackToPlanner={() => setCurrentView('planner')} />;
            case 'planner':
            default:
                return (
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
                            <h2 className="text-xl font-semibold mb-2 text-gray-700">Let's Plan Your Journey</h2>
                            <p className="text-gray-500 mb-6">Select your target graduation date, and our AI will generate a personalized timeline based on the University of Alabama's program requirements.</p>

                            <div className="flex flex-col sm:flex-row items-center gap-4">
                                <div className="w-full sm:w-auto flex-grow">
                                    <label htmlFor="grad-date" className="block text-sm font-medium text-gray-700 mb-1">Target Graduation Date</label>
                                    <input
                                        type="date"
                                        id="grad-date"
                                        value={graduationDate}
                                        onChange={(e) => setGraduationDate(e.target.value)}
                                        className="block w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm"
                                    />
                                </div>
                                <button
                                    onClick={handleGeneratePlan}
                                    disabled={isLoading}
                                    className="w-full sm:w-auto self-end bg-red-800 text-white font-semibold py-2 px-6 rounded-md shadow-md hover:bg-red-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-red-400 disabled:cursor-not-allowed transition-colors duration-200"
                                >
                                    {isLoading ? 'Generating...' : 'Create My Plan'}
                                </button>
                            </div>
                        </div>

                        {error && <ErrorMessage message={error} />}

                        {renderResults()}
                    </div>
                )
        }
    }


    // Show loading while checking auth
    if (authLoading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-800"></div>
            </div>
        );
    }

    // Show auth page if not logged in
    if (!user) {
        return <AuthPage />;
    }

    return (
        <div className="min-h-screen bg-gray-50 text-gray-800 font-sans flex flex-col">
            <header className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <img
                                src="/app-icon.png"
                                alt="The Crimson Thread"
                                className="w-12 h-12 rounded-xl shadow-md"
                            />
                            <div>
                                <h1 className="text-3xl font-bold text-red-800">The Crimson Thread</h1>
                                <p className="text-sm text-gray-600">Navigate your doctoral journey</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            {/* History Dropdown */}
                            <div className="relative">
                                <button
                                    onClick={() => setShowHistory(!showHistory)}
                                    className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 hover:text-red-800 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    History ({history.length})
                                </button>
                                {showHistory && history.length > 0 && (
                                    <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-xl border border-gray-200 z-50 max-h-80 overflow-y-auto">
                                        <div className="p-2">
                                            {history.map((item) => (
                                                <div key={item.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg group">
                                                    <button
                                                        onClick={() => {
                                                            setGraduationDate(item.graduation_date);
                                                            setTasks(item.tasks);
                                                            setCurrentView('planner');
                                                            setShowHistory(false);
                                                        }}
                                                        className="text-left flex-1"
                                                    >
                                                        <p className="text-sm font-medium text-gray-800">Grad: {new Date(item.graduation_date).toLocaleDateString()}</p>
                                                        <p className="text-xs text-gray-500">{new Date(item.created_at).toLocaleString()}</p>
                                                    </button>
                                                    <button
                                                        onClick={async (e) => {
                                                            e.stopPropagation();
                                                            await deleteHistoryItem(item.id);
                                                            await loadHistory();
                                                        }}
                                                        className="p-1 text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                            <button
                                onClick={() => setCurrentView('contributors')}
                                className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-red-800 transition-colors"
                            >
                                <UsersIcon className="w-4 h-4" />
                                Contributors
                            </button>
                            <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                                <span className="text-sm text-gray-600">{user.email}</span>
                                <button
                                    onClick={signOut}
                                    className="text-sm font-medium text-red-700 hover:text-red-900 transition-colors"
                                >
                                    Sign Out
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <main className="py-10 flex-grow">
                {renderContent()}
            </main>

            <Footer />

            <TaskDetailModal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                task={selectedTask}
                details={taskDetails}
                isLoading={isModalLoading}
            />

            <Chatbot userTimeline={tasks} graduationDate={graduationDate} />
        </div>
    );
};

export default App;