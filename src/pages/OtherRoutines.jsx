import { useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiActivity, FiTool } from 'react-icons/fi';

const OtherRoutines = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-violet-50 pb-safe">
      {/* Header */}
      <div className="bg-white shadow-sm border-b-4 border-cinnabar">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="text-gray-600 hover:text-cinnabar transition-colors"
          >
            <FiArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-xl font-display text-cinnabar">EXTRA TAKEN</h1>
            <p className="text-sm text-gray-600 font-body">Aanvullende routines</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Page Title */}
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-heading text-gray-900 mb-2">
            Extra Taken
          </h2>
          <p className="text-gray-600 font-body text-lg">
            Aanvullende procedures en taken
          </p>
        </div>

        {/* Routine Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Maintenance Routine */}
          <button
            onClick={() => navigate('/maintenance')}
            className="group relative overflow-hidden bg-gradient-to-br from-orange-500 via-orange-400 to-orange-600 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95"
          >
            <div className="absolute top-4 right-4 w-16 h-16 diamond-accent opacity-20"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            <div className="relative p-8 text-white">
              <div className="flex justify-center mb-4">
                <div className="bg-white/30 backdrop-blur-sm p-4 rounded-lg transform -rotate-3 group-hover:rotate-3 transition-transform">
                  <FiTool className="w-12 h-12" />
                </div>
              </div>
              <h3 className="text-2xl font-heading mb-2">ONDERHOUD GYM</h3>
              <p className="text-white/90 text-sm font-body">
                Equipment onderhoud & checks
              </p>
            </div>
          </button>

          {/* Events */}
          <button
            onClick={() => navigate('/events')}
            className="group relative overflow-hidden bg-gradient-to-br from-cinnabar via-cinnabar-400 to-jonquil rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95"
          >
            <div className="absolute top-4 right-4 w-16 h-16 diamond-accent opacity-20"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            <div className="relative p-8 text-white">
              <div className="flex justify-center mb-4">
                <div className="bg-white/30 backdrop-blur-sm p-4 rounded-lg transform -rotate-3 group-hover:rotate-3 transition-transform">
                  <FiActivity className="w-12 h-12" />
                </div>
              </div>
              <h3 className="text-2xl font-heading mb-2">EVENTS</h3>
              <p className="text-white/90 text-sm font-body">
                Competitie & event management
              </p>
            </div>
          </button>
        </div>

        {/* Info Section */}
        <div className="mt-8 card border-t-4 border-verdigris">
          <h3 className="font-heading font-bold text-gray-900 mb-3 text-lg">Over Extra Taken</h3>
          <p className="text-sm text-gray-600 font-body">
            Deze sectie bevat aanvullende procedures en taken die niet in de standaard opening,
            closing of shift routines passen. Toegang tot equipment onderhoud, event management, en meer.
          </p>
        </div>
      </div>
    </div>
  );
};

export default OtherRoutines;
