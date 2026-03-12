import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { sheetsService } from '../utils/dummyDataService';
import {
  FiArrowLeft,
  FiMessageSquare,
  FiTrendingUp,
  FiTrendingDown,
  FiMinus,
  FiStar,
  FiAward,
  FiUsers,
} from 'react-icons/fi';

const ADMIN_EMAILS = [
  'jeroen@crossfitleiden.com',
  'rochelle@crossfitleiden.com',
];

const CoachingFeedback = () => {
  const navigate = useNavigate();
  const { user, feedbackSpreadsheetId } = useApp();

  const [isLoading, setIsLoading] = useState(true);
  const [allFeedback, setAllFeedback] = useState([]);
  const [selectedCoach, setSelectedCoach] = useState(null); // null = current user, 'all' = all coaches
  const [coaches, setCoaches] = useState([]);

  const isAdmin = ADMIN_EMAILS.includes(user?.email?.toLowerCase());

  useEffect(() => {
    if (feedbackSpreadsheetId) {
      loadFeedbackData();
    }
  }, [feedbackSpreadsheetId, user?.email]);

  const loadFeedbackData = async () => {
    setIsLoading(true);
    try {
      const feedback = await sheetsService.getCoachingFeedback(feedbackSpreadsheetId);
      console.log('📊 Total feedback loaded:', feedback.length);

      // Debug: Check years in loaded feedback
      const yearsInFeedback = new Set();
      feedback.forEach(item => {
        const dateStr = item.submissionDate || item.timestamp || '';
        const yearMatch = dateStr.match(/(\d{4})/);
        if (yearMatch) yearsInFeedback.add(yearMatch[1]);
      });
      console.log('📅 Years in loaded feedback:', [...yearsInFeedback].sort());

      setAllFeedback(feedback);

      // Extract unique coach names for admin dropdown
      // Check admin status directly here to ensure it's current
      const userIsAdmin = ADMIN_EMAILS.includes(user?.email?.toLowerCase());
      console.log('👤 User:', user?.email, 'isAdmin:', userIsAdmin);

      if (userIsAdmin) {
        const uniqueCoaches = new Set();
        feedback.forEach(item => {
          item.coaches.forEach(coach => {
            if (coach && coach.trim()) {
              uniqueCoaches.add(coach.trim());
            }
          });
        });
        const coachList = [...uniqueCoaches].sort();
        console.log('👥 Extracted coaches:', coachList);
        setCoaches(coachList);
      }
    } catch (error) {
      console.error('Error loading coaching feedback:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Filter feedback for the current user based on coach names
   */
  const filterUserFeedback = (feedback, userEmail) => {
    const emailPrefix = userEmail.split('@')[0].toLowerCase();

    console.log('🔍 Filtering feedback for user:', userEmail);
    console.log('📧 Email prefix:', emailPrefix);
    console.log('📊 Total feedback items:', feedback.length);

    const filtered = feedback.filter((item, index) => {
      // Check if any of the coach names match the user's email prefix
      const match = item.coaches.some((coachName) => {
        const coachLower = coachName.toLowerCase().trim();
        const doesMatch = coachLower.includes(emailPrefix);
        return doesMatch;
      });

      return match;
    });

    console.log(`✅ Filtered to ${filtered.length} feedback items for ${userEmail}`);
    return filtered;
  };

  /**
   * Filter feedback based on selected coach
   */
  const filteredFeedback = useMemo(() => {
    if (!allFeedback.length) return [];

    let result = [];

    // Admin viewing all feedback
    if (isAdmin && selectedCoach === 'all') {
      result = allFeedback;
    }
    // Admin viewing specific coach
    else if (isAdmin && selectedCoach) {
      result = allFeedback.filter(item =>
        item.coaches.some(coach =>
          coach.toLowerCase().trim() === selectedCoach.toLowerCase().trim()
        )
      );
    }
    // Default: filter for current user
    else if (user?.email) {
      result = filterUserFeedback(allFeedback, user.email);
    }

    // Debug: Check years in filtered feedback
    const yearsInFiltered = new Set();
    result.forEach(item => {
      const dateStr = item.submissionDate || item.timestamp || '';
      const yearMatch = dateStr.match(/(\d{4})/);
      if (yearMatch) yearsInFiltered.add(yearMatch[1]);
    });
    console.log('📅 Years in FILTERED feedback:', [...yearsInFiltered].sort(), `(${result.length} items)`);

    return result;
  }, [allFeedback, selectedCoach, isAdmin, user?.email]);

  /**
   * Calculate statistics from feedback - now uses useMemo
   */
  const statistics = useMemo(() => {
    if (filteredFeedback.length === 0) {
      return {
        totalCount: 0,
        thisMonthCount: 0,
        lastMonthCount: 0,
        avgWorkoutRating: 0,
        avgCoachingRating: 0,
        recentFeedback: [],
      };
    }

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

    let thisMonthCount = 0;
    let lastMonthCount = 0;
    let workoutRatingSum = 0;
    let coachingRatingSum = 0;
    let validRatingsCount = 0;

    filteredFeedback.forEach((item) => {
      // Parse timestamp - try to handle various date formats
      try {
        const dateStr = item.timestamp || item.submissionDate || '';
        if (dateStr) {
          // Try parsing as Date object (handles many formats)
          const date = new Date(dateStr);
          if (!isNaN(date.getTime())) {
            const month = date.getMonth();
            const year = date.getFullYear();

            // Count this month
            if (month === currentMonth && year === currentYear) {
              thisMonthCount++;
            }

            // Count last month
            if (month === lastMonth && year === lastMonthYear) {
              lastMonthCount++;
            }
          }
        }
      } catch (e) {
        console.warn('Could not parse date:', item.timestamp || item.submissionDate);
      }

      // Sum ratings (only if valid)
      if (item.workoutRating > 0 && item.coachingRating > 0) {
        workoutRatingSum += item.workoutRating;
        coachingRatingSum += item.coachingRating;
        validRatingsCount++;
      }
    });

    // Calculate averages
    const avgWorkoutRating =
      validRatingsCount > 0 ? (workoutRatingSum / validRatingsCount).toFixed(1) : 0;
    const avgCoachingRating =
      validRatingsCount > 0 ? (coachingRatingSum / validRatingsCount).toFixed(1) : 0;

    // Get recent feedback (last 25), sorted by date (most recent first)
    const recentFeedback = filteredFeedback
      .sort((a, b) => {
        const dateA = new Date(a.timestamp || a.submissionDate || 0);
        const dateB = new Date(b.timestamp || b.submissionDate || 0);
        return dateB - dateA; // Most recent first
      })
      .slice(0, 25);

    return {
      totalCount: filteredFeedback.length,
      thisMonthCount,
      lastMonthCount,
      avgWorkoutRating: parseFloat(avgWorkoutRating),
      avgCoachingRating: parseFloat(avgCoachingRating),
      recentFeedback,
    };
  }, [filteredFeedback]);

  /**
   * Get trend indicator for this month vs last month
   */
  const getTrendIndicator = () => {
    if (statistics.thisMonthCount > statistics.lastMonthCount) {
      return { icon: FiTrendingUp, color: 'text-verdigris', label: 'Stijging' };
    } else if (statistics.thisMonthCount < statistics.lastMonthCount) {
      return { icon: FiTrendingDown, color: 'text-cinnabar', label: 'Daling' };
    } else {
      return { icon: FiMinus, color: 'text-gray-400', label: 'Gelijk' };
    }
  };

  const trend = getTrendIndicator();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cinnabar mx-auto mb-4"></div>
          <p className="text-gray-600 font-body">Loading feedback...</p>
        </div>
      </div>
    );
  }

  // Get display title based on selection
  const getDisplayTitle = () => {
    if (isAdmin && selectedCoach === 'all') return 'ALL COACHING FEEDBACK';
    if (isAdmin && selectedCoach) return `FEEDBACK: ${selectedCoach.toUpperCase()}`;
    return 'MY COACHING FEEDBACK';
  };

  // Empty state if no feedback found
  if (filteredFeedback.length === 0 && !isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-violet-50">
        {/* Header */}
        <div className="bg-white shadow-sm border-b-4 border-cinnabar sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-gray-600 hover:text-cinnabar transition-colors mb-3"
            >
              <FiArrowLeft className="w-5 h-5" />
              <span className="text-sm font-semibold">Back</span>
            </button>
            <div className="flex items-center gap-3">
              <div className="bg-violet-100 p-3 rounded-lg">
                <FiMessageSquare className="w-6 h-6 text-violet-700" />
              </div>
              <div>
                <h1 className="text-2xl font-heading font-bold text-cinnabar">MY COACHING FEEDBACK</h1>
                <p className="text-sm text-gray-600 font-body">Member feedback about your classes</p>
              </div>
            </div>
          </div>
        </div>

        {/* Empty State */}
        <div className="max-w-7xl mx-auto px-4 py-16">
          <div className="card text-center max-w-2xl mx-auto">
            <div className="inline-block bg-gray-100 p-6 rounded-full mb-4">
              <FiMessageSquare className="w-12 h-12 text-gray-400" />
            </div>
            <h2 className="text-xl font-heading font-bold text-gray-900 mb-2">
              No feedback received yet
            </h2>
            <p className="text-gray-600 font-body mb-4">
              No feedback was found for your account. This could mean:
            </p>
            <ul className="text-left text-gray-600 font-body space-y-2 max-w-md mx-auto mb-6">
              <li className="flex items-start gap-2">
                <span className="text-cinnabar mt-1">•</span>
                <span>No feedback forms have been submitted yet</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cinnabar mt-1">•</span>
                <span>Your name in the form doesn't match your email ({user?.email})</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cinnabar mt-1">•</span>
                <span>The "Form Responses 1" sheet needs to be properly configured</span>
              </li>
            </ul>
            <button
              onClick={() => navigate('/')}
              className="btn-primary inline-flex items-center gap-2"
            >
              <FiArrowLeft className="w-5 h-5" />
              <span>Back to Home</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-violet-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b-4 border-cinnabar sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-cinnabar transition-colors mb-3"
          >
            <FiArrowLeft className="w-5 h-5" />
            <span className="text-sm font-semibold">Terug</span>
          </button>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-violet-100 p-3 rounded-lg">
                <FiMessageSquare className="w-6 h-6 text-violet-700" />
              </div>
              <div>
                <h1 className="text-2xl font-heading font-bold text-cinnabar">{getDisplayTitle()}</h1>
                <p className="text-sm text-gray-600 font-body">Member feedback about classes</p>
              </div>
            </div>

            {/* Admin Coach Selector */}
            {isAdmin && coaches.length > 0 && (
              <div className="flex items-center gap-2">
                <FiUsers className="w-5 h-5 text-gray-500" />
                <select
                  value={selectedCoach || ''}
                  onChange={(e) => setSelectedCoach(e.target.value || null)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-cinnabar focus:border-transparent"
                >
                  <option value="">Mijn feedback</option>
                  <option value="all">Alle coaches</option>
                  {coaches.map((coach) => (
                    <option key={coach} value={coach}>
                      {coach}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {/* Total Feedback */}
          <div className="bg-white p-4 rounded-xl shadow-md border-t-4 border-cinnabar">
            <p className="text-xs text-gray-500 font-body mb-1">Total Feedback</p>
            <p className="text-3xl font-heading font-bold text-cinnabar">{statistics.totalCount}</p>
            <p className="text-xs text-gray-500 font-body">responses</p>
          </div>

          {/* This Month */}
          <div className="bg-white p-4 rounded-xl shadow-md border-t-4 border-verdigris">
            <p className="text-xs text-gray-500 font-body mb-1">This Month</p>
            <div className="flex items-center gap-2">
              <p className="text-3xl font-heading font-bold text-verdigris">{statistics.thisMonthCount}</p>
              <trend.icon className={`w-5 h-5 ${trend.color}`} />
            </div>
            <p className="text-xs text-gray-500 font-body">responses</p>
          </div>

          {/* Workout Rating */}
          <div className="bg-white p-4 rounded-xl shadow-md border-t-4 border-jonquil">
            <p className="text-xs text-gray-500 font-body mb-1">Workout Rating</p>
            <div className="flex items-center gap-1">
              <p className="text-3xl font-heading font-bold text-jonquil-600">
                {statistics.avgWorkoutRating > 0 ? statistics.avgWorkoutRating : 'N/A'}
              </p>
              {statistics.avgWorkoutRating > 0 && (
                <span className="text-lg text-gray-500 font-body">/10</span>
              )}
            </div>
            <p className="text-xs text-gray-500 font-body">Average</p>
          </div>

          {/* Coaching Rating */}
          <div className="bg-white p-4 rounded-xl shadow-md border-t-4 border-violet">
            <p className="text-xs text-gray-500 font-body mb-1">Coaching Rating</p>
            <div className="flex items-center gap-1">
              <p className="text-3xl font-heading font-bold text-violet">
                {statistics.avgCoachingRating > 0 ? statistics.avgCoachingRating : 'N/A'}
              </p>
              {statistics.avgCoachingRating > 0 && (
                <span className="text-lg text-gray-500 font-body">/10</span>
              )}
            </div>
            <p className="text-xs text-gray-500 font-body">Average</p>
          </div>
        </div>

        {/* Recent Feedback Section */}
        <div className="card border-l-4 border-violet">
          <div className="flex items-center gap-2 mb-4">
            <FiStar className="w-6 h-6 text-violet" />
            <h2 className="text-xl font-heading font-bold text-gray-900">RECENT FEEDBACK</h2>
          </div>

          {statistics.recentFeedback.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {statistics.recentFeedback.map((item, index) => (
                <div
                  key={index}
                  className="bg-white border-2 border-gray-200 rounded-lg p-4 hover:border-violet hover:shadow-md transition-all"
                >
                  {/* Header with date and ratings */}
                  <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-100">
                    <div>
                      <p className="text-xs text-gray-500 font-body font-semibold">
                        {item.submissionDate || 'Date unknown'}
                      </p>
                      {/* Show coach name when viewing all coaches */}
                      {isAdmin && selectedCoach === 'all' && item.coaches.length > 0 && (
                        <p className="text-xs text-violet font-semibold mt-1">
                          Coach: {item.coaches.join(', ')}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1 bg-jonquil-50 px-2 py-1 rounded">
                        <FiStar className="w-3 h-3 text-jonquil-700" />
                        <span className="text-xs font-bold text-jonquil-900">{item.workoutRating}</span>
                      </span>
                      <span className="flex items-center gap-1 bg-violet-50 px-2 py-1 rounded">
                        <FiAward className="w-3 h-3 text-violet-700" />
                        <span className="text-xs font-bold text-violet-900">{item.coachingRating}</span>
                      </span>
                    </div>
                  </div>

                  {/* Feedback text */}
                  {item.feedbackText && item.feedbackText.trim() ? (
                    <p className="text-sm text-gray-700 font-body leading-relaxed italic">
                      "{item.feedbackText}"
                    </p>
                  ) : (
                    <p className="text-sm text-gray-400 font-body italic">
                      Geen geschreven feedback
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 font-body italic">
              No written feedback received yet
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CoachingFeedback;
