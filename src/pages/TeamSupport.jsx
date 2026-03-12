import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { FiArrowLeft, FiClipboard, FiClock, FiBookOpen, FiDollarSign, FiAward, FiAlertTriangle, FiTool } from 'react-icons/fi';

const TeamSupport = () => {
  const navigate = useNavigate();
  const { user } = useApp();

  const menuItems = [
    {
      title: 'Billable Uren',
      description: 'Bekijk je billable uren status',
      icon: FiDollarSign,
      color: 'verdigris',
      path: '/team-support/billables',
    },
    {
      title: 'Member Wins',
      description: 'Bekijk alle gedeelde member successen',
      icon: FiAward,
      color: 'verdigris',
      path: '/team-support/notes/member-wins',
    },
    {
      title: 'Blessures',
      description: 'Bekijk alle gemelde blessures',
      icon: FiAlertTriangle,
      color: 'cinnabar',
      path: '/team-support/notes/injuries',
    },
    {
      title: 'Facility Issues',
      description: 'Bekijk alle gemelde facility problemen',
      icon: FiTool,
      color: 'jonquil',
      path: '/team-support/notes/facility-issues',
    },
    {
      title: 'Performance Review',
      description: 'Submit your performance review form',
      icon: FiClipboard,
      color: 'violet',
      path: '/team-support/performance-review',
    },
    {
      title: 'Request Time-Off',
      description: 'Submit vacation or time-off requests',
      icon: FiClock,
      color: 'cinnabar',
      path: '/team-support/time-off',
    },
    {
      title: 'Training Modules',
      description: 'Access training materials and track progress',
      icon: FiBookOpen,
      color: 'jonquil',
      path: '/team-support/training',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-violet-50 pb-safe">
      {/* Header */}
      <div className="bg-white shadow-sm border-b-4 border-violet">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-violet transition-colors"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-display font-bold text-violet">TEAM SUPPORT</h1>
            <p className="text-sm text-gray-600 font-body">Resources & requests</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Welcome */}
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2">
            Hey {user?.name?.split(' ')[0] || 'team'}!
          </h2>
          <p className="text-gray-600 font-body">
            What can we help you with today?
          </p>
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`group relative overflow-hidden bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 active:scale-95 border-l-4 border-${item.color}`}
              >
                <div className="p-6 text-left">
                  <div className={`bg-${item.color}-100 p-4 rounded-xl mb-4 inline-block group-hover:bg-${item.color}-200 transition-colors`}>
                    <Icon className={`w-8 h-8 text-${item.color}-700`} />
                  </div>
                  <h3 className="text-xl font-heading font-bold text-gray-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-gray-600 font-body text-sm">
                    {item.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TeamSupport;
