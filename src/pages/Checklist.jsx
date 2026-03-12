import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';
import { SkeletonTaskList } from '../components/Skeleton';
import NotesHistoryModal from '../components/NotesHistoryModal';
import { sheetsService } from '../utils/dummyDataService';
import useSwipe from '../hooks/useSwipe';
import TaskItem from '../components/TaskItem';
import {
  FiArrowLeft,
  FiSend,
  FiCheckCircle,
  FiCheckSquare,
  FiClock,
} from 'react-icons/fi';

const Checklist = () => {
  const { type } = useParams(); // 'opening', 'closing', or 'shift'
  const navigate = useNavigate();
  const { getOpeningTasks, getClosingTasks, getEndOfShiftTasks, getSectionMessages, submitChecklist, spreadsheetId } = useApp();
  const toast = useToast();

  // Ref for navigation buttons
  const navigationRef = useRef(null);

  const [tasks, setTasks] = useState([]);
  const [completedTasks, setCompletedTasks] = useState(new Set());
  const [sectionNotes, setSectionNotes] = useState({});
  const [sectionMessages, setSectionMessages] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);

  // End of shift specific fields
  const [memberWins, setMemberWins] = useState('');
  const [injuries, setInjuries] = useState('');
  const [otherIssues, setOtherIssues] = useState('');

  // Notes history modal state
  const [isNotesModalOpen, setIsNotesModalOpen] = useState(false);
  const [notesModalTitle, setNotesModalTitle] = useState('');
  const [notesHistoryData, setNotesHistoryData] = useState([]);
  const [notesLoading, setNotesLoading] = useState(false);

  const isOpening = type === 'opening';
  const isClosing = type === 'closing';
  const isShift = type === 'shift';
  const title = isOpening ? 'Start de dag goed' : isShift ? 'Eind van je shift' : 'Sluit rustig af';

  // Define section order based on routine type
  const sectionOrder = isOpening
    ? ['lounge', 'toilets', 'changing room', 'coach room', 'gym floor', 'small floor']
    : ['small floor', 'gym floor', 'coach room', 'changing room', 'toilets', 'lounge'];

  // Group tasks by section
  const groupTasksBySection = (tasks) => {
    const grouped = {};
    tasks.forEach((task) => {
      const section = task.section || 'Other';
      if (!grouped[section]) {
        grouped[section] = [];
      }
      grouped[section].push(task);
    });
    return grouped;
  };

  const tasksBySection = groupTasksBySection(tasks);

  // Get available sections (that have tasks)
  const availableSections = sectionOrder.filter(
    section => tasksBySection[section] && tasksBySection[section].length > 0
  );

  // Current section info
  const currentSection = availableSections[currentSectionIndex];
  const currentSectionTasks = tasksBySection[currentSection] || [];
  const isLastSection = currentSectionIndex === availableSections.length - 1;
  const isFirstSection = currentSectionIndex === 0;

  // Section completion status
  const getSectionCompletion = (section) => {
    const sectionTasks = tasksBySection[section] || [];
    const completed = sectionTasks.filter(task => completedTasks.has(task.id)).length;
    return { completed, total: sectionTasks.length };
  };

  const currentSectionRequiredTasksCompleted = () => {
    const requiredTasks = currentSectionTasks.filter(task => task.required);
    return requiredTasks.every(task => completedTasks.has(task.id));
  };

  // Navigation handlers
  const goToNextSection = useCallback(() => {
    if (!currentSectionRequiredTasksCompleted()) {
      toast.warning('Some required tasks are not completed yet');
    }

    if (currentSectionIndex < availableSections.length - 1) {
      setCurrentSectionIndex(currentSectionIndex + 1);
    }
  }, [currentSectionIndex, availableSections.length, currentSectionRequiredTasksCompleted, toast]);

  const goToPreviousSection = useCallback(() => {
    if (currentSectionIndex > 0) {
      setCurrentSectionIndex(currentSectionIndex - 1);
    }
  }, [currentSectionIndex]);

  // Swipe navigation
  const { handlers: swipeHandlers, swipeOffset } = useSwipe(
    goToNextSection,
    goToPreviousSection,
    { threshold: 50 }
  );

  // Scroll to top when section changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [currentSectionIndex]);

  // Load tasks and section messages
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        let tasksData;
        if (isOpening) {
          tasksData = await getOpeningTasks();
        } else if (isShift) {
          tasksData = await getEndOfShiftTasks();
        } else {
          tasksData = await getClosingTasks();
        }

        const messagesData = await getSectionMessages();
        setTasks(tasksData);
        setSectionMessages(messagesData);
      } catch (error) {
        console.error('Error loading data:', error);
        toast.error('Failed to load checklist');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [type, isOpening, isShift, getOpeningTasks, getClosingTasks, getEndOfShiftTasks, getSectionMessages, toast]);

  const toggleTask = (taskId) => {
    setCompletedTasks((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(taskId)) {
        newSet.delete(taskId);
      } else {
        newSet.add(taskId);
      }
      return newSet;
    });
  };

  const selectAllInSection = () => {
    setCompletedTasks((prev) => {
      const newSet = new Set(prev);

      // Check if all tasks in current section are already selected
      const allSelected = currentSectionTasks.every(task => newSet.has(task.id));

      if (allSelected) {
        // Deselect all tasks in current section
        currentSectionTasks.forEach(task => {
          newSet.delete(task.id);
        });
      } else {
        // Select all tasks in current section
        currentSectionTasks.forEach(task => {
          newSet.add(task.id);
        });
      }

      return newSet;
    });

    // Scroll to navigation buttons after a short delay (to allow state update)
    setTimeout(() => {
      if (navigationRef.current) {
        navigationRef.current.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
      }
    }, 100);
  };

  const requiredTasksCompleted = () => {
    const requiredTasks = tasks.filter((task) => task.required);
    return requiredTasks.every((task) => completedTasks.has(task.id));
  };

  const handleSubmit = async () => {
    if (!requiredTasksCompleted()) {
      toast.warning('Please complete all required tasks before submitting');
      return;
    }

    setIsSubmitting(true);

    try {
      const checklistData = {
        type: type,
        completedTasks: completedTasks.size,
        totalTasks: tasks.length,
        notes: '',
        sectionNotes: sectionNotes,
        // End of shift and closing specific fields
        ...((isShift || isClosing) && {
          memberWins,
          injuries,
          otherIssues,
        }),
      };

      console.log('Submitting checklist data:', checklistData);

      await submitChecklist(checklistData);

      setShowConfirmation(true);

      // Redirect after 2 seconds
      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (error) {
      console.error('Error submitting checklist:', error);
      console.error('Error details:', {
        message: error.message,
        status: error.status,
        result: error.result,
      });

      // Check if this is an authentication error
      if (error.requiresReauth || error.status === 401 || error.status === 403) {
        toast.error('Your session has expired. Redirecting to sign in...');

        // Redirect to login after a short delay
        setTimeout(() => {
          navigate('/login');
        }, 1500);
        return;
      }

      toast.error(error.message || 'An error occurred while submitting');
      setIsSubmitting(false);
    }
  };

  const completionPercentage = tasks.length
    ? Math.round((completedTasks.size / tasks.length) * 100)
    : 0;

  // Fetch and show notes history
  const showNotesHistory = async (noteType, title) => {
    setNotesModalTitle(title);
    setNotesLoading(true);
    setIsNotesModalOpen(true);

    try {
      console.log('🔍 showNotesHistory called with spreadsheetId:', spreadsheetId);
      const notes = await sheetsService.getNoteHistory(spreadsheetId, noteType, 10);
      setNotesHistoryData(notes);
    } catch (error) {
      console.error('Error fetching note history:', error);
      toast.error('Kon notities niet ophalen');
      setNotesHistoryData([]);
    } finally {
      setNotesLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white shadow-sm border-b-4 border-cinnabar sticky top-0 z-10">
          <div className="max-w-4xl mx-auto px-3 py-4">
            <div className="animate-pulse flex items-center gap-4">
              <div className="w-16 h-4 bg-gray-200 rounded"></div>
              <div className="flex-1"></div>
              <div className="w-12 h-6 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
        <div className="max-w-4xl mx-auto px-4 py-6">
          <SkeletonTaskList count={6} />
        </div>
      </div>
    );
  }

  if (showConfirmation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-verdigris-50 via-gray-100 to-jonquil-50 flex items-center justify-center px-4">
        <div className="text-center relative">
          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-8 w-20 h-20 diamond-accent opacity-10"></div>
          <div className="inline-block bg-gradient-to-br from-verdigris to-verdigris-600 rounded-lg p-6 mb-4 transform -rotate-3">
            <FiCheckCircle className="w-16 h-16 text-white" />
          </div>
          <h2 className="text-3xl font-heading font-heading text-gray-900 mb-2">
            CHECKLIST SUBMITTED!
          </h2>
          <p className="text-gray-600 font-body text-lg">Thank you for completing the routine.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24" {...swipeHandlers}>
      {/* Swipe indicator */}
      {Math.abs(swipeOffset) > 20 && (
        <div className={`fixed top-1/2 transform -translate-y-1/2 z-50 ${swipeOffset > 0 ? 'left-4' : 'right-4'} bg-white/90 backdrop-blur-sm rounded-full p-3 shadow-lg`}>
          <svg className="w-6 h-6 text-verdigris" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={swipeOffset > 0 ? 'M15 19l-7-7 7-7' : 'M9 5l7 7-7 7'} />
          </svg>
        </div>
      )}

      {/* Header - Compact for Mobile */}
      <div className="bg-white shadow-sm border-b-4 border-cinnabar sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-3 py-2">
          {/* Top Row: Back button and Title */}
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-1 text-gray-600 hover:text-cinnabar transition-colors"
            >
              <FiArrowLeft className="w-4 h-4" />
              <span className="text-xs font-semibold">Back</span>
            </button>
            <div className="text-right">
              <p className="text-xs text-gray-500 font-body">
                Section {currentSectionIndex + 1}/{availableSections.length}
              </p>
            </div>
          </div>

          {/* Current Section - Compact */}
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-base font-heading font-bold text-cinnabar capitalize">
                {currentSection}
              </h2>
              <p className="text-xs text-gray-600 font-body">
                {getSectionCompletion(currentSection).completed}/{currentSectionTasks.length} tasks
              </p>
            </div>
            <div className="text-right">
              <div className="text-xl font-heading font-heading text-cinnabar">
                {Math.round((completedTasks.size / tasks.length) * 100)}%
              </div>
              <div className="text-xs text-gray-500 font-body">Total</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Management Message for Section */}
        {!isShift && sectionMessages[currentSection] && (
          <div className="mb-6 bg-verdigris-50 border-l-4 border-verdigris p-4 rounded-r-lg">
            <div className="flex items-start gap-3">
              <div className="text-verdigris-700">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="font-heading font-bold text-verdigris-900 mb-1">
                  Management message for {currentSection}
                </p>
                <p className="text-verdigris-800 text-sm whitespace-pre-wrap font-body">
                  {sectionMessages[currentSection]}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Select All Button */}
        <div className="mb-4 flex justify-end">
          <button
            onClick={selectAllInSection}
            className="flex items-center gap-2 px-4 py-2 bg-verdigris hover:bg-verdigris-600 text-white font-heading font-bold rounded-lg shadow transition-all active:scale-95 uppercase text-sm"
          >
            <FiCheckSquare className="w-4 h-4" />
            <span>Select All</span>
          </button>
        </div>

        {/* Current Section Tasks */}
        <div className="space-y-3 mb-6">
          {currentSectionTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              isCompleted={completedTasks.has(task.id)}
              onToggle={toggleTask}
            />
          ))}
        </div>

        {/* Staff Notes for Section */}
        {!isShift && (
          <div className="mb-6 card border-t-4 border-violet">
            <div className="flex items-center justify-between mb-2">
              <label className="block font-heading font-bold text-gray-900">
                Notes for {currentSection}
              </label>
              <button
                onClick={() => showNotesHistory(currentSection.replace(/\s+/g, '_'), `${currentSection.charAt(0).toUpperCase() + currentSection.slice(1)} notes`)}
                className="flex items-center gap-1 text-xs text-violet hover:text-violet-700 font-semibold transition-colors"
              >
                <FiClock className="w-3 h-3" />
                Zie laatste notes
              </button>
            </div>
            <textarea
              value={sectionNotes[currentSection] || ''}
              onChange={(e) => setSectionNotes(prev => ({
                ...prev,
                [currentSection]: e.target.value
              }))}
              placeholder="E.g., Coffee machine making strange noise, toilet paper running low, broken mirror..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cinnabar focus:border-transparent resize-none font-body"
              rows="3"
            />
            <p className="text-sm text-gray-500 mt-2 font-body">
              Report problems, broken equipment, or other issues specific to this area
            </p>
          </div>
        )}

        {/* End of Shift Extra Fields - Only on last section */}
        {isShift && isLastSection && (
          <div className="space-y-6 mb-6">
            {/* Member Wins */}
            <div className="card border-t-4 border-jonquil">
              <div className="flex items-center justify-between mb-2">
                <label className="block font-heading font-bold text-gray-900">
                  Member Wins Today
                </label>
                <button
                  onClick={() => showNotesHistory('memberWins', 'Member Wins')}
                  className="flex items-center gap-1 text-xs text-jonquil-700 hover:text-jonquil-800 font-semibold transition-colors"
                >
                  <FiClock className="w-3 h-3" />
                  Zie laatste notes
                </button>
              </div>
              <textarea
                value={memberWins}
                onChange={(e) => setMemberWins(e.target.value)}
                placeholder="Which members had successes, PRs, or breakthroughs today?"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jonquil focus:border-transparent resize-none font-body"
                rows="3"
              />
              <p className="text-sm text-gray-500 mt-2 font-body">
                Share positive moments and member achievements from today
              </p>
            </div>

            {/* Injury Incidents */}
            <div className="card border-t-4 border-cinnabar">
              <div className="flex items-center justify-between mb-2">
                <label className="block font-heading font-bold text-gray-900">
                  Injury Incidents
                </label>
                <button
                  onClick={() => showNotesHistory('injuries', 'Injury Incidents')}
                  className="flex items-center gap-1 text-xs text-cinnabar hover:text-cinnabar-700 font-semibold transition-colors"
                >
                  <FiClock className="w-3 h-3" />
                  Zie laatste notes
                </button>
              </div>
              <textarea
                value={injuries}
                onChange={(e) => setInjuries(e.target.value)}
                placeholder="Report any incidents that occurred (e.g., member fell from box, fell while running, etc.)"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cinnabar focus:border-transparent resize-none font-body"
                rows="3"
              />
              <p className="text-sm text-gray-500 mt-2 font-body">
                Document any injury incidents that happened during the shift
              </p>
            </div>

            {/* Other Issues (Facility) */}
            <div className="card border-t-4 border-verdigris">
              <div className="flex items-center justify-between mb-2">
                <label className="block font-heading font-bold text-gray-900">
                  Other Issues (Facility)
                </label>
                <button
                  onClick={() => showNotesHistory('otherIssues', 'Facility Issues')}
                  className="flex items-center gap-1 text-xs text-verdigris hover:text-verdigris-700 font-semibold transition-colors"
                >
                  <FiClock className="w-3 h-3" />
                  Zie laatste notes
                </button>
              </div>
              <textarea
                value={otherIssues}
                onChange={(e) => setOtherIssues(e.target.value)}
                placeholder="Other facility-related matters that need attention?"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-verdigris focus:border-transparent resize-none font-body"
                rows="3"
              />
              <p className="text-sm text-gray-500 mt-2 font-body">
                Report facility problems, needed supplies, or other points of attention
              </p>
            </div>
          </div>
        )}

        {/* Closing Routine Extra Fields - Only on last section */}
        {isClosing && isLastSection && (
          <div className="space-y-6 mb-6">
            {/* Member Wins */}
            <div className="card border-t-4 border-jonquil">
              <div className="flex items-center justify-between mb-2">
                <label className="block font-heading font-bold text-gray-900">
                  Member Wins Today
                </label>
                <button
                  onClick={() => showNotesHistory('memberWins', 'Member Wins')}
                  className="flex items-center gap-1 text-xs text-jonquil-700 hover:text-jonquil-800 font-semibold transition-colors"
                >
                  <FiClock className="w-3 h-3" />
                  Zie laatste notes
                </button>
              </div>
              <textarea
                value={memberWins}
                onChange={(e) => setMemberWins(e.target.value)}
                placeholder="Welke leden hadden vandaag succes, een PR of doorbraak?"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-jonquil focus:border-transparent resize-none font-body"
                rows="3"
              />
              <p className="text-sm text-gray-500 mt-2 font-body">
                Deel de mooie momenten en prestaties van vandaag
              </p>
            </div>

            {/* Injury Incidents */}
            <div className="card border-t-4 border-cinnabar">
              <div className="flex items-center justify-between mb-2">
                <label className="block font-heading font-bold text-gray-900">
                  Injury Incidents
                </label>
                <button
                  onClick={() => showNotesHistory('injuries', 'Injury Incidents')}
                  className="flex items-center gap-1 text-xs text-cinnabar hover:text-cinnabar-700 font-semibold transition-colors"
                >
                  <FiClock className="w-3 h-3" />
                  Zie laatste notes
                </button>
              </div>
              <textarea
                value={injuries}
                onChange={(e) => setInjuries(e.target.value)}
                placeholder="Meld incidenten die zijn voorgevallen (bijv. lid gevallen van box, uitgegleden, etc.)"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cinnabar focus:border-transparent resize-none font-body"
                rows="3"
              />
              <p className="text-sm text-gray-500 mt-2 font-body">
                Documenteer eventuele blessure-incidenten die vandaag zijn gebeurd
              </p>
            </div>

            {/* Other Issues (Facility) */}
            <div className="card border-t-4 border-verdigris">
              <div className="flex items-center justify-between mb-2">
                <label className="block font-heading font-bold text-gray-900">
                  Other Issues (Facility)
                </label>
                <button
                  onClick={() => showNotesHistory('otherIssues', 'Facility Issues')}
                  className="flex items-center gap-1 text-xs text-verdigris hover:text-verdigris-700 font-semibold transition-colors"
                >
                  <FiClock className="w-3 h-3" />
                  Zie laatste notes
                </button>
              </div>
              <textarea
                value={otherIssues}
                onChange={(e) => setOtherIssues(e.target.value)}
                placeholder="Andere zaken rondom de faciliteit die aandacht nodig hebben?"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-verdigris focus:border-transparent resize-none font-body"
                rows="3"
              />
              <p className="text-sm text-gray-500 mt-2 font-body">
                Meld facility problemen, benodigde supplies, of andere aandachtspunten
              </p>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div ref={navigationRef} className="flex gap-4 mb-6">
          {!isFirstSection && (
            <button
              onClick={goToPreviousSection}
              className="flex-1 btn-secondary flex items-center justify-center gap-2"
            >
              <FiArrowLeft className="w-5 h-5" />
              <span>Previous Section</span>
            </button>
          )}

          {!isLastSection && (
            <button
              onClick={goToNextSection}
              className="flex-1 btn-primary flex items-center justify-center gap-2"
            >
              <span>Next Section</span>
              <FiArrowLeft className="w-5 h-5 transform rotate-180" />
            </button>
          )}
        </div>

        {/* Submit Button - Only on Last Section */}
        {isLastSection && (
          <>
            {/* Submit Button */}
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !requiredTasksCompleted()}
              className={`w-full flex items-center justify-center gap-3 py-4 rounded-lg font-heading font-bold text-lg shadow-lg transition-all uppercase tracking-wide ${
                isSubmitting || !requiredTasksCompleted()
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-verdigris to-verdigris-600 hover:from-verdigris-600 hover:to-verdigris-700 text-white active:scale-95'
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <FiSend className="w-5 h-5" />
                  <span>Submit Checklist</span>
                </>
              )}
            </button>

            {!requiredTasksCompleted() && (
              <p className="text-center text-sm text-gray-500 mt-3 font-body">
                Complete all required tasks to submit
              </p>
            )}
          </>
        )}
      </div>

      {/* Notes History Modal */}
      <NotesHistoryModal
        isOpen={isNotesModalOpen}
        onClose={() => setIsNotesModalOpen(false)}
        title={notesModalTitle}
        notes={notesHistoryData}
        loading={notesLoading}
      />
    </div>
  );
};

export default Checklist;
