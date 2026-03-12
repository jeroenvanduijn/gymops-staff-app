import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { sheetsService } from '../utils/dummyDataService';
import { FiArrowLeft, FiChevronLeft, FiChevronRight, FiTarget, FiClock, FiTrendingUp } from 'react-icons/fi';

const ADMIN_EMAILS = [
  'jeroen@crossfitleiden.com',
  'rochelle@crossfitleiden.com',
];

// Helper to get current week number
const getWeekNumber = (date) => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
};

// Helper to get weeks in a month
const getWeeksInMonth = (year, month) => {
  const weeks = [];
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  let current = new Date(firstDay);
  while (current <= lastDay) {
    const weekNum = getWeekNumber(current);
    if (!weeks.includes(weekNum)) {
      weeks.push(weekNum);
    }
    current.setDate(current.getDate() + 7);
  }
  return weeks;
};

// Helper to get weeks in a quarter
const getWeeksInQuarter = (year, quarter) => {
  const startMonth = (quarter - 1) * 3;
  let weeks = [];
  for (let m = startMonth; m < startMonth + 3; m++) {
    weeks = [...weeks, ...getWeeksInMonth(year, m)];
  }
  return [...new Set(weeks)];
};

const Billables = () => {
  const navigate = useNavigate();
  const { user, spreadsheetId } = useApp();

  const [isLoading, setIsLoading] = useState(true);
  const [confirmed, setConfirmed] = useState([]);
  const [targets, setTargets] = useState([]);
  const [extras, setExtras] = useState([]);
  const [startBalances, setStartBalances] = useState([]);
  const [coaches, setCoaches] = useState([]);

  // Selected coach (for admin)
  const [selectedCoach, setSelectedCoach] = useState(null);

  // Current week/year for navigation
  const now = new Date();
  const currentWeek = getWeekNumber(now);
  const currentYear = now.getFullYear();
  const [selectedWeek, setSelectedWeek] = useState(currentWeek);
  const [selectedYear, setSelectedYear] = useState(currentYear);

  // Period view
  const [periodView, setPeriodView] = useState('week'); // week, month, quarter, ytd, year

  const isAdmin = ADMIN_EMAILS.includes(user?.email?.toLowerCase());
  const viewingCoach = isAdmin && selectedCoach ? selectedCoach : user?.email;

  // Load data
  useEffect(() => {
    const loadData = async () => {
      console.log('📊 Billables: Loading data...');
      console.log('   spreadsheetId:', spreadsheetId);
      console.log('   user email:', user?.email);
      console.log('   isAdmin:', isAdmin);

      if (!spreadsheetId) {
        console.log('   ❌ No spreadsheetId, aborting');
        return;
      }

      setIsLoading(true);
      try {
        // For admin, load all data and coaches list
        if (isAdmin) {
          console.log('   Loading as admin (all data)...');
          const [confirmedData, targetsData, extrasData, startBalanceData, coachesList] = await Promise.all([
            sheetsService.getBillablesConfirmed(spreadsheetId),
            sheetsService.getBillablesTargets(spreadsheetId),
            sheetsService.getBillablesExtras(spreadsheetId),
            sheetsService.getBillablesStartBalance(spreadsheetId),
            sheetsService.getBillablesCoaches(spreadsheetId),
          ]);
          console.log('   ✅ Confirmed data:', confirmedData.length, 'entries');
          console.log('   ✅ Targets data:', targetsData);
          console.log('   ✅ Extras data:', extrasData.length, 'entries');
          console.log('   ✅ Start balances:', startBalanceData);
          console.log('   ✅ Coaches:', coachesList);

          setConfirmed(confirmedData);
          setTargets(targetsData);
          setExtras(extrasData);
          setStartBalances(startBalanceData);
          setCoaches(coachesList);

          // Set default selected coach if not set
          if (!selectedCoach && coachesList.length > 0) {
            setSelectedCoach(user?.email?.toLowerCase() || coachesList[0]);
          }
        } else {
          // For regular users, only load their own data
          console.log('   Loading as regular user...');
          const [confirmedData, targetsData, extrasData, startBalanceData] = await Promise.all([
            sheetsService.getBillablesConfirmed(spreadsheetId, user?.email),
            sheetsService.getBillablesTargets(spreadsheetId, user?.email),
            sheetsService.getBillablesExtras(spreadsheetId, user?.email),
            sheetsService.getBillablesStartBalance(spreadsheetId, user?.email),
          ]);
          console.log('   ✅ Confirmed data:', confirmedData.length, 'entries');
          console.log('   ✅ Targets data:', targetsData);
          console.log('   ✅ Extras data:', extrasData.length, 'entries');
          console.log('   ✅ Start balances:', startBalanceData);

          setConfirmed(confirmedData);
          setTargets(targetsData);
          setExtras(extrasData);
          setStartBalances(startBalanceData);
        }
      } catch (error) {
        console.error('❌ Error loading billables data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [spreadsheetId, user?.email, isAdmin]);

  // Filter data by selected coach
  const filteredConfirmed = useMemo(() => {
    console.log('🔍 Filtering confirmed data...');
    console.log('   viewingCoach:', viewingCoach);
    console.log('   confirmed entries:', confirmed.length);
    if (confirmed.length > 0) {
      console.log('   Sample emails in data:', [...new Set(confirmed.slice(0, 10).map(c => c.coachEmail))]);
      console.log('   Sample years/weeks:', confirmed.slice(0, 5).map(c => `W${c.week}/${c.year}`));
    }
    if (!viewingCoach) return confirmed;
    const filtered = confirmed.filter(c => c.coachEmail === viewingCoach.toLowerCase());
    console.log('   After filter:', filtered.length, 'entries');
    return filtered;
  }, [confirmed, viewingCoach]);

  const filteredExtras = useMemo(() => {
    if (!viewingCoach) return extras;
    return extras.filter(e => e.coachEmail === viewingCoach.toLowerCase());
  }, [extras, viewingCoach]);

  const coachTarget = useMemo(() => {
    console.log('🎯 Finding target for coach...');
    console.log('   viewingCoach:', viewingCoach);
    console.log('   targets:', targets);
    if (!viewingCoach) return 0;

    // Filter targets for this coach
    const coachTargets = targets.filter(t => t.coachEmail === viewingCoach.toLowerCase());
    console.log('   Coach targets found:', coachTargets.length);

    if (coachTargets.length === 0) return 0;

    // Find the most recent applicable target based on Effective_From date
    // We need to find the target where effectiveFrom <= current date
    const now = new Date();
    const applicableTargets = coachTargets
      .filter(t => {
        if (!t.effectiveFrom) return true; // No date means always applicable
        const effectiveDate = new Date(t.effectiveFrom);
        return effectiveDate <= now;
      })
      .sort((a, b) => {
        // Sort by effectiveFrom descending (most recent first)
        const dateA = a.effectiveFrom ? new Date(a.effectiveFrom) : new Date(0);
        const dateB = b.effectiveFrom ? new Date(b.effectiveFrom) : new Date(0);
        return dateB - dateA;
      });

    const target = applicableTargets[0];
    console.log('   Applicable target (most recent):', target);
    return target?.weeklyTarget || 0;
  }, [targets, viewingCoach]);

  // Get start balance for selected year
  const coachStartBalance = useMemo(() => {
    if (!viewingCoach) return 0;
    const balance = startBalances.find(
      b => b.coachEmail === viewingCoach.toLowerCase() && b.year === selectedYear
    );
    console.log('💰 Start balance for', viewingCoach, 'in', selectedYear, ':', balance?.startBalance || 0);
    return balance?.startBalance || 0;
  }, [startBalances, viewingCoach, selectedYear]);

  // Calculate totals for selected week
  const weekData = useMemo(() => {
    console.log('📅 Calculating week data...');
    console.log('   selectedWeek:', selectedWeek, 'selectedYear:', selectedYear);
    console.log('   filteredConfirmed count:', filteredConfirmed.length);

    const weekConfirmed = filteredConfirmed.filter(c => c.week === selectedWeek && c.year === selectedYear);
    const weekExtras = filteredExtras.filter(e => e.week === selectedWeek && e.year === selectedYear);

    console.log('   weekConfirmed count:', weekConfirmed.length);
    if (weekConfirmed.length > 0) {
      console.log('   First match:', weekConfirmed[0]);
    } else if (filteredConfirmed.length > 0) {
      console.log('   No matches. Available weeks/years:',
        [...new Set(filteredConfirmed.map(c => `W${c.week}/${c.year}`))].slice(0, 10));
    }

    const confirmedHours = weekConfirmed.reduce((sum, c) => sum + c.billableHours, 0);
    const extraHours = weekExtras.reduce((sum, e) => sum + e.extraHours, 0);
    const totalHours = confirmedHours + extraHours;

    console.log('   totalHours:', totalHours);

    return {
      confirmed: weekConfirmed,
      extras: weekExtras,
      confirmedHours,
      extraHours,
      totalHours,
      target: coachTarget,
      percentage: coachTarget > 0 ? Math.round((totalHours / coachTarget) * 100) : 0,
    };
  }, [filteredConfirmed, filteredExtras, selectedWeek, selectedYear, coachTarget]);

  // Calculate period totals
  const periodData = useMemo(() => {
    let weeks = [];
    const currentMonth = now.getMonth();
    const currentQuarter = Math.floor(currentMonth / 3) + 1;

    switch (periodView) {
      case 'week':
        weeks = [selectedWeek];
        break;
      case 'month':
        weeks = getWeeksInMonth(selectedYear, currentMonth);
        break;
      case 'quarter':
        weeks = getWeeksInQuarter(selectedYear, currentQuarter);
        break;
      case 'ytd':
        // All weeks from week 1 to current week
        weeks = Array.from({ length: currentWeek }, (_, i) => i + 1);
        break;
      case 'year':
        weeks = Array.from({ length: 52 }, (_, i) => i + 1);
        break;
      default:
        weeks = [selectedWeek];
    }

    const periodConfirmed = filteredConfirmed.filter(c => weeks.includes(c.week) && c.year === selectedYear);
    const periodExtras = filteredExtras.filter(e => weeks.includes(e.week) && e.year === selectedYear);

    const confirmedHours = periodConfirmed.reduce((sum, c) => sum + c.billableHours, 0);
    const extraHours = periodExtras.reduce((sum, e) => sum + e.extraHours, 0);

    // Include start balance for YTD and Year views
    const includeStartBalance = periodView === 'ytd' || periodView === 'year';
    const startBalanceHours = includeStartBalance ? coachStartBalance : 0;

    const totalHours = confirmedHours + extraHours + startBalanceHours;
    const targetHours = coachTarget * weeks.length;

    return {
      totalHours,
      targetHours,
      startBalanceHours,
      weeks: weeks.length,
      percentage: targetHours > 0 ? Math.round((totalHours / targetHours) * 100) : 0,
    };
  }, [filteredConfirmed, filteredExtras, periodView, selectedWeek, selectedYear, coachTarget, coachStartBalance, currentWeek]);

  // Navigation
  const goToPreviousWeek = () => {
    if (selectedWeek === 1) {
      setSelectedWeek(52);
      setSelectedYear(selectedYear - 1);
    } else {
      setSelectedWeek(selectedWeek - 1);
    }
  };

  const goToNextWeek = () => {
    if (selectedWeek === 52) {
      setSelectedWeek(1);
      setSelectedYear(selectedYear + 1);
    } else {
      setSelectedWeek(selectedWeek + 1);
    }
  };

  // Progress bar color
  const getProgressColor = (percentage) => {
    if (percentage >= 100) return 'bg-verdigris';
    if (percentage >= 75) return 'bg-jonquil';
    return 'bg-cinnabar';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white shadow-sm border-b-4 border-verdigris">
          <div className="max-w-4xl mx-auto px-4 py-4">
            <div className="animate-pulse flex items-center gap-4">
              <div className="w-16 h-4 bg-gray-200 rounded"></div>
              <div className="flex-1"></div>
              <div className="w-24 h-6 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="animate-pulse space-y-4">
            <div className="h-32 bg-gray-200 rounded-xl"></div>
            <div className="h-48 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      {/* Header */}
      <div className="bg-white shadow-sm border-b-4 border-verdigris">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/team-support')}
              className="flex items-center gap-2 text-gray-600 hover:text-verdigris transition-colors"
            >
              <FiArrowLeft className="w-5 h-5" />
              <span className="text-sm font-semibold">Terug</span>
            </button>
            <h1 className="text-xl font-heading font-bold text-gray-900">Billable Uren</h1>
            <div className="w-16"></div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Admin Coach Selector */}
        {isAdmin && coaches.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm p-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Bekijk coach:
            </label>
            <select
              value={selectedCoach || ''}
              onChange={(e) => setSelectedCoach(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-verdigris focus:border-transparent font-body"
            >
              {coaches.map((coach) => (
                <option key={coach} value={coach}>
                  {coach}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Week Navigator */}
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center justify-between">
            <button
              onClick={goToPreviousWeek}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <FiChevronLeft className="w-6 h-6 text-gray-600" />
            </button>
            <div className="text-center">
              <p className="text-2xl font-heading font-bold text-gray-900">
                Week {selectedWeek}
              </p>
              <p className="text-sm text-gray-500">{selectedYear}</p>
            </div>
            <button
              onClick={goToNextWeek}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              disabled={selectedWeek === currentWeek && selectedYear === currentYear}
            >
              <FiChevronRight className={`w-6 h-6 ${selectedWeek === currentWeek && selectedYear === currentYear ? 'text-gray-300' : 'text-gray-600'}`} />
            </button>
          </div>
        </div>

        {/* Week Summary Card */}
        <div className="bg-gradient-to-br from-verdigris to-verdigris-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center gap-2 mb-4">
            <FiClock className="w-5 h-5" />
            <h2 className="font-heading font-bold text-lg">Week {selectedWeek} Overzicht</h2>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center">
              <p className="text-3xl font-heading font-bold">{weekData.totalHours.toFixed(1)}</p>
              <p className="text-sm text-white/80">Actueel</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-heading font-bold">{weekData.target}</p>
              <p className="text-sm text-white/80">Target</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-heading font-bold">{weekData.percentage}%</p>
              <p className="text-sm text-white/80">Score</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="bg-white/20 rounded-full h-4 overflow-hidden">
            <div
              className={`h-full ${weekData.percentage >= 100 ? 'bg-white' : 'bg-white/80'} transition-all duration-500`}
              style={{ width: `${Math.min(weekData.percentage, 100)}%` }}
            />
          </div>

          {/* Breakdown */}
          {weekData.extraHours > 0 && (
            <div className="mt-4 pt-4 border-t border-white/20 text-sm">
              <div className="flex justify-between">
                <span>Bevestigde uren:</span>
                <span>{weekData.confirmedHours.toFixed(1)}u</span>
              </div>
              <div className="flex justify-between">
                <span>Extra uren:</span>
                <span>+{weekData.extraHours.toFixed(1)}u</span>
              </div>
            </div>
          )}
        </div>

        {/* Period View Selector */}
        <div className="bg-white rounded-xl shadow-sm p-4">
          <div className="flex items-center gap-2 mb-3">
            <FiTrendingUp className="w-5 h-5 text-gray-600" />
            <h3 className="font-heading font-bold text-gray-900">Periode Overzicht</h3>
          </div>

          <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
            {['week', 'month', 'quarter', 'ytd', 'year'].map((period) => (
              <button
                key={period}
                onClick={() => setPeriodView(period)}
                className={`px-4 py-2 rounded-lg font-semibold text-sm whitespace-nowrap transition-colors ${
                  periodView === period
                    ? 'bg-verdigris text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {period === 'week' && 'Week'}
                {period === 'month' && 'Maand'}
                {period === 'quarter' && 'Kwartaal'}
                {period === 'ytd' && 'YTD'}
                {period === 'year' && 'Jaar'}
              </button>
            ))}
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-600">
                {periodView === 'week' && `Week ${selectedWeek}`}
                {periodView === 'month' && `Maand (${periodData.weeks} weken)`}
                {periodView === 'quarter' && `Kwartaal (${periodData.weeks} weken)`}
                {periodView === 'ytd' && `Year to Date (${periodData.weeks} weken)`}
                {periodView === 'year' && `Heel jaar (${periodData.weeks} weken)`}
              </span>
              <span className={`font-bold ${periodData.percentage >= 100 ? 'text-verdigris' : periodData.percentage >= 75 ? 'text-jonquil-600' : 'text-cinnabar'}`}>
                {periodData.percentage}%
              </span>
            </div>

            <div className="bg-gray-200 rounded-full h-3 overflow-hidden mb-2">
              <div
                className={`h-full ${getProgressColor(periodData.percentage)} transition-all duration-500`}
                style={{ width: `${Math.min(periodData.percentage, 100)}%` }}
              />
            </div>

            <div className="flex justify-between text-sm text-gray-500">
              <span>{periodData.totalHours.toFixed(1)} uur</span>
              <span>/ {periodData.targetHours} uur target</span>
            </div>

            {/* Show start balance breakdown for YTD/Year */}
            {periodData.startBalanceHours > 0 && (
              <div className="mt-2 pt-2 border-t border-gray-200 text-xs text-gray-500">
                <span>Incl. startbalans: {periodData.startBalanceHours} uur</span>
              </div>
            )}
          </div>
        </div>

        {/* Event Type Breakdown */}
        {weekData.confirmed.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center gap-2 mb-3">
              <FiTarget className="w-5 h-5 text-gray-600" />
              <h3 className="font-heading font-bold text-gray-900">Week {selectedWeek} Details</h3>
            </div>

            <div className="space-y-2">
              {weekData.confirmed
                .sort((a, b) => b.billableHours - a.billableHours)
                .map((item, index) => (
                  <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{item.eventType}</p>
                      <p className="text-xs text-gray-500">{item.eventCount}x</p>
                    </div>
                    <span className="font-bold text-verdigris">{item.billableHours}u</span>
                  </div>
                ))}

              {weekData.extras.map((item, index) => (
                <div key={`extra-${index}`} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0 bg-jonquil-50 -mx-4 px-4">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">Extra: {item.note || 'Handmatig toegevoegd'}</p>
                    <p className="text-xs text-gray-500">Door {item.createdBy}</p>
                  </div>
                  <span className="font-bold text-jonquil-600">+{item.extraHours}u</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No Data Message */}
        {weekData.confirmed.length === 0 && weekData.extras.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center">
            <FiClock className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 font-body">Geen billable uren gevonden voor week {selectedWeek}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Billables;
