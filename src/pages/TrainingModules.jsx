import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { sheetsService } from '../utils/dummyDataService';
import { FiArrowLeft, FiLock, FiUnlock, FiCheck, FiChevronRight, FiBookOpen, FiPlay, FiCheckCircle } from 'react-icons/fi';

const TrainingModules = () => {
  const navigate = useNavigate();
  const { user, spreadsheetId } = useApp();
  const [modules, setModules] = useState([]);
  const [userAccess, setUserAccess] = useState([]);
  const [progress, setProgress] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedModule, setSelectedModule] = useState(null);
  const [moduleSteps, setModuleSteps] = useState([]);
  const [loadingSteps, setLoadingSteps] = useState(false);

  // Training categories with their modules
  const defaultCategories = [
    { id: 'onboarding', title: 'Onboarding New Coaches', icon: '👋' },
    { id: 'sales', title: 'Sales Training', icon: '💼' },
    { id: 'goal-review', title: 'Goal Review Training', icon: '🎯' },
    { id: 'group-coach', title: 'Group Coach Training', icon: '👥' },
    { id: 'private-coach', title: 'Private Coaching Training', icon: '🏋️' },
  ];

  useEffect(() => {
    loadData();
  }, [user, spreadsheetId]);

  const loadData = async () => {
    if (!user?.email || !spreadsheetId) return;

    setIsLoading(true);
    try {
      const [modulesData, accessData, progressData] = await Promise.all([
        sheetsService.getTrainingModules(spreadsheetId),
        sheetsService.getTrainingAccess(spreadsheetId, user.email),
        sheetsService.getTrainingProgress(spreadsheetId, user.email),
      ]);

      setModules(modulesData);
      setUserAccess(accessData);
      setProgress(progressData);
    } catch (error) {
      console.error('Error loading training data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadModuleSteps = async (moduleId) => {
    setLoadingSteps(true);
    try {
      const steps = await sheetsService.getTrainingSteps(spreadsheetId, moduleId);
      setModuleSteps(steps);
    } catch (error) {
      console.error('Error loading module steps:', error);
      setModuleSteps([]);
    } finally {
      setLoadingSteps(false);
    }
  };

  const handleModuleClick = async (module) => {
    if (!hasAccess(module.id)) return;
    setSelectedModule(module);
    await loadModuleSteps(module.id);
  };

  const handleStepComplete = async (stepId) => {
    if (!selectedModule || !user?.email) return;

    try {
      await sheetsService.completeTrainingStep(
        spreadsheetId,
        user.email,
        selectedModule.id,
        stepId
      );
      // Refresh progress
      const newProgress = await sheetsService.getTrainingProgress(spreadsheetId, user.email);
      setProgress(newProgress);
    } catch (error) {
      console.error('Error completing step:', error);
      alert('Er ging iets mis bij het opslaan. Probeer het opnieuw.');
    }
  };

  const hasAccess = (moduleId) => {
    return userAccess.includes(moduleId);
  };

  const isStepCompleted = (moduleId, stepId) => {
    return progress.some(p => p.moduleId === moduleId && p.stepId === stepId);
  };

  const getModuleProgress = (moduleId) => {
    const moduleProgress = progress.filter(p => p.moduleId === moduleId);
    const steps = moduleSteps.filter(s => s.moduleId === moduleId);
    if (steps.length === 0) return 0;
    return Math.round((moduleProgress.length / steps.length) * 100);
  };

  const getCompletedStepsCount = (moduleId) => {
    return progress.filter(p => p.moduleId === moduleId).length;
  };

  // Group modules by category
  const groupedModules = modules.reduce((acc, module) => {
    const category = module.category || 'General';
    if (!acc[category]) acc[category] = [];
    acc[category].push(module);
    return acc;
  }, {});

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-jonquil-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-jonquil border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600 font-body">Loading training modules...</p>
        </div>
      </div>
    );
  }

  // Module detail view
  if (selectedModule) {
    const completedCount = moduleSteps.filter(s => isStepCompleted(selectedModule.id, s.stepId)).length;
    const totalSteps = moduleSteps.length;
    const progressPercent = totalSteps > 0 ? Math.round((completedCount / totalSteps) * 100) : 0;

    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-jonquil-50 pb-safe">
        {/* Header */}
        <div className="bg-white shadow-sm border-b-4 border-jonquil">
          <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
            <button
              onClick={() => setSelectedModule(null)}
              className="flex items-center gap-2 text-gray-600 hover:text-jonquil-700 transition-colors"
            >
              <FiArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex-1">
              <h1 className="text-xl font-display font-bold text-jonquil-700">{selectedModule.title}</h1>
              <p className="text-sm text-gray-600 font-body">{selectedModule.description}</p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-white border-b">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-heading font-bold text-gray-700">Progress</span>
              <span className="text-sm font-body text-gray-600">{completedCount}/{totalSteps} steps completed</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-jonquil h-3 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Steps */}
        <div className="max-w-4xl mx-auto px-4 py-6">
          {loadingSteps ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-4 border-jonquil border-t-transparent mx-auto mb-4"></div>
              <p className="text-gray-600 font-body">Loading steps...</p>
            </div>
          ) : moduleSteps.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl shadow">
              <FiBookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="font-heading font-bold text-gray-700 mb-2">No steps available</h3>
              <p className="text-gray-500 font-body">This module doesn't have any steps yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {moduleSteps.map((step, index) => {
                const isCompleted = isStepCompleted(selectedModule.id, step.stepId);
                const isFirst = index === 0;
                const previousCompleted = index === 0 || isStepCompleted(selectedModule.id, moduleSteps[index - 1].stepId);

                return (
                  <div
                    key={step.stepId}
                    className={`bg-white rounded-xl shadow-md overflow-hidden transition-all duration-300 ${
                      isCompleted ? 'border-l-4 border-green-500' : 'border-l-4 border-gray-300'
                    }`}
                  >
                    <div className="p-5">
                      <div className="flex items-start gap-4">
                        {/* Step Number / Check */}
                        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-heading font-bold ${
                          isCompleted
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-200 text-gray-600'
                        }`}>
                          {isCompleted ? <FiCheck className="w-5 h-5" /> : step.stepNumber}
                        </div>

                        {/* Step Content */}
                        <div className="flex-1">
                          <h3 className={`font-heading font-bold mb-1 ${
                            isCompleted ? 'text-green-700' : 'text-gray-900'
                          }`}>
                            {step.title}
                          </h3>
                          <p className="text-gray-600 font-body text-sm mb-4">
                            {step.description}
                          </p>

                          {/* Content Link & Complete Button */}
                          <div className="flex flex-wrap items-center gap-3">
                            {step.contentUrl && (
                              <a
                                href={step.contentUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 bg-jonquil-100 text-jonquil-800 font-heading font-bold px-4 py-2 rounded-lg hover:bg-jonquil-200 transition-colors text-sm"
                              >
                                <FiPlay className="w-4 h-4" />
                                View Content
                              </a>
                            )}

                            {!isCompleted && (
                              <button
                                onClick={() => handleStepComplete(step.stepId)}
                                className="inline-flex items-center gap-2 bg-green-500 text-white font-heading font-bold px-4 py-2 rounded-lg hover:bg-green-600 transition-colors text-sm"
                              >
                                <FiCheckCircle className="w-4 h-4" />
                                Mark as Completed
                              </button>
                            )}

                            {isCompleted && (
                              <span className="inline-flex items-center gap-2 text-green-600 font-heading font-bold text-sm">
                                <FiCheckCircle className="w-4 h-4" />
                                Completed
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Completion Message */}
          {progressPercent === 100 && (
            <div className="mt-8 bg-green-50 border-2 border-green-500 rounded-2xl p-6 text-center">
              <div className="bg-green-500 text-white p-4 rounded-full inline-block mb-4">
                <FiCheckCircle className="w-8 h-8" />
              </div>
              <h3 className="font-heading font-bold text-green-800 text-xl mb-2">
                Module Completed!
              </h3>
              <p className="text-green-700 font-body">
                Great job! You've completed all steps in this training module.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Module list view
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-jonquil-50 pb-safe">
      {/* Header */}
      <div className="bg-white shadow-sm border-b-4 border-jonquil">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/team-support')}
            className="flex items-center gap-2 text-gray-600 hover:text-jonquil-700 transition-colors"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl font-display font-bold text-jonquil-700">TRAINING MODULES</h1>
            <p className="text-sm text-gray-600 font-body">Access training materials & track progress</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Introduction */}
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2">
            Your Training Journey
          </h2>
          <p className="text-gray-600 font-body">
            Complete the training modules assigned to you. Track your progress as you go.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 shadow text-center">
            <div className="text-2xl font-display font-bold text-jonquil-600">{modules.length}</div>
            <div className="text-sm text-gray-600 font-body">Total Modules</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow text-center">
            <div className="text-2xl font-display font-bold text-green-600">{userAccess.length}</div>
            <div className="text-sm text-gray-600 font-body">Accessible</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow text-center">
            <div className="text-2xl font-display font-bold text-violet-600">{progress.length}</div>
            <div className="text-sm text-gray-600 font-body">Steps Done</div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow text-center">
            <div className="text-2xl font-display font-bold text-gray-600">{modules.length - userAccess.length}</div>
            <div className="text-sm text-gray-600 font-body">Locked</div>
          </div>
        </div>

        {/* Modules by Category */}
        {modules.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl shadow">
            <FiBookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="font-heading font-bold text-gray-700 text-xl mb-2">No Training Modules</h3>
            <p className="text-gray-500 font-body">Training modules haven't been set up yet.</p>
            <p className="text-gray-400 font-body text-sm mt-2">
              Ask your manager to add modules to the training_modules sheet.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedModules).map(([category, categoryModules]) => (
              <div key={category}>
                <h3 className="font-heading font-bold text-gray-800 mb-3 text-lg">{category}</h3>
                <div className="space-y-3">
                  {categoryModules.map((module) => {
                    const hasModuleAccess = hasAccess(module.id);
                    const completedSteps = getCompletedStepsCount(module.id);

                    return (
                      <button
                        key={module.id}
                        onClick={() => handleModuleClick(module)}
                        disabled={!hasModuleAccess}
                        className={`w-full text-left bg-white rounded-xl shadow-md overflow-hidden transition-all duration-300 ${
                          hasModuleAccess
                            ? 'hover:shadow-lg hover:scale-[1.02] cursor-pointer'
                            : 'opacity-60 cursor-not-allowed'
                        }`}
                      >
                        <div className="p-5 flex items-center gap-4">
                          {/* Lock/Unlock Icon */}
                          <div className={`flex-shrink-0 p-3 rounded-xl ${
                            hasModuleAccess ? 'bg-jonquil-100' : 'bg-gray-100'
                          }`}>
                            {hasModuleAccess ? (
                              <FiUnlock className="w-6 h-6 text-jonquil-700" />
                            ) : (
                              <FiLock className="w-6 h-6 text-gray-400" />
                            )}
                          </div>

                          {/* Module Info */}
                          <div className="flex-1 min-w-0">
                            <h4 className="font-heading font-bold text-gray-900 truncate">
                              {module.title}
                            </h4>
                            <p className="text-gray-600 font-body text-sm truncate">
                              {module.description}
                            </p>
                            {hasModuleAccess && completedSteps > 0 && (
                              <div className="mt-2 flex items-center gap-2">
                                <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-32">
                                  <div className="bg-green-500 h-2 rounded-full" style={{ width: '50%' }}></div>
                                </div>
                                <span className="text-xs text-gray-500 font-body">{completedSteps} steps done</span>
                              </div>
                            )}
                          </div>

                          {/* Arrow */}
                          {hasModuleAccess && (
                            <FiChevronRight className="w-5 h-5 text-gray-400" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Help Text */}
        <div className="mt-8 bg-jonquil-50 rounded-xl p-4 border border-jonquil-200">
          <p className="text-jonquil-800 font-body text-sm">
            <strong>Note:</strong> Some modules may be locked. Contact your manager to request access to additional training modules.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TrainingModules;
