import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { sheetsService } from '../utils/dummyDataService';
import { FiArrowLeft, FiShield, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';
import PolicyModal from '../components/PolicyModal';

const PolicyTraining = () => {
  const navigate = useNavigate();
  const { user, spreadsheetId, updatePolicyCount } = useApp();
  const [unreadPolicies, setUnreadPolicies] = useState([]);
  const [completedPolicies, setCompletedPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPolicy, setSelectedPolicy] = useState(null);

  useEffect(() => {
    loadPolicies();
  }, []);

  const loadPolicies = async () => {
    try {
      setLoading(true);
      setError(null);

      const [allPolicies, completions] = await Promise.all([
        sheetsService.getPolicies(spreadsheetId),
        sheetsService.getPolicyCompletions(spreadsheetId, user.email),
      ]);

      const userEmailLower = user.email.toLowerCase().trim();

      // Filter policies for this user
      const userPolicies = allPolicies.filter(policy => {
        const requiredFor = policy.requiredFor || 'All';
        return (
          requiredFor.toLowerCase().trim() === 'all' ||
          requiredFor.split(',')
            .map(e => e.trim().toLowerCase())
            .includes(userEmailLower)
        );
      });

      // Separate into unread and completed
      const unread = [];
      const completed = [];

      userPolicies.forEach(policy => {
        const hasReadThisVersion = completions.some(c =>
          c.policyId === policy.id &&
          c.version === policy.version
        );

        if (hasReadThisVersion) {
          // Find the completion date for this version
          const completion = completions.find(c =>
            c.policyId === policy.id &&
            c.version === policy.version
          );
          completed.push({ ...policy, completedDate: completion?.completedDate });
        } else {
          unread.push(policy);
        }
      });

      setUnreadPolicies(unread);
      setCompletedPolicies(completed);
    } catch (err) {
      console.error('Error loading policies:', err);
      setError('Failed to load policies. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePolicyClick = (policy, isCompleted = false) => {
    setSelectedPolicy({ ...policy, isCompleted });
  };

  const handlePolicyConfirmed = async () => {
    // Reload policies to update the lists
    await loadPolicies();
    // Update the count in AppContext
    await updatePolicyCount();
    // Close modal
    setSelectedPolicy(null);
  };

  const handleCloseModal = () => {
    setSelectedPolicy(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-violet-50 pb-safe">
        <div className="bg-white shadow-sm border-b-4 border-cinnabar">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="flex items-center gap-2 text-cinnabar-700 hover:text-cinnabar-900 transition-colors"
              >
                <FiArrowLeft className="w-5 h-5" />
                <span className="font-semibold">Back</span>
              </button>
              <div className="flex-1">
                <h1 className="text-xl font-display text-cinnabar-700">Policy Training</h1>
              </div>
            </div>
          </div>
        </div>
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-cinnabar-700"></div>
          <p className="mt-4 text-gray-600 font-body">Loading policies...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-violet-50 pb-safe">
      {/* Header */}
      <div className="bg-white shadow-sm border-b-4 border-cinnabar">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-cinnabar-700 hover:text-cinnabar-900 transition-colors"
            >
              <FiArrowLeft className="w-5 h-5" />
              <span className="font-semibold">Back</span>
            </button>
            <div className="flex-1">
              <h1 className="text-xl font-display text-cinnabar-700">Policy Training</h1>
              <p className="text-sm text-gray-600 font-body">Read and confirm company policies</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {error ? (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg">
            <p className="text-red-700 font-body">{error}</p>
            <button
              onClick={loadPolicies}
              className="mt-2 text-red-700 underline hover:text-red-900"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            {/* Unread Policies Section */}
            {unreadPolicies.length > 0 && (
              <div className="mb-8">
                <div className="bg-cinnabar-50 border-l-4 border-cinnabar p-4 rounded-r-lg mb-4">
                  <div className="flex items-center gap-3">
                    <FiAlertCircle className="w-6 h-6 text-cinnabar-700" />
                    <div>
                      <h2 className="font-heading font-bold text-cinnabar-900 text-lg">
                        Policies You Need to Review
                      </h2>
                      <p className="text-cinnabar-800 text-sm font-body">
                        Please read and confirm these {unreadPolicies.length} {unreadPolicies.length === 1 ? 'policy' : 'policies'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {unreadPolicies.map((policy) => (
                    <div
                      key={policy.id}
                      className="bg-white rounded-xl shadow-lg border-l-4 border-cinnabar hover:shadow-xl transition-all duration-200"
                    >
                      <div className="p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <div className="bg-cinnabar-100 p-2 rounded-lg">
                                <FiShield className="w-5 h-5 text-cinnabar-700" />
                              </div>
                              <div>
                                <h3 className="font-heading font-bold text-gray-900 text-lg">
                                  {policy.title}
                                </h3>
                                <p className="text-sm text-gray-600 font-body">
                                  Version {policy.version} • Added {policy.createdDate}
                                </p>
                              </div>
                            </div>
                            <p className="text-gray-700 font-body mt-3">
                              {policy.description}
                            </p>
                          </div>
                          <button
                            onClick={() => handlePolicyClick(policy, false)}
                            className="bg-cinnabar hover:bg-cinnabar-600 text-white font-heading font-bold px-6 py-2 rounded-lg transition-colors whitespace-nowrap"
                          >
                            Read & Confirm
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Completed Policies Section */}
            {completedPolicies.length > 0 && (
              <div>
                <div className="bg-verdigris-50 border-l-4 border-verdigris p-4 rounded-r-lg mb-4">
                  <div className="flex items-center gap-3">
                    <FiCheckCircle className="w-6 h-6 text-verdigris-700" />
                    <div>
                      <h2 className="font-heading font-bold text-verdigris-900 text-lg">
                        Completed Policies
                      </h2>
                      <p className="text-verdigris-800 text-sm font-body">
                        You have confirmed {completedPolicies.length} {completedPolicies.length === 1 ? 'policy' : 'policies'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {completedPolicies.map((policy) => (
                    <div
                      key={policy.id}
                      className="bg-white rounded-xl shadow border-l-4 border-verdigris hover:shadow-lg transition-all duration-200"
                    >
                      <div className="p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <div className="bg-verdigris-100 p-2 rounded-lg">
                                <FiCheckCircle className="w-5 h-5 text-verdigris-700" />
                              </div>
                              <div>
                                <h3 className="font-heading font-bold text-gray-900 text-lg">
                                  {policy.title}
                                </h3>
                                <p className="text-sm text-gray-600 font-body">
                                  Version {policy.version} • Completed {policy.completedDate}
                                </p>
                              </div>
                            </div>
                            <p className="text-gray-700 font-body mt-3">
                              {policy.description}
                            </p>
                          </div>
                          <button
                            onClick={() => handlePolicyClick(policy, true)}
                            className="bg-gray-200 hover:bg-gray-300 text-gray-700 font-heading font-bold px-6 py-2 rounded-lg transition-colors whitespace-nowrap"
                          >
                            View
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* No Policies Message */}
            {unreadPolicies.length === 0 && completedPolicies.length === 0 && (
              <div className="text-center py-12">
                <FiShield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 font-body text-lg">No policies assigned to you yet.</p>
              </div>
            )}

            {/* All Done Message */}
            {unreadPolicies.length === 0 && completedPolicies.length > 0 && (
              <div className="mt-8 bg-verdigris-50 border-l-4 border-verdigris p-6 rounded-r-lg text-center">
                <FiCheckCircle className="w-12 h-12 text-verdigris-700 mx-auto mb-3" />
                <h3 className="font-heading font-bold text-verdigris-900 text-xl mb-2">
                  All Caught Up!
                </h3>
                <p className="text-verdigris-800 font-body">
                  You have completed all assigned policies. Great work!
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Policy Modal */}
      {selectedPolicy && (
        <PolicyModal
          policy={selectedPolicy}
          isCompleted={selectedPolicy.isCompleted}
          onConfirm={handlePolicyConfirmed}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default PolicyTraining;
