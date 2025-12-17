import React from 'react';
import { UsersIcon, EmailIcon } from './Icons';

interface ContributorsPageProps {
  onBackToPlanner: () => void;
}

const contributors = [
    { name: 'Jewoong Moon', email: 'jmoon19@ua.edu' },
    { name: 'Feiya Luo', email: 'feiya.luo@ua.edu' },
    { name: 'Margaret Rice', email: 'mrice@ua.edu' },
];

const ContributorsPage: React.FC<ContributorsPageProps> = ({ onBackToPlanner }) => {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
        <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center bg-red-100 rounded-full p-3 mb-4">
                <UsersIcon className="w-10 h-10 text-red-800"/>
            </div>
            <h2 className="text-3xl font-bold text-gray-800">Project Contributors</h2>
            <p className="mt-3 text-gray-600">
                This application is made possible by the guidance and expertise of the following faculty at The University of Alabama.
            </p>
        </div>

        <div className="space-y-4">
            {contributors.map(contributor => (
                 <div key={contributor.email} className="p-4 border border-gray-200 rounded-lg flex items-center justify-between">
                    <span className="font-semibold text-gray-800">{contributor.name}</span>
                    <a 
                        href={`mailto:${contributor.email}`}
                        className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-red-800 transition-colors"
                    >
                         <EmailIcon className="w-4 h-4" />
                        <span>{contributor.email}</span>
                    </a>
                 </div>
            ))}
        </div>

        <div className="mt-10 text-center">
            <button
                onClick={onBackToPlanner}
                className="bg-red-800 text-white font-semibold py-2 px-6 rounded-md shadow-md hover:bg-red-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200"
            >
                Back to Planner
            </button>
        </div>
      </div>
    </div>
  );
};

export default ContributorsPage;