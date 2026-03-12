import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useToast } from '../components/Toast';
import TaskItem from '../components/TaskItem';
import useSwipe from '../hooks/useSwipe';
import {
  FiArrowLeft,
  FiCheckCircle,
  FiAlertTriangle,
  FiBook,
  FiTool,
  FiSearch,
} from 'react-icons/fi';

const MaintenanceRoutine = () => {
  const navigate = useNavigate();
  const { getMaintenanceTasks, getMaintenanceKnowledge, getMaintenanceLastCompleted, submitMaintenanceLog, user } = useApp();
  const toast = useToast();
  const navigationRef = useRef(null);

  const [tasks, setTasks] = useState([]);
  const [knowledge, setKnowledge] = useState([]);
  const [completedTasks, setCompletedTasks] = useState(new Set());
  const [sectionNotes, setSectionNotes] = useState({});
  const [reportedIssues, setReportedIssues] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [visibleFrequencies, setVisibleFrequencies] = useState([]);
  const [lastCompleted, setLastCompleted] = useState({});

  // Define section order - tasks first, then knowledge
  const taskSectionOrder = [
    'Algemeen - materiaal op orde',
    'Apparatuur - lichte schoonmaak',
    'Signaleren',
    'Concept2 & bikes',
    'Barbells',
    'Zandzakken',
    'Storage & vaste plekken',
    'Overig',
    'Kwartaal - Groot onderhoud',
  ];

  // Group tasks by section
  const groupTasksBySection = (tasks) => {
    const grouped = {};
    tasks.forEach((task) => {
      const section = task.section || 'Overig';
      if (!grouped[section]) {
        grouped[section] = [];
      }
      grouped[section].push(task);
    });
    return grouped;
  };

  const tasksBySection = groupTasksBySection(tasks);

  // Get available task sections (that have tasks)
  const availableTaskSections = taskSectionOrder.filter(
    section => tasksBySection[section] && tasksBySection[section].length > 0
  );

  // Add "Other" sections that aren't in our predefined order
  Object.keys(tasksBySection).forEach(section => {
    if (!availableTaskSections.includes(section)) {
      availableTaskSections.push(section);
    }
  });

  // Knowledge is always the last section
  const hasKnowledge = knowledge.length > 0;
  const totalSections = availableTaskSections.length + (hasKnowledge ? 1 : 0);
  const isKnowledgeSection = currentSectionIndex === availableTaskSections.length && hasKnowledge;

  // Current section info
  const currentSection = isKnowledgeSection ? 'Kennis & Uitleg' : availableTaskSections[currentSectionIndex];
  const currentSectionTasks = isKnowledgeSection ? [] : (tasksBySection[currentSection] || []);
  const isLastSection = currentSectionIndex === totalSections - 1;
  const isFirstSection = currentSectionIndex === 0;

  // Section completion status
  const getSectionCompletion = (section) => {
    const sectionTasks = tasksBySection[section] || [];
    const completed = sectionTasks.filter(task => completedTasks.has(task.id)).length;
    return { completed, total: sectionTasks.length };
  };

  const currentSectionRequiredTasksCompleted = () => {
    if (isKnowledgeSection) return true;
    const requiredTasks = currentSectionTasks.filter(task => task.required);
    return requiredTasks.every(task => completedTasks.has(task.id));
  };

  // Navigation handlers
  const goToNextSection = useCallback(() => {
    if (!isKnowledgeSection && !currentSectionRequiredTasksCompleted()) {
      toast.warning('Sommige verplichte taken zijn nog niet afgerond');
    }

    if (currentSectionIndex < totalSections - 1) {
      setCurrentSectionIndex(currentSectionIndex + 1);
    }
  }, [currentSectionIndex, totalSections, currentSectionRequiredTasksCompleted, toast, isKnowledgeSection]);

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

  // Load tasks and knowledge
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [tasksData, knowledgeData, lastCompletedData] = await Promise.all([
          getMaintenanceTasks(),
          getMaintenanceKnowledge(),
          getMaintenanceLastCompleted(),
        ]);

        setTasks(tasksData);
        setKnowledge(knowledgeData);
        setLastCompleted(lastCompletedData || {});

        // Track which frequencies are visible
        const frequencies = [...new Set(tasksData.map(t => t.frequency))];
        setVisibleFrequencies(frequencies);

        console.log('📋 Loaded maintenance tasks:', tasksData.length);
        console.log('📚 Loaded knowledge items:', knowledgeData.length);
        console.log('📅 Loaded last-completed data for', Object.keys(lastCompletedData || {}).length, 'tasks');
      } catch (error) {
        console.error('Error loading maintenance data:', error);
        toast.error('Fout bij laden van onderhoudsdata');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [getMaintenanceTasks, getMaintenanceKnowledge, getMaintenanceLastCompleted, toast]);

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
      const allSelected = currentSectionTasks.every(task => newSet.has(task.id));

      if (allSelected) {
        currentSectionTasks.forEach(task => {
          newSet.delete(task.id);
        });
      } else {
        currentSectionTasks.forEach(task => {
          newSet.add(task.id);
        });
      }

      return newSet;
    });
  };

  const handleSubmitClick = () => {
    const remaining = tasks.length - completedTasks.size;
    if (remaining > 0) {
      setShowSubmitConfirm(true);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    setShowSubmitConfirm(false);
    setIsSubmitting(true);
    try {
      await submitMaintenanceLog({
        completedTasks: completedTasks.size,
        totalTasks: tasks.length,
        frequencyTypes: visibleFrequencies.join(', '),
        sectionNotes: sectionNotes,
        reportedIssues: reportedIssues,
        completedTaskIds: Array.from(completedTasks),
      });

      setShowConfirmation(true);
      toast.success('Onderhoudsroutine opgeslagen!');

      setTimeout(() => {
        navigate('/');
      }, 2000);
    } catch (error) {
      console.error('Error submitting maintenance log:', error);
      toast.error('Fout bij opslaan. Probeer opnieuw.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Group knowledge by section
  const knowledgeBySection = {};
  knowledge.forEach(item => {
    if (!knowledgeBySection[item.section]) {
      knowledgeBySection[item.section] = [];
    }
    knowledgeBySection[item.section].push(item);
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cinnabar mx-auto mb-4"></div>
          <p className="text-gray-600 font-body">Laden...</p>
        </div>
      </div>
    );
  }

  if (showConfirmation) {
    return (
      <div className="min-h-screen bg-verdigris flex items-center justify-center p-4">
        <div className="text-center text-white">
          <FiCheckCircle className="w-24 h-24 mx-auto mb-6 animate-pulse" />
          <h1 className="text-3xl font-heading font-bold mb-4">ONDERHOUDSROUTINE VOLTOOID!</h1>
          <p className="text-lg font-body opacity-90">
            {completedTasks.size} van {tasks.length} taken afgerond
          </p>
          <p className="text-sm font-body opacity-75 mt-2">Je wordt doorgestuurd...</p>
        </div>
      </div>
    );
  }

  // Get frequency label
  const getFrequencyLabel = () => {
    if (visibleFrequencies.includes('quarterly')) return 'Wekelijks + Maandelijks + Kwartaal';
    if (visibleFrequencies.includes('monthly')) return 'Wekelijks + Maandelijks';
    return 'Wekelijks';
  };

  return (
    <div
      className="min-h-screen bg-gray-50"
      {...swipeHandlers}
      style={{
        transform: `translateX(${swipeOffset}px)`,
        transition: swipeOffset === 0 ? 'transform 0.3s ease-out' : 'none',
      }}
    >
      {/* Header */}
      <div className="bg-white shadow-sm border-b-4 border-orange-500 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-gray-600 hover:text-cinnabar transition-colors"
            >
              <FiArrowLeft className="w-5 h-5" />
              <span className="text-sm font-semibold">Terug</span>
            </button>
            <div className="text-right">
              <p className="text-xs text-gray-500 font-body">
                Sectie {currentSectionIndex + 1}/{totalSections}
              </p>
            </div>
          </div>

          {/* Current Section */}
          <div className="flex items-center justify-between mb-2">
            <div>
              <h2 className="text-base font-heading font-bold text-orange-600 capitalize">
                {isKnowledgeSection ? (
                  <span className="flex items-center gap-2">
                    <FiBook className="w-5 h-5" />
                    Kennis & Uitleg
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <FiTool className="w-5 h-5" />
                    {currentSection}
                  </span>
                )}
              </h2>
              {!isKnowledgeSection && (
                <p className="text-xs text-gray-600 font-body">
                  {getSectionCompletion(currentSection).completed}/{currentSectionTasks.length} taken
                </p>
              )}
            </div>

            <div className="text-right">
              <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs font-semibold rounded">
                {getFrequencyLabel()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        {isKnowledgeSection ? (
          /* Knowledge Section */
          <div className="space-y-6">
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg mb-6">
              <p className="text-blue-800 text-sm font-body">
                Deze sectie bevat nuttige informatie en zoektermen voor YouTube. Geen checkboxes - puur informatief.
              </p>
            </div>

            {Object.entries(knowledgeBySection).map(([section, items]) => (
              <div key={section} className="card border-l-4 border-orange-400">
                <h3 className="text-lg font-heading font-bold text-gray-900 mb-4">{section}</h3>
                <div className="space-y-4">
                  {items.map((item, index) => (
                    <div key={index} className="bg-gray-50 p-4 rounded-lg">
                      {item.title && (
                        <h4 className="font-semibold text-gray-900 mb-2">{item.title}</h4>
                      )}
                      {item.content && (
                        <p className="text-gray-700 text-sm mb-3 whitespace-pre-wrap">{item.content}</p>
                      )}
                      {item.searchTerms && (
                        <div className="mt-2">
                          <p className="text-xs text-gray-500 font-semibold mb-1 flex items-center gap-1">
                            <FiSearch className="w-3 h-3" />
                            YouTube zoektermen:
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {item.searchTerms.split(',').map((term, i) => (
                              <a
                                key={i}
                                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(term.trim())}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded hover:bg-red-200 transition-colors"
                              >
                                {term.trim()}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Task Section */
          <>
            {/* Select All Button */}
            <div className="mb-4 flex justify-end">
              <button
                onClick={selectAllInSection}
                className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-heading font-bold rounded-lg shadow transition-all active:scale-95 uppercase text-sm"
              >
                <FiCheckCircle className="w-4 h-4" />
                Alles selecteren
              </button>
            </div>

            {/* Current Section Tasks */}
            <div className="space-y-3 mb-6">
              {currentSectionTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  isCompleted={completedTasks.has(task.id)}
                  onToggle={() => toggleTask(task.id)}
                  lastCompleted={lastCompleted[task.id]}
                />
              ))}
            </div>

            {/* Staff Notes for Section */}
            <div className="mb-6 card border-t-4 border-orange-400">
              <label className="block font-heading font-bold text-gray-900 mb-2">
                Opmerkingen voor {currentSection}
              </label>
              <textarea
                value={sectionNotes[currentSection] || ''}
                onChange={(e) => setSectionNotes(prev => ({
                  ...prev,
                  [currentSection]: e.target.value
                }))}
                placeholder="Noteer hier eventuele opmerkingen..."
                className="w-full p-3 border rounded-lg font-body text-sm resize-none"
                rows={3}
              />
            </div>
          </>
        )}

        {/* Report Issues - Only on last section before submit */}
        {isLastSection && (
          <div className="mb-6 card border-t-4 border-red-500">
            <div className="flex items-center gap-2 mb-2">
              <FiAlertTriangle className="w-5 h-5 text-red-500" />
              <label className="block font-heading font-bold text-gray-900">
                Kapot of onveilig materiaal melden
              </label>
            </div>
            <textarea
              value={reportedIssues}
              onChange={(e) => setReportedIssues(e.target.value)}
              placeholder="Beschrijf hier kapot, beschadigd of onveilig materiaal dat je bent tegengekomen..."
              className="w-full p-3 border border-red-200 rounded-lg font-body text-sm resize-none focus:ring-2 focus:ring-red-500"
              rows={4}
            />
            <p className="text-xs text-gray-500 mt-1">
              Dit wordt gelogd en doorgestuurd naar de manager
            </p>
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
              <span>Vorige</span>
            </button>
          )}

          {!isLastSection && (
            <button
              onClick={goToNextSection}
              className="flex-1 btn-primary flex items-center justify-center gap-2"
            >
              <span>Volgende</span>
              <FiArrowLeft className="w-5 h-5 transform rotate-180" />
            </button>
          )}
        </div>

        {/* Submit Button - Available on every section */}
        <button
          onClick={handleSubmitClick}
          disabled={isSubmitting}
          className={`w-full py-4 rounded-xl font-heading font-bold text-lg uppercase shadow-lg transition-all ${isSubmitting
              ? 'bg-gray-400 cursor-not-allowed'
              : completedTasks.size === tasks.length
                ? 'bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white active:scale-95'
                : 'bg-gradient-to-r from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 text-white active:scale-95'
            }`}
        >
          {isSubmitting ? 'Opslaan...' : `Afronden (${completedTasks.size}/${tasks.length})`}
        </button>

        {/* Progress Summary */}
        <div className="mt-6 p-4 bg-gray-100 rounded-lg">
          <p className="text-sm text-gray-600 font-body text-center">
            Totale voortgang: <span className="font-bold text-orange-600">{completedTasks.size}</span> van <span className="font-bold">{tasks.length}</span> taken
          </p>
        </div>

        {/* Submit Confirmation Modal */}
        {showSubmitConfirm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl">
              <div className="flex items-center gap-3 mb-4">
                <FiAlertTriangle className="w-8 h-8 text-orange-500 flex-shrink-0" />
                <h3 className="text-lg font-heading font-bold text-gray-900">Niet alle taken afgevinkt</h3>
              </div>
              <p className="text-gray-600 font-body mb-6">
                Je hebt <span className="font-bold text-orange-600">{completedTasks.size}</span> van <span className="font-bold">{tasks.length}</span> taken afgevinkt.
                Wil je toch opslaan?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowSubmitConfirm(false)}
                  className="flex-1 py-3 rounded-xl border-2 border-gray-300 text-gray-700 font-heading font-bold uppercase text-sm hover:bg-gray-50 transition-colors"
                >
                  Terug
                </button>
                <button
                  onClick={handleSubmit}
                  className="flex-1 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-heading font-bold uppercase text-sm transition-colors active:scale-95"
                >
                  Toch opslaan
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MaintenanceRoutine;
