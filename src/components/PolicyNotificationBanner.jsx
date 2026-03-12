import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { FiAlertCircle, FiX } from 'react-icons/fi';

const PolicyNotificationBanner = () => {
  const navigate = useNavigate();
  const { unreadPoliciesCount, showPolicyNotification, dismissPolicyNotification } = useApp();

  if (!showPolicyNotification || unreadPoliciesCount === 0) {
    return null;
  }

  const handleReviewNow = () => {
    navigate('/policy-training');
  };

  const handleRemindLater = () => {
    dismissPolicyNotification();
  };

  return (
    <div className="sticky top-0 z-50 bg-cinnabar shadow-lg border-b-2 border-cinnabar-700">
      <div className="max-w-4xl mx-auto px-3 py-2">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 flex-1">
            <div className="bg-white/20 p-1.5 rounded">
              <FiAlertCircle className="w-4 h-4 text-white" />
            </div>
            <p className="text-white font-heading font-bold text-sm">
              {unreadPoliciesCount} {unreadPoliciesCount === 1 ? 'policy' : 'policies'} to review
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleReviewNow}
              className="bg-white text-cinnabar font-heading font-bold px-3 py-1.5 text-xs rounded hover:bg-gray-100 transition-colors"
            >
              Review Now
            </button>
            <button
              onClick={handleRemindLater}
              className="text-white hover:text-gray-200 transition-colors p-1"
              title="Remind me later"
            >
              <FiX className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PolicyNotificationBanner;
