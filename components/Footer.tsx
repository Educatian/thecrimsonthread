import React from 'react';
import { EmailIcon } from './Icons';

const Footer: React.FC = () => {
  return (
    <footer className="bg-white mt-16 py-6 border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-500">
        <p className="mb-2">
          Copyright © 2025 by Dr. Jewoong Moon (The University of Alabama). All Rights Reserved.
        </p>
        <div className="flex items-center justify-center gap-4">
            <a 
              href="mailto:jmoon19@ua.edu" 
              className="inline-flex items-center gap-2 text-gray-600 hover:text-red-800 transition-colors"
              aria-label="Email Dr. Jewoong Moon"
            >
              <EmailIcon className="w-4 h-4" />
              <span>jmoon19@ua.edu</span>
            </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;