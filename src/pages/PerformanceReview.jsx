import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { FiArrowLeft, FiExternalLink } from 'react-icons/fi';

const PerformanceReview = () => {
  const navigate = useNavigate();
  const { user } = useApp();

  // Performance review form URL
  const formUrl = 'https://docs.google.com/forms/d/e/1FAIpQLSf1_MwWVeyNYkdLB2glYgRF2Cs-duZAWbfknz_9lEM383UTdA/viewform?usp=dialog';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-violet-50 pb-safe">
      {/* Header */}
      <div className="bg-white shadow-sm border-b-4 border-violet">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/team-support')}
            className="flex items-center gap-2 text-gray-600 hover:text-violet transition-colors"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-display font-bold text-violet">PERFORMANCE REVIEW</h1>
            <p className="text-sm text-gray-600 font-body">Submit your review form</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
          <div className="text-center mb-8">
            <div className="bg-violet-100 p-4 rounded-full inline-block mb-4">
              <svg className="w-12 h-12 text-violet-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2">
              Performance Review Form
            </h2>
            <p className="text-gray-600 font-body max-w-lg mx-auto">
              Use this form to submit your performance review. This helps us understand your progress and areas where you might need support.
            </p>
          </div>

          <div className="bg-violet-50 rounded-xl p-6 mb-8">
            <h3 className="font-heading font-bold text-violet-900 mb-3">Before you begin:</h3>
            <ul className="space-y-2 text-violet-800 font-body text-sm">
              <li className="flex items-start gap-2">
                <span className="text-violet-500 mt-1">•</span>
                Review your recent work accomplishments
              </li>
              <li className="flex items-start gap-2">
                <span className="text-violet-500 mt-1">•</span>
                Think about areas where you've grown
              </li>
              <li className="flex items-start gap-2">
                <span className="text-violet-500 mt-1">•</span>
                Consider goals you'd like to set for the next period
              </li>
              <li className="flex items-start gap-2">
                <span className="text-violet-500 mt-1">•</span>
                Note any support or resources you need
              </li>
            </ul>
          </div>

          <div className="text-center">
            <a
              href={formUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-violet text-white font-heading font-bold px-8 py-4 rounded-xl hover:bg-violet-600 transition-colors shadow-lg hover:shadow-xl"
            >
              <span>Open Performance Review Form</span>
              <FiExternalLink className="w-5 h-5" />
            </a>
            <p className="text-gray-500 text-sm mt-4 font-body">
              Opens in a new tab
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceReview;
