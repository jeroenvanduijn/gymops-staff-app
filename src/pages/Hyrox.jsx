import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiCheckSquare, FiAlertCircle } from 'react-icons/fi';

const Hyrox = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-violet-50 pb-safe">
      {/* Header */}
      <div className="bg-white shadow-sm border-b-4 border-cinnabar">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/events')}
            className="text-gray-600 hover:text-cinnabar transition-colors"
          >
            <FiArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-xl font-display text-cinnabar">HYROX EVENT</h1>
            <p className="text-sm text-gray-600 font-body">Event Procedures & Checklist</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Page Title */}
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-heading text-gray-900 mb-2">
            Hyrox Event Management
          </h2>
          <p className="text-gray-600 font-body text-lg">
            Complete checklist for Hyrox competitions
          </p>
        </div>

        {/* Alert Banner */}
        <div className="mb-8 bg-jonquil-50 border-l-4 border-jonquil p-4 rounded-r-lg shadow-sm">
          <div className="flex items-start gap-3">
            <FiAlertCircle className="w-6 h-6 text-jonquil-700 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-heading font-bold text-jonquil-900 mb-1">
                Important
              </h3>
              <p className="text-jonquil-800 text-sm font-body">
                This is a template page. Add your specific Hyrox event procedures and checklists here.
              </p>
            </div>
          </div>
        </div>

        {/* Checklist Sections */}
        <div className="space-y-6">
          {/* Pre-Event Setup */}
          <div className="card border-l-4 border-verdigris">
            <div className="flex items-center gap-3 mb-4">
              <FiCheckSquare className="w-6 h-6 text-verdigris" />
              <h3 className="font-heading font-bold text-gray-900 text-lg">Pre-Event Setup</h3>
            </div>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <input type="checkbox" className="mt-1 w-4 h-4 text-cinnabar border-gray-300 rounded focus:ring-cinnabar" />
                <span className="text-gray-700 font-body text-sm">Verify equipment delivery and setup</span>
              </li>
              <li className="flex items-start gap-3">
                <input type="checkbox" className="mt-1 w-4 h-4 text-cinnabar border-gray-300 rounded focus:ring-cinnabar" />
                <span className="text-gray-700 font-body text-sm">Set up registration desk and check-in system</span>
              </li>
              <li className="flex items-start gap-3">
                <input type="checkbox" className="mt-1 w-4 h-4 text-cinnabar border-gray-300 rounded focus:ring-cinnabar" />
                <span className="text-gray-700 font-body text-sm">Prepare volunteer briefing materials</span>
              </li>
              <li className="flex items-start gap-3">
                <input type="checkbox" className="mt-1 w-4 h-4 text-cinnabar border-gray-300 rounded focus:ring-cinnabar" />
                <span className="text-gray-700 font-body text-sm">Test timing system and scorekeeping setup</span>
              </li>
              <li className="flex items-start gap-3">
                <input type="checkbox" className="mt-1 w-4 h-4 text-cinnabar border-gray-300 rounded focus:ring-cinnabar" />
                <span className="text-gray-700 font-body text-sm">Arrange warm-up areas and athlete flow</span>
              </li>
            </ul>
          </div>

          {/* Event Day */}
          <div className="card border-l-4 border-cinnabar">
            <div className="flex items-center gap-3 mb-4">
              <FiCheckSquare className="w-6 h-6 text-cinnabar" />
              <h3 className="font-heading font-bold text-gray-900 text-lg">Event Day</h3>
            </div>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <input type="checkbox" className="mt-1 w-4 h-4 text-cinnabar border-gray-300 rounded focus:ring-cinnabar" />
                <span className="text-gray-700 font-body text-sm">Conduct volunteer briefing session</span>
              </li>
              <li className="flex items-start gap-3">
                <input type="checkbox" className="mt-1 w-4 h-4 text-cinnabar border-gray-300 rounded focus:ring-cinnabar" />
                <span className="text-gray-700 font-body text-sm">Open registration and athlete check-in</span>
              </li>
              <li className="flex items-start gap-3">
                <input type="checkbox" className="mt-1 w-4 h-4 text-cinnabar border-gray-300 rounded focus:ring-cinnabar" />
                <span className="text-gray-700 font-body text-sm">Coordinate heat schedules and transitions</span>
              </li>
              <li className="flex items-start gap-3">
                <input type="checkbox" className="mt-1 w-4 h-4 text-cinnabar border-gray-300 rounded focus:ring-cinnabar" />
                <span className="text-gray-700 font-body text-sm">Monitor event flow and adjust as needed</span>
              </li>
              <li className="flex items-start gap-3">
                <input type="checkbox" className="mt-1 w-4 h-4 text-cinnabar border-gray-300 rounded focus:ring-cinnabar" />
                <span className="text-gray-700 font-body text-sm">Manage scoring and results posting</span>
              </li>
            </ul>
          </div>

          {/* Post-Event */}
          <div className="card border-l-4 border-violet">
            <div className="flex items-center gap-3 mb-4">
              <FiCheckSquare className="w-6 h-6 text-violet" />
              <h3 className="font-heading font-bold text-gray-900 text-lg">Post-Event</h3>
            </div>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <input type="checkbox" className="mt-1 w-4 h-4 text-cinnabar border-gray-300 rounded focus:ring-cinnabar" />
                <span className="text-gray-700 font-body text-sm">Coordinate equipment breakdown and return</span>
              </li>
              <li className="flex items-start gap-3">
                <input type="checkbox" className="mt-1 w-4 h-4 text-cinnabar border-gray-300 rounded focus:ring-cinnabar" />
                <span className="text-gray-700 font-body text-sm">Finalize and publish official results</span>
              </li>
              <li className="flex items-start gap-3">
                <input type="checkbox" className="mt-1 w-4 h-4 text-cinnabar border-gray-300 rounded focus:ring-cinnabar" />
                <span className="text-gray-700 font-body text-sm">Debrief with team and gather feedback</span>
              </li>
              <li className="flex items-start gap-3">
                <input type="checkbox" className="mt-1 w-4 h-4 text-cinnabar border-gray-300 rounded focus:ring-cinnabar" />
                <span className="text-gray-700 font-body text-sm">Send thank you communications to participants and volunteers</span>
              </li>
              <li className="flex items-start gap-3">
                <input type="checkbox" className="mt-1 w-4 h-4 text-cinnabar border-gray-300 rounded focus:ring-cinnabar" />
                <span className="text-gray-700 font-body text-sm">Document lessons learned for future events</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Notes Section */}
        <div className="mt-8 card border-t-4 border-jonquil">
          <h3 className="font-heading font-bold text-gray-900 mb-3 text-lg">Event Notes</h3>
          <textarea
            className="w-full h-32 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cinnabar focus:border-transparent font-body text-sm"
            placeholder="Add any important notes, issues, or observations during the event..."
          ></textarea>
          <button className="mt-4 btn-primary">
            Save Notes
          </button>
        </div>
      </div>
    </div>
  );
};

export default Hyrox;
