import React from 'react';
import { AcademicCapIcon, BookOpenIcon, CalendarCheckIcon, GanttChartIcon, GavelIcon, LightbulbIcon, TargetIcon } from './Icons';

interface WelcomePageProps {
  onGetStarted: () => void;
}

const features = [
  {
    icon: <TargetIcon className="w-8 h-8 text-red-800" />,
    name: 'Set Your Goal',
    description: 'Enter your target graduation date, and the AI will instantly work backward to populate a complete timeline based on the program\'s official structure.',
  },
  {
    icon: <GanttChartIcon className="w-8 h-8 text-red-800" />,
    name: 'Visualize Your Path',
    description: 'See your entire academic journey, from coursework to final defense, in a clear timeline. Track key milestones and understand how each step connects.',
  },
  {
    icon: <CalendarCheckIcon className="w-8 h-8 text-red-800" />,
    name: 'Stay on Track',
    description: 'Never miss a critical deadline. Export important dates for exams or proposal defenses directly to your personal Outlook or Google Calendar.',
  },
];

const programInfo = {
    faculty: ['Dr. Angela Benson', 'Dr. Bernadette Beavers-Forrest', 'Dr. Feiya Luo', 'Dr. Laura J. McNeill', 'Dr. Jewoong Moon', 'Dr. Margaret Rice'],
    structure: [
        { name: 'Instructional Tech Core', description: '7 AIL courses forming the foundation of your expertise.' },
        { name: 'Research Core', description: '4 BER courses to build your qualitative and quantitative research skills.' },
        { name: 'Foundations & Electives', description: '5 additional courses to customize your learning path.' },
    ],
    milestones: [
        { name: 'Digital Portfolio Exam', description: 'Showcase your growth through a comprehensive portfolio instead of a traditional exam.' },
        { name: 'Prospectus & Proposal', description: 'Formalize your research ideas and get approval from your committee.' },
        { name: 'Dissertation Defense', description: 'Present your original research to complete your doctoral journey.' },
    ]
}

const goals = [
    {
        icon: <AcademicCapIcon className="w-10 h-10 text-red-800 flex-shrink-0" />,
        name: 'Master Research',
        description: 'Develop the skills to conduct rigorous, original research that addresses critical challenges in education.',
    },
    {
        icon: <LightbulbIcon className="w-10 h-10 text-red-800 flex-shrink-0" />,
        name: 'Lead with Vision',
        description: 'Understand the complex dynamics of educational organizations and lead them toward innovation and equity.',
    },
    {
        icon: <GavelIcon className="w-10 h-10 text-red-800 flex-shrink-0" />,
        name: 'Inform Policy',
        description: 'Use evidence and theory to analyze, critique, and shape educational policies at local, state, and national levels.',
    }
]

const WelcomePage: React.FC<WelcomePageProps> = ({ onGetStarted }) => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Welcome, future educational leader! This app is your dedicated partner for navigating the Instructional Leadership doctoral program (Instructional Technology concentration) at the University of Alabama.
            </p>
        </div>

        <div className="mt-16">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                {features.map((feature) => (
                    <div key={feature.name} className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 flex flex-col items-center">
                        <div className="flex-shrink-0 bg-red-100 rounded-full p-3 mb-4">
                           {feature.icon}
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900">{feature.name}</h3>
                        <p className="mt-2 text-sm text-gray-600">{feature.description}</p>
                    </div>
                ))}
            </div>
        </div>

        <div className="mt-20 text-left bg-white p-8 rounded-xl shadow-lg border border-gray-200">
            <div className="text-center mb-8">
                 <div className="inline-flex items-center justify-center bg-red-100 rounded-full p-3 mb-4">
                    <BookOpenIcon className="w-10 h-10 text-red-800"/>
                </div>
                <h3 className="text-2xl font-bold text-gray-800">Your Program at a Glance</h3>
                <p className="mt-3 text-gray-600 max-w-3xl mx-auto">
                    Here are some key details about the Instructional Technology concentration. The program consists of 48 hours of coursework followed by 18 hours of dissertation research.
                </p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
                <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Key Faculty</h4>
                    <p className="text-sm text-gray-600">{programInfo.faculty.join(', ')}.</p>
                </div>
                <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Coursework Breakdown (48 Hours)</h4>
                    <ul className="space-y-1">
                        {programInfo.structure.map(item => <li key={item.name} className="text-sm text-gray-600"><strong>{item.name}:</strong> {item.description}</li>)}
                    </ul>
                </div>
                 <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Major Milestones</h4>
                    <ul className="space-y-1">
                       {programInfo.milestones.map(item => <li key={item.name} className="text-sm text-gray-600"><strong>{item.name}:</strong> {item.description}</li>)}
                    </ul>
                </div>
            </div>
        </div>

        <div className="mt-20 text-left max-w-3xl mx-auto">
            <h3 className="text-2xl font-bold text-gray-800 text-center">Program Goals: Shaping the Future of Education</h3>
            <p className="mt-3 text-gray-600 text-center">The curriculum is built to help you transform from a passionate educator into an expert leader, scholar, and policymaker.</p>
            <div className="mt-8 space-y-8">
                {goals.map((goal) => (
                     <div key={goal.name} className="flex items-start gap-5">
                        <div className="flex-shrink-0 bg-red-100 rounded-full p-3">
                            {goal.icon}
                        </div>
                        <div>
                            <h4 className="text-md font-semibold text-gray-900">{goal.name}</h4>
                            <p className="mt-1 text-sm text-gray-600">{goal.description}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        <div className="mt-20 text-center">
            <p className="text-lg italic text-gray-600">
                Think of this as your personal project manager for earning your doctorate.
            </p>
            <button
                onClick={onGetStarted}
                className="mt-6 bg-red-800 text-white font-semibold py-3 px-8 rounded-md shadow-md hover:bg-red-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200 text-lg"
            >
                Let's Get Started
            </button>
        </div>
    </div>
  );
};

export default WelcomePage;