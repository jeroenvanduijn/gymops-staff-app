import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiZap, FiActivity } from 'react-icons/fi';

const Events = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-violet-50 pb-safe">
      {/* Header */}
      <div className="bg-white shadow-sm border-b-4 border-cinnabar">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/other-routines')}
            className="text-gray-600 hover:text-cinnabar transition-colors"
          >
            <FiArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-xl font-display text-cinnabar">EVENTS</h1>
            <p className="text-sm text-gray-600 font-body">Event Management</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Page Title */}
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-heading text-gray-900 mb-2">
            Event Management
          </h2>
          <p className="text-gray-600 font-body text-lg">
            Competitions & special events
          </p>
        </div>

        {/* Event Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Hyrox */}
          <button
            onClick={() => navigate('/events/hyrox')}
            className="group relative overflow-hidden bg-gradient-to-br from-violet via-verdigris to-jonquil rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95"
          >
            <div className="absolute top-4 right-4 w-16 h-16 diamond-accent opacity-20"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            <div className="relative p-8 text-white">
              <div className="flex justify-center mb-4">
                <div className="bg-white/30 backdrop-blur-sm p-4 rounded-lg transform -rotate-3 group-hover:rotate-3 transition-transform">
                  <FiZap className="w-12 h-12" />
                </div>
              </div>
              <h3 className="text-2xl font-heading mb-2">HYROX</h3>
              <p className="text-white/90 text-sm font-body">
                Hyrox event procedures
              </p>
            </div>
          </button>

          {/* Placeholder for other events */}
          <div className="relative overflow-hidden bg-gradient-to-br from-gray-300 to-gray-400 rounded-2xl shadow-xl opacity-50">
            <div className="absolute top-4 right-4 w-16 h-16 diamond-accent opacity-20"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            <div className="relative p-8 text-white">
              <div className="flex justify-center mb-4">
                <div className="bg-white/30 backdrop-blur-sm p-4 rounded-lg">
                  <FiActivity className="w-12 h-12" />
                </div>
              </div>
              <h3 className="text-2xl font-heading mb-2">MORE EVENTS</h3>
              <p className="text-white/90 text-sm font-body">
                Additional events coming soon
              </p>
            </div>
          </div>
        </div>

        {/* Info Section */}
        <div className="mt-8 card border-t-4 border-cinnabar">
          <h3 className="font-heading font-bold text-gray-900 mb-3 text-lg">About Events</h3>
          <p className="text-sm text-gray-600 font-body mb-4">
            This section contains procedures and checklists for special events and competitions
            hosted at CrossFit Leiden.
          </p>
          <ul className="space-y-2 text-sm text-gray-600 font-body">
            <li className="flex items-start gap-2">
              <span className="text-cinnabar font-bold mt-0.5">•</span>
              <span>Select the event type to view specific procedures</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cinnabar font-bold mt-0.5">•</span>
              <span>Follow the checklist carefully to ensure smooth event execution</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cinnabar font-bold mt-0.5">•</span>
              <span>Document any issues or special notes during the event</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Events;
