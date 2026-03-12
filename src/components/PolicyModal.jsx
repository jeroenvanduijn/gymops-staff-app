import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { sheetsService } from '../utils/dummyDataService';
import { FiX, FiExternalLink, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';

const PolicyModal = ({ policy, isCompleted, onConfirm, onClose }) => {
  const navigate = useNavigate();
  const { user, spreadsheetId, signOut } = useApp();
  const [isChecked, setIsChecked] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [error, setError] = useState(null);

  const handleViewPolicy = () => {
    if (policy.contentUrl) {
      window.open(policy.contentUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleConfirm = async () => {
    if (!isChecked || isCompleted) return;

    try {
      setIsConfirming(true);
      setError(null);

      console.log('🔄 Starting policy confirmation...', {
        spreadsheetId,
        policyId: policy.id,
        version: policy.version,
        userEmail: user.email
      });

      await sheetsService.confirmPolicyCompletion(
        spreadsheetId,
        policy.id,
        policy.version,
        user.email
      );

      console.log('✅ Policy confirmation successful!');
      // Call parent callback to refresh
      onConfirm();
    } catch (err) {
      console.error('❌ Error confirming policy:', err);
      console.error('Error details:', {
        message: err.message,
        status: err.status,
        result: err.result
      });

      // More specific error messages
      let errorMessage = 'Failed to confirm policy. ';
      if (err.status === 401 || err.status === 403 || err.requiresReauth) {
        errorMessage += 'Your session has expired. Redirecting to login...';
        setError(errorMessage);

        // Auto sign out and redirect after 2 seconds
        setTimeout(() => {
          signOut();
          navigate('/login');
        }, 2000);
        return;
      } else if (err.message && err.message.includes('policy_completions')) {
        errorMessage += 'The policy_completions sheet may not exist. Please contact your administrator.';
      } else if (err.message) {
        errorMessage += err.message;
      } else {
        errorMessage += 'Please check your internet connection and try again.';
      }

      setError(errorMessage);
      setIsConfirming(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="sticky top-0 bg-white border-b-4 border-cinnabar p-6 flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              {isCompleted ? (
                <div className="bg-verdigris-100 p-2 rounded-lg">
                  <FiCheckCircle className="w-6 h-6 text-verdigris-700" />
                </div>
              ) : (
                <div className="bg-cinnabar-100 p-2 rounded-lg">
                  <FiAlertCircle className="w-6 h-6 text-cinnabar-700" />
                </div>
              )}
              <div>
                <h2 className="text-2xl font-heading font-bold text-gray-900">
                  {policy.title}
                </h2>
                <p className="text-sm text-gray-600 font-body">
                  Version {policy.version}
                  {isCompleted && policy.completedDate && ` • Completed ${policy.completedDate}`}
                  {!isCompleted && ` • Added ${policy.createdDate}`}
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors ml-4"
            disabled={isConfirming}
          >
            <FiX className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          {/* Description */}
          {policy.description && (
            <div className="mb-6">
              <h3 className="font-heading font-bold text-gray-900 mb-2">Description</h3>
              <p className="text-gray-700 font-body whitespace-pre-wrap">
                {policy.description}
              </p>
            </div>
          )}

          {/* Policy Document Link */}
          {policy.contentUrl && (
            <div className="mb-6">
              <h3 className="font-heading font-bold text-gray-900 mb-3">Policy Document</h3>
              <button
                onClick={handleViewPolicy}
                className="w-full bg-gray-50 hover:bg-gray-100 border-2 border-gray-200 p-4 rounded-lg transition-colors flex items-center justify-between group"
              >
                <div className="flex items-center gap-3">
                  <div className="bg-verdigris-100 p-2 rounded-lg group-hover:bg-verdigris-200 transition-colors">
                    <FiExternalLink className="w-5 h-5 text-verdigris-700" />
                  </div>
                  <div className="text-left">
                    <p className="font-heading font-bold text-gray-900">Open Policy Document</p>
                    <p className="text-sm text-gray-600 font-body">Click to view in new tab</p>
                  </div>
                </div>
                <FiExternalLink className="w-5 h-5 text-gray-400 group-hover:text-verdigris-700 transition-colors" />
              </button>
            </div>
          )}

          {/* Confirmation Section (only for unread policies) */}
          {!isCompleted && (
            <>
              <div className="bg-jonquil-50 border-l-4 border-jonquil p-4 rounded-r-lg mb-6">
                <p className="text-jonquil-900 font-body text-sm">
                  <strong>Important:</strong> Please read the policy document carefully before confirming.
                  By confirming, you acknowledge that you have read, understood, and agree to comply with this policy.
                </p>
              </div>

              {/* Checkbox */}
              <label className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors mb-6">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={(e) => setIsChecked(e.target.checked)}
                  disabled={isConfirming}
                  className="mt-1 w-5 h-5 text-cinnabar border-gray-300 rounded focus:ring-cinnabar"
                />
                <span className="font-body text-gray-900 flex-1">
                  I confirm that I have read and understood this policy, and I agree to comply with its requirements.
                </span>
              </label>

              {/* Error Message */}
              {error && (
                <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg">
                  <p className="text-red-700 font-body text-sm">{error}</p>
                </div>
              )}
            </>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            {!isCompleted ? (
              <>
                <button
                  onClick={handleConfirm}
                  disabled={!isChecked || isConfirming}
                  className={`flex-1 font-heading font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 ${
                    isChecked && !isConfirming
                      ? 'bg-cinnabar hover:bg-cinnabar-600 text-white'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  {isConfirming ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      Confirming...
                    </>
                  ) : (
                    <>
                      <FiCheckCircle className="w-5 h-5" />
                      Confirm Reading
                    </>
                  )}
                </button>
                <button
                  onClick={onClose}
                  disabled={isConfirming}
                  className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 font-heading font-bold rounded-lg transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={onClose}
                className="flex-1 px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 font-heading font-bold rounded-lg transition-colors"
              >
                Close
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PolicyModal;
