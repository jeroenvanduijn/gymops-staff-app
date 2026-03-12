import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { FiArrowLeft, FiExternalLink, FiCalendar } from 'react-icons/fi';

const TimeOffRequest = () => {
  const navigate = useNavigate();
  const { user } = useApp();

  // Time-off request form URL
  const formUrl = 'https://docs.google.com/forms/d/e/1FAIpQLSdmj80S356dQk7SC6hZaRhm4mqcuZL2JJy6uRhkT53DZH8cpQ/viewform?usp=dialog';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-verdigris-50 pb-safe">
      {/* Header */}
      <div className="bg-white shadow-sm border-b-4 border-verdigris">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/team-support')}
            className="flex items-center gap-2 text-gray-600 hover:text-verdigris transition-colors"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-display font-bold text-verdigris">REQUEST TIME-OFF</h1>
            <p className="text-sm text-gray-600 font-body">Submit vacation or leave requests</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
          <div className="text-center mb-8">
            <div className="bg-verdigris-100 p-4 rounded-full inline-block mb-4">
              <FiCalendar className="w-12 h-12 text-verdigris-700" />
            </div>
            <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2">
              Time-Off Request Form
            </h2>
            <p className="text-gray-600 font-body max-w-lg mx-auto">
              Use this form to request vacation days, personal time, or other leave. Please submit requests at least 2 weeks in advance when possible.
            </p>
          </div>

          <div className="bg-verdigris-50 rounded-xl p-6 mb-8">
            <h3 className="font-heading font-bold text-verdigris-900 mb-3">Important notes:</h3>
            <ul className="space-y-2 text-verdigris-800 font-body text-sm">
              <li className="flex items-start gap-2">
                <span className="text-verdigris-500 mt-1">•</span>
                Submit requests at least 2 weeks in advance for vacation
              </li>
              <li className="flex items-start gap-2">
                <span className="text-verdigris-500 mt-1">•</span>
                Check the schedule for coverage before requesting
              </li>
              <li className="flex items-start gap-2">
                <span className="text-verdigris-500 mt-1">•</span>
                Peak periods may have limited availability
              </li>
              <li className="flex items-start gap-2">
                <span className="text-verdigris-500 mt-1">•</span>
                You'll receive a confirmation email once approved
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <div className="bg-gray-50 rounded-xl p-4">
              <h4 className="font-heading font-bold text-gray-900 mb-2">Types of Time-Off</h4>
              <ul className="text-gray-600 font-body text-sm space-y-1">
                <li>• Vacation days</li>
                <li>• Personal days</li>
                <li>• Sick leave</li>
                <li>• Family leave</li>
              </ul>
            </div>
            <div className="bg-gray-50 rounded-xl p-4">
              <h4 className="font-heading font-bold text-gray-900 mb-2">Response Time</h4>
              <ul className="text-gray-600 font-body text-sm space-y-1">
                <li>• Standard: 2-3 business days</li>
                <li>• Urgent: Same day</li>
                <li>• Check your email for updates</li>
              </ul>
            </div>
          </div>

          <div className="text-center">
            <a
              href={formUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-3 bg-verdigris text-white font-heading font-bold px-8 py-4 rounded-xl hover:bg-verdigris-600 transition-colors shadow-lg hover:shadow-xl"
            >
              <span>Open Time-Off Request Form</span>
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

export default TimeOffRequest;
