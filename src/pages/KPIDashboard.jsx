import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { sheetsService } from '../utils/dummyDataService';
import { FiArrowLeft, FiTrendingUp, FiTrendingDown, FiAlertCircle, FiCheckCircle, FiX, FiUsers, FiDollarSign, FiTarget, FiHeart, FiCalendar, FiHome, FiClock, FiStar } from 'react-icons/fi';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Line } from 'recharts';

// KPI Spreadsheet ID
const KPI_SPREADSHEET_ID = '1M6CATn-StC96BqrWBFf_73Rj2NJCdJFoVbkNE9FhGzA';
// Feedback Spreadsheet ID (from .env)
const FEEDBACK_SPREADSHEET_ID = import.meta.env.VITE_FEEDBACK_SPREADSHEET_ID || KPI_SPREADSHEET_ID;
// Google Reviews Spreadsheet ID
const REVIEWS_SPREADSHEET_ID = '1gwfIv5Qnanftv6_Co21cU49eVDdxTk7EtfY0RXuJ1ls';

const KPIDashboard = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('lastWeek'); // default: afgelopen week
  const [selectedStatusFilter, setSelectedStatusFilter] = useState(null); // null = all, 'good', 'warning', 'danger'
  const [selectedKPI, setSelectedKPI] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Raw data from sheets
  const [salesData, setSalesData] = useState([]);
  const [gmData, setGMData] = useState([]);
  const [ceoData, setCEOData] = useState([]);
  const [feedbackData, setFeedbackData] = useState([]);
  const [lcoachData, setLCoachData] = useState([]);
  const [reviewsData, setReviewsData] = useState([]);

  // User permissions
  const [userPermissions, setUserPermissions] = useState(null);

  // Processed KPIs
  const [kpis, setKPIs] = useState({
    sales: [],
    clientSuccess: [],
    coaching: [],
    finance: [],
    facility: [],
    billable: [],
    marketing: [],
  });

  useEffect(() => {
    loadKPIData();
  }, []);

  useEffect(() => {
    if (salesData.length > 0 || gmData.length > 0 || ceoData.length > 0 || feedbackData.length > 0 || lcoachData.length > 0 || reviewsData.length > 0) {
      processKPIs();
    }
  }, [salesData, gmData, ceoData, feedbackData, lcoachData, reviewsData, selectedFilter, userPermissions]);

  const loadKPIData = async () => {
    setIsLoading(true);
    try {
      console.log('📊 Loading KPI data...');

      // Get user email from localStorage
      const userString = localStorage.getItem('cf_leiden_user');
      let userEmail = null;
      if (userString) {
        try {
          const user = JSON.parse(userString);
          userEmail = user.email;
        } catch (e) {
          console.error('Error parsing user data:', e);
        }
      }

      const [sales, gm, ceo, feedback, lcoach, reviews, permissions] = await Promise.all([
        sheetsService.getKPISalesData(KPI_SPREADSHEET_ID),
        sheetsService.getKPIGMData(KPI_SPREADSHEET_ID),
        sheetsService.getKPICEOData(KPI_SPREADSHEET_ID),
        sheetsService.getCoachingFeedback(FEEDBACK_SPREADSHEET_ID).catch(err => {
          console.error('⚠️ Failed to load feedback, continuing without it:', err);
          return []; // Return empty array if feedback fails to load
        }),
        sheetsService.getKPILCoachData(KPI_SPREADSHEET_ID).catch(err => {
          console.error('⚠️ Failed to load billable hours data, continuing without it:', err);
          return []; // Return empty array if lcoach data fails to load
        }),
        sheetsService.getGoogleReviews(REVIEWS_SPREADSHEET_ID).catch(err => {
          console.error('⚠️ Failed to load Google Reviews data, continuing without it:', err);
          return []; // Return empty array if reviews data fails to load
        }),
        userEmail ? sheetsService.getUserPermissions(KPI_SPREADSHEET_ID, userEmail) : null,
      ]);

      console.log('✅ KPI Data loaded:', { sales: sales.length, gm: gm.length, ceo: ceo.length, feedback: feedback.length, lcoach: lcoach.length, reviews: reviews.length });
      console.log('📊 CEO Data sample:', ceo.slice(0, 3));
      console.log('📊 CEO Data months:', ceo.map(d => `${d.maand} ${d.jaar}`));
      console.log('📊 Feedback Data sample:', feedback.slice(0, 3));
      console.log('📊 LCoach Data sample:', lcoach.slice(0, 3));
      console.log('📊 Reviews Data sample:', reviews.slice(0, 3));

      if (feedback.length === 0) {
        console.warn('⚠️ No feedback data loaded - feedback KPIs will not be displayed');
      }

      if (lcoach.length === 0) {
        console.warn('⚠️ No billable hours data loaded - billable KPIs will not be displayed');
      }

      if (reviews.length === 0) {
        console.warn('⚠️ No Google Reviews data loaded - review KPIs will not be displayed');
      }

      setSalesData(sales);
      setGMData(gm);
      setCEOData(ceo);
      setFeedbackData(feedback);
      setLCoachData(lcoach);
      setReviewsData(reviews);
      setUserPermissions(permissions);
    } catch (error) {
      console.error('❌ Error loading KPI data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Get last week's data (week that just ended)
  const getLastWeekData = () => {
    const now = new Date();
    const currentYear = now.getFullYear();

    // Get week number of last week
    const lastWeek = getWeekNumber(new Date(now - 7 * 24 * 60 * 60 * 1000));

    return {
      sales: salesData.find(d => d.week === lastWeek) || null,
      gm: gmData.find(d => d.week === lastWeek && d.jaar === currentYear) || null,
    };
  };

  // Get data for specific month
  const getMonthData = (monthIndex) => {
    const now = new Date();
    const currentYear = now.getFullYear();

    // For weekly data: get all weeks where Monday falls in this month
    const weeksInMonth = [];
    salesData.forEach(d => {
      const date = parseDate(d.date);
      if (date && date.getMonth() === monthIndex && date.getFullYear() === currentYear) {
        weeksInMonth.push(d.week);
      }
    });

    // Sum weekly data for this month (totals for actual values, average for targets)
    const salesInMonth = salesData.filter(d => weeksInMonth.includes(d.week));
    const gmInMonth = gmData.filter(d => weeksInMonth.includes(d.week) && d.jaar === currentYear);

    return {
      sales: sumSalesData(salesInMonth), // Sum totals for monthly data
      gm: processGMDataForPeriod(gmInMonth), // Use period processing: SUM for growth, LAST for counts
    };
  };

  // Get YTD (Year To Date) data - sum for sales, period processing for GM
  const getYTDData = () => {
    const now = new Date();
    const currentYear = now.getFullYear();

    // Determine last complete month
    // If we're in first 3 days of month, use month before previous
    // Otherwise use previous month
    let lastCompleteMonth = now.getMonth() - 1;
    if (now.getDate() <= 3) {
      lastCompleteMonth = now.getMonth() - 2;
    }

    // If negative, we're in January/February, use December of previous year
    if (lastCompleteMonth < 0) {
      return getLastWeekData(); // Fallback to last week
    }

    // For weekly data: get all weeks from January to last complete month
    const weeksInYTD = [];
    salesData.forEach(d => {
      const date = parseDate(d.date);
      if (date && date.getFullYear() === currentYear && date.getMonth() <= lastCompleteMonth) {
        weeksInYTD.push(d.week);
      }
    });

    // Sum sales data (totals), period processing for GM (SUM for growth, LAST for counts)
    const salesYTD = salesData.filter(d => weeksInYTD.includes(d.week));
    const gmYTD = gmData.filter(d => weeksInYTD.includes(d.week) && d.jaar === currentYear);

    return {
      sales: sumSalesData(salesYTD),
      gm: processGMDataForPeriod(gmYTD), // Use period processing: SUM for growth, LAST for counts
    };
  };

  // Helper: parse date string
  const parseDate = (dateStr) => {
    try {
      // Try parsing DD-MM-YYYY or other formats
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        return new Date(parts[2], parts[1] - 1, parts[0]);
      }
      return new Date(dateStr);
    } catch {
      return null;
    }
  };

  // Helper: get ISO week number
  const getWeekNumber = (date) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  };

  // Helper: average data
  const averageData = (dataArray) => {
    if (dataArray.length === 0) return null;

    const result = {};
    const keys = Object.keys(dataArray[0]);

    keys.forEach(key => {
      if (typeof dataArray[0][key] === 'number') {
        result[key] = dataArray.reduce((sum, d) => sum + (d[key] || 0), 0) / dataArray.length;
      } else {
        result[key] = dataArray[0][key];
      }
    });

    return result;
  };

  // Helper: sum sales data (for YTD and monthly totals)
  // Sum actual values, but average targets (they should stay the same)
  const sumSalesData = (dataArray) => {
    if (dataArray.length === 0) return null;

    const result = {};
    const keys = Object.keys(dataArray[0]);

    keys.forEach(key => {
      if (typeof dataArray[0][key] === 'number') {
        // Average targets, sum actual values
        if (key.startsWith('target')) {
          result[key] = dataArray.reduce((sum, d) => sum + (d[key] || 0), 0) / dataArray.length;
        } else {
          result[key] = dataArray.reduce((sum, d) => sum + (d[key] || 0), 0);
        }
      } else {
        result[key] = dataArray[0][key];
      }
    });

    return result;
  };

  // Helper: average GM data, excluding zero weeks for retentie
  // NOTE: This is now only used for lastWeek data
  const averageGMData = (dataArray) => {
    if (dataArray.length === 0) return null;

    const result = {};
    const keys = Object.keys(dataArray[0]);

    keys.forEach(key => {
      if (key === 'retentiePercentage') {
        // For retentie percentage, only average weeks where retentieNieuw > 0
        const validWeeks = dataArray.filter(d => (d.retentieNieuw || 0) > 0);
        if (validWeeks.length > 0) {
          result[key] = validWeeks.reduce((sum, d) => sum + (d[key] || 0), 0) / validWeeks.length;
        } else {
          result[key] = 0;
        }
      } else if (typeof dataArray[0][key] === 'number') {
        result[key] = dataArray.reduce((sum, d) => sum + (d[key] || 0), 0) / dataArray.length;
      } else {
        result[key] = dataArray[0][key];
      }
    });

    return result;
  };

  // Helper: process GM data with appropriate aggregation per field for monthly/YTD periods
  // - nettoOntwikkeling: SUM (want to see total growth)
  // - membership counts: LAST value (want to see most recent count)
  // - percentages: AVERAGE
  const processGMDataForPeriod = (dataArray) => {
    if (dataArray.length === 0) return null;

    // Fields that should be summed
    const sumFields = ['nettoOntwikkeling', 'goalReviews'];

    // Fields where we want the last (most recent) value
    const lastValueFields = ['getShredded', 'unlock', 'teen', 'kickstarters', 'resterende'];

    // Sort by week to ensure we get the correct "last" value
    const sortedData = [...dataArray].sort((a, b) => a.week - b.week);
    const lastEntry = sortedData[sortedData.length - 1];

    const result = {};
    const keys = Object.keys(dataArray[0]);

    keys.forEach(key => {
      if (sumFields.includes(key)) {
        // Sum these fields
        result[key] = dataArray.reduce((sum, d) => sum + (d[key] || 0), 0);
      } else if (lastValueFields.includes(key)) {
        // Use the last (most recent) value
        result[key] = lastEntry[key] || 0;
      } else if (key === 'retentiePercentage') {
        // For retentie percentage, only average weeks where retentieNieuw > 0
        const validWeeks = dataArray.filter(d => (d.retentieNieuw || 0) > 0);
        if (validWeeks.length > 0) {
          result[key] = validWeeks.reduce((sum, d) => sum + (d[key] || 0), 0) / validWeeks.length;
        } else {
          result[key] = 0;
        }
      } else if (typeof dataArray[0][key] === 'number') {
        // Average other numeric fields (like bezettingPercentage)
        result[key] = dataArray.reduce((sum, d) => sum + (d[key] || 0), 0) / dataArray.length;
      } else {
        // Non-numeric fields: use first value
        result[key] = dataArray[0][key];
      }
    });

    return result;
  };

  // Helper: Filter feedback data by period
  const getFilteredFeedback = () => {
    try {
      console.log('🔍 Filtering feedback, total items:', feedbackData.length);
      console.log('🔍 Selected filter:', selectedFilter);

      if (!feedbackData || feedbackData.length === 0) {
        console.log('⚠️ No feedback data available');
        return [];
      }

      const now = new Date();
      const currentYear = now.getFullYear();

      if (selectedFilter === 'lastWeek') {
      // Last 7 days
      const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
      return feedbackData.filter(f => {
        const feedbackDate = parseFeedbackDate(f.submissionDate);
        return feedbackDate && feedbackDate >= sevenDaysAgo;
      });
    } else if (selectedFilter === 'ytd') {
      // Year to date (up to last complete month)
      let lastCompleteMonth = now.getMonth() - 1;
      if (now.getDate() <= 3) {
        lastCompleteMonth = now.getMonth() - 2;
      }
      return feedbackData.filter(f => {
        const feedbackDate = parseFeedbackDate(f.submissionDate);
        return feedbackDate &&
               feedbackDate.getFullYear() === currentYear &&
               feedbackDate.getMonth() <= lastCompleteMonth;
      });
    } else if (selectedFilter.startsWith('month-')) {
      // Specific month
      const monthIndex = parseInt(selectedFilter.split('-')[1]);
      return feedbackData.filter(f => {
        const feedbackDate = parseFeedbackDate(f.submissionDate);
        return feedbackDate &&
               feedbackDate.getFullYear() === currentYear &&
               feedbackDate.getMonth() === monthIndex;
      });
    }

    return feedbackData;
    } catch (error) {
      console.error('❌ Error filtering feedback:', error);
      return [];
    }
  };

  // Helper: Parse feedback submission date
  const parseFeedbackDate = (dateStr) => {
    try {
      // Try various date formats
      // Format could be: "2025-11-04 10:30:00", "4-11-2025", "4/11/2025", etc
      if (!dateStr) return null;

      // Try parsing as ISO date first
      const isoDate = new Date(dateStr);
      if (!isNaN(isoDate.getTime())) {
        return isoDate;
      }

      // Try DD-MM-YYYY format
      const parts = dateStr.split(/[-/\s]/);
      if (parts.length >= 3) {
        const day = parseInt(parts[0]);
        const month = parseInt(parts[1]) - 1;
        const year = parseInt(parts[2]);
        if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
          return new Date(year, month, day);
        }
      }

      return null;
    } catch {
      return null;
    }
  };

  // Helper: Calculate average rating from feedback array
  const calculateAverageRating = (feedbackArray, ratingField) => {
    if (feedbackArray.length === 0) return 0;
    const sum = feedbackArray.reduce((acc, f) => acc + (f[ratingField] || 0), 0);
    return parseFloat((sum / feedbackArray.length).toFixed(1));
  };

  // Calculate feedback year trend
  const calculateFeedbackYearTrend = (ratingField, coachName = null) => {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();

    // Group feedback by month
    const monthlyData = Array(12).fill(null).map((_, i) => ({
      month: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dec'][i],
      ratings: [],
    }));

    feedbackData.forEach(f => {
      const feedbackDate = parseFeedbackDate(f.submissionDate);
      if (feedbackDate && feedbackDate.getFullYear() === currentYear) {
        const monthIndex = feedbackDate.getMonth();

        // If coachName provided, only include feedback for that coach
        if (coachName) {
          const hasCoach = f.coaches && f.coaches.some(coach =>
            coach.toLowerCase().includes(coachName.split(' ')[0].toLowerCase())
          );
          if (hasCoach && f[ratingField]) {
            monthlyData[monthIndex].ratings.push(f[ratingField]);
          }
        } else {
          // Include all feedback
          if (f[ratingField]) {
            monthlyData[monthIndex].ratings.push(f[ratingField]);
          }
        }
      }
    });

    // Calculate averages and filter to YTD only
    const processed = monthlyData
      .map(m => ({
        month: m.month,
        value: m.ratings.length > 0
          ? parseFloat((m.ratings.reduce((sum, r) => sum + r, 0) / m.ratings.length).toFixed(1))
          : 0,
        target: 9.0,
      }))
      .slice(0, currentMonth + 1); // Only months up to current month

    // Add trendline
    return calculateTrendline(processed);
  };

  // Calculate Google Reviews year trend (count per month)
  const calculateGoogleReviewsYearTrend = () => {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();

    const monthlyData = Array(12).fill(null).map((_, i) => ({
      month: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dec'][i],
      count: 0,
    }));

    // Parse review date helper (DD/MM/YYYY)
    const parseReviewDate = (dateStr) => {
      try {
        const parts = dateStr.split('/');
        if (parts.length === 3) {
          return new Date(parts[2], parts[1] - 1, parts[0]);
        }
        return null;
      } catch {
        return null;
      }
    };

    reviewsData.forEach(r => {
      const reviewDate = parseReviewDate(r.datum);
      if (reviewDate && reviewDate.getFullYear() === currentYear) {
        const monthIndex = reviewDate.getMonth();
        monthlyData[monthIndex].count++;
      }
    });

    const targetPerMonth = Math.round(4.33 * 5); // ~5 reviews per week

    const processed = monthlyData
      .map(m => ({
        month: m.month,
        value: m.count,
        target: targetPerMonth,
      }))
      .slice(0, currentMonth + 1);

    return calculateTrendline(processed);
  };

  // Calculate feedback count year trend (number of submissions per month)
  const calculateFeedbackCountYearTrend = (coachName = null) => {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();

    // Group feedback by month
    const monthlyData = Array(12).fill(null).map((_, i) => ({
      month: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dec'][i],
      count: 0,
    }));

    feedbackData.forEach(f => {
      const feedbackDate = parseFeedbackDate(f.submissionDate);
      if (feedbackDate && feedbackDate.getFullYear() === currentYear) {
        const monthIndex = feedbackDate.getMonth();

        // If coachName provided, only count feedback for that coach
        if (coachName) {
          const hasCoach = f.coaches && f.coaches.some(coach =>
            coach.toLowerCase().includes(coachName.split(' ')[0].toLowerCase())
          );
          if (hasCoach) {
            monthlyData[monthIndex].count++;
          }
        } else {
          monthlyData[monthIndex].count++;
        }
      }
    });

    // Calculate target based on weeks per month (~4.33 weeks/month)
    const targetPerMonth = coachName ? Math.round(4.33 * 5) : Math.round(4.33 * 30);

    const processed = monthlyData
      .map(m => ({
        month: m.month,
        value: m.count,
        target: targetPerMonth,
      }))
      .slice(0, currentMonth + 1); // Only months up to current month

    // Add trendline
    return calculateTrendline(processed);
  };

  // Process KPIs based on filter
  const processKPIs = () => {
    let filteredData;

    if (selectedFilter === 'lastWeek') {
      filteredData = getLastWeekData();
    } else if (selectedFilter === 'ytd') {
      filteredData = getYTDData();
    } else if (selectedFilter.startsWith('month-')) {
      const monthIndex = parseInt(selectedFilter.split('-')[1]);
      filteredData = getMonthData(monthIndex);
    } else {
      filteredData = getLastWeekData(); // default
    }

    const { sales, gm } = filteredData;

    // Calculate Sales KPIs
    const salesKPIs = [];
    if (sales) {
      salesKPIs.push({
        name: 'Nieuwe Leads',
        permissionKey: 'sales_leads',
        value: Math.round(sales.leads),
        target: `≥ ${sales.targetLeads}`,
        unit: 'leads',
        status: sales.leads >= sales.targetLeads ? 'good' : 'warning',
        responsible: 'Marketing Lead',
        yearData: calculateYearTrend(salesData, 'leads', 'targetLeads'),
      });

      salesKPIs.push({
        name: 'Intakes',
        permissionKey: 'sales_intakes',
        value: Math.round(sales.intakes),
        target: `≥ ${sales.targetIntakes}`,
        unit: 'intakes',
        status: sales.intakes >= sales.targetIntakes ? 'good' : 'warning',
        responsible: 'Sales Lead',
        yearData: calculateYearTrend(salesData, 'intakes', 'targetIntakes'),
      });

      // Calculate show rate: (show aantal / intakes) × 100
      const showRate = sales.intakes > 0
        ? Math.round((sales.showAantal / sales.intakes) * 100)
        : 0;

      salesKPIs.push({
        name: 'Show Rate',
        permissionKey: 'sales_showrate',
        value: showRate,
        target: `≥ ${sales.targetShowRate}%`,
        unit: '%',
        status: showRate >= sales.targetShowRate ? 'good' : 'warning',
        responsible: 'Sales Lead',
        yearData: calculateShowRateYearTrend(salesData),
      });

      // Calculate Won percentages
      const wonPercentageShowed = sales.showAantal > 0
        ? Math.round((sales.won / sales.showAantal) * 100)
        : 0;
      const wonPercentageLeads = sales.leads > 0
        ? Math.round((sales.won / sales.leads) * 100)
        : 0;

      salesKPIs.push({
        name: 'Won (Conversie)',
        permissionKey: 'sales_won',
        value: Math.round(sales.won),
        target: `≥ ${sales.targetWon}`,
        unit: 'won',
        status: sales.won >= sales.targetWon ? 'good' : 'warning',
        responsible: 'Sales Lead',
        yearData: calculateYearTrend(salesData, 'won', 'targetWon'),
        // Extra metrics for Won
        showExtraMetrics: true,
        wonPercentageShowed: wonPercentageShowed,
        wonPercentageLeads: wonPercentageLeads,
      });
    }

    // Calculate Client Success KPIs
    const clientSuccessKPIs = [];
    if (gm) {
      clientSuccessKPIs.push({
        name: 'Retentie 90 dagen',
        permissionKey: 'cs_retentie',
        value: gm.retentiePercentage.toFixed(1),
        target: '≥ 90%',
        unit: '%',
        status: gm.retentiePercentage >= 90 ? 'good' : 'warning',
        responsible: 'Client Success Manager',
        yearData: calculateYearTrend(gmData, 'retentiePercentage', null, 90),
      });

      // Membership KPIs
      const totaalLeden = gm.getShredded + gm.unlock + gm.teen + gm.kickstarters + gm.resterende;

      clientSuccessKPIs.push({
        name: 'Totaal Leden',
        permissionKey: 'cs_totaal_leden',
        value: Math.round(totaalLeden),
        target: '≥ 475',
        unit: 'leden',
        status: totaalLeden >= 475 ? 'good' : 'warning',
        responsible: 'General Manager',
        yearData: calculateMembershipTotalYearTrend(gmData),
      });

      clientSuccessKPIs.push({
        name: 'Get Shredded Leden',
        permissionKey: 'cs_get_shredded',
        value: Math.round(gm.getShredded),
        target: '≥ 25',
        unit: 'leden',
        status: gm.getShredded >= 25 ? 'good' : 'warning',
        responsible: 'Client Success Manager',
        yearData: calculateMembershipYearTrend(gmData, 'getShredded', 25),
      });

      clientSuccessKPIs.push({
        name: 'Unlock Leden',
        permissionKey: 'cs_unlock',
        value: Math.round(gm.unlock),
        target: '≥ 12',
        unit: 'leden',
        status: gm.unlock >= 12 ? 'good' : 'warning',
        responsible: 'Client Success Manager',
        yearData: calculateMembershipYearTrend(gmData, 'unlock', 12),
      });

      clientSuccessKPIs.push({
        name: 'Teen Leden',
        permissionKey: 'cs_teen',
        value: Math.round(gm.teen),
        target: '≥ 20',
        unit: 'leden',
        status: gm.teen >= 20 ? 'good' : 'warning',
        responsible: 'Client Success Manager',
        yearData: calculateMembershipYearTrend(gmData, 'teen', 20),
      });

      clientSuccessKPIs.push({
        name: 'Kickstarters',
        permissionKey: 'cs_kickstarters',
        value: Math.round(gm.kickstarters),
        target: '≥ 10',
        unit: 'leden',
        status: gm.kickstarters >= 10 ? 'good' : 'warning',
        responsible: 'Client Success Manager',
        yearData: calculateMembershipYearTrend(gmData, 'kickstarters', 10),
      });
    }

    // Add Goal Reviews KPI (sum goal reviews for the period)
    if (gmData.length > 0) {
      const currentYear = new Date().getFullYear();
      let totalGoalReviews = 0;
      let targetGoalReviews = 0;

      if (selectedFilter === 'lastWeek') {
        const lastWeek = getWeekNumber(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000));
        const weekData = gmData.find(d => d.week === lastWeek && d.jaar === currentYear);
        if (weekData) {
          totalGoalReviews = weekData.goalReviews || 0;
          targetGoalReviews = 10; // 10 per week
        }
      } else if (selectedFilter === 'ytd') {
        const now = new Date();
        let lastCompleteMonth = now.getMonth() - 1;
        if (now.getDate() <= 3) {
          lastCompleteMonth = now.getMonth() - 2;
        }

        const ytdWeeks = gmData.filter(d => {
          const weekDate = parseDate(d.startDatum);
          return weekDate &&
                 d.jaar === currentYear &&
                 weekDate.getMonth() <= lastCompleteMonth;
        });

        totalGoalReviews = ytdWeeks.reduce((sum, d) => sum + (d.goalReviews || 0), 0);
        targetGoalReviews = ytdWeeks.length * 10; // 10 per week
      } else if (selectedFilter.startsWith('month-')) {
        const monthIndex = parseInt(selectedFilter.split('-')[1]);
        const monthWeeks = gmData.filter(d => {
          const weekDate = parseDate(d.startDatum);
          return weekDate &&
                 d.jaar === currentYear &&
                 weekDate.getMonth() === monthIndex;
        });

        totalGoalReviews = monthWeeks.reduce((sum, d) => sum + (d.goalReviews || 0), 0);
        targetGoalReviews = monthWeeks.length * 10; // 10 per week
      }

      if (targetGoalReviews > 0) {
        clientSuccessKPIs.push({
          name: 'Goal Reviews',
          permissionKey: 'cs_goal_reviews',
          value: totalGoalReviews,
          target: `≥ ${targetGoalReviews}`,
          unit: 'reviews',
          status: totalGoalReviews >= targetGoalReviews ? 'good' : 'warning',
          responsible: 'Client Success Manager',
          yearData: calculateYearTrend(gmData, 'goalReviews', null, 10),
        });
      }
    }

    // Calculate Coaching KPIs
    const coachingKPIs = [];
    if (gm) {
      coachingKPIs.push({
        name: 'Lesbezetting',
        permissionKey: 'coaching_bezetting',
        value: gm.bezettingPercentage.toFixed(1),
        target: '≥ 80%',
        unit: '%',
        status: gm.bezettingPercentage >= 80 ? 'good' : 'warning',
        responsible: 'Head Coach',
        yearData: calculateYearTrend(gmData, 'bezettingPercentage', null, 80),
      });
    }

    // Add feedback-based coaching KPIs
    const filteredFeedback = getFilteredFeedback();
    console.log('📊 Filtered feedback:', filteredFeedback.length, 'items');
    console.log('📊 Sample filtered feedback:', filteredFeedback.slice(0, 2));

    if (filteredFeedback.length > 0) {
      // Overall Workout Rating
      const overallWorkoutRating = calculateAverageRating(filteredFeedback, 'workoutRating');
      coachingKPIs.push({
        name: 'Overall Workout Rating',
        permissionKey: 'coaching_workout',
        value: overallWorkoutRating,
        target: '≥ 9.0',
        unit: '',
        status: overallWorkoutRating >= 9.0 ? 'good' : 'warning',
        responsible: 'Head Coach',
        yearData: calculateFeedbackYearTrend('workoutRating'),
      });

      // Coach-Specific Workout Rating (for logged-in user)
      const userString = localStorage.getItem('cf_leiden_user');
      if (userString) {
        try {
          const user = JSON.parse(userString);
          const userName = user.name;

          // Filter feedback where this coach is in the coaches array
          const userFeedback = filteredFeedback.filter(f =>
            f.coaches && f.coaches.some(coach =>
              coach.toLowerCase().includes(userName.split(' ')[0].toLowerCase())
            )
          );

          if (userFeedback.length > 0) {
            const userWorkoutRating = calculateAverageRating(userFeedback, 'workoutRating');
            coachingKPIs.push({
              name: 'Jouw Workout Rating',
              permissionKey: 'coaching_workout_personal',
              value: userWorkoutRating,
              target: '≥ 9.0',
              unit: '',
              status: userWorkoutRating >= 9.0 ? 'good' : 'warning',
              responsible: userName,
              yearData: calculateFeedbackYearTrend('workoutRating', userName),
            });
          }
        } catch (e) {
          console.error('Error parsing user data for coach-specific rating:', e);
        }
      }

      // Overall Coaching Rating
      const overallCoachingRating = calculateAverageRating(filteredFeedback, 'coachingRating');
      coachingKPIs.push({
        name: 'Overall Coaching Rating',
        permissionKey: 'coaching_rating',
        value: overallCoachingRating,
        target: '≥ 9.0',
        unit: '',
        status: overallCoachingRating >= 9.0 ? 'good' : 'warning',
        responsible: 'Head Coach',
        yearData: calculateFeedbackYearTrend('coachingRating'),
      });

      // Coach-Specific Coaching Rating (for logged-in user)
      if (userString) {
        try {
          const user = JSON.parse(userString);
          const userName = user.name;

          const userFeedback = filteredFeedback.filter(f =>
            f.coaches && f.coaches.some(coach =>
              coach.toLowerCase().includes(userName.split(' ')[0].toLowerCase())
            )
          );

          if (userFeedback.length > 0) {
            const userCoachingRating = calculateAverageRating(userFeedback, 'coachingRating');
            coachingKPIs.push({
              name: 'Jouw Coaching Rating',
              permissionKey: 'coaching_rating_personal',
              value: userCoachingRating,
              target: '≥ 9.0',
              unit: '',
              status: userCoachingRating >= 9.0 ? 'good' : 'warning',
              responsible: userName,
              yearData: calculateFeedbackYearTrend('coachingRating', userName),
            });
          }
        } catch (e) {
          console.error('Error parsing user data for coach-specific coaching rating:', e);
        }
      }

      // Tablet Feedback Submissions - Overall
      const totalSubmissions = filteredFeedback.length;
      let submissionsTarget = 30; // 30 per week default

      // Calculate target based on period
      if (selectedFilter === 'ytd') {
        const now = new Date();
        let lastCompleteMonth = now.getMonth() - 1;
        if (now.getDate() <= 3) {
          lastCompleteMonth = now.getMonth() - 2;
        }
        // Rough estimate: weeks in YTD period
        const weeksInYTD = Math.max(1, Math.floor((lastCompleteMonth + 1) * 4.33));
        submissionsTarget = weeksInYTD * 30;
      } else if (selectedFilter.startsWith('month-')) {
        // Assume roughly 4 weeks per month
        submissionsTarget = 4 * 30;
      }

      let submissionsStatus = 'danger';
      if (totalSubmissions > 30 || (submissionsTarget > 30 && totalSubmissions >= submissionsTarget)) {
        submissionsStatus = 'good';
      } else if (totalSubmissions >= 20) {
        submissionsStatus = 'warning';
      }

      coachingKPIs.push({
        name: 'Tablet Feedback Submissions',
        permissionKey: 'coaching_feedback_submissions',
        value: totalSubmissions,
        target: `≥ ${submissionsTarget}`,
        unit: 'submissions',
        status: submissionsStatus,
        responsible: 'Head Coach',
        // Simple trend: count submissions per month
        yearData: calculateFeedbackCountYearTrend(),
      });

      // Tablet Feedback Submissions - Per Coach
      // Reuse userString from above (already declared at line 712)
      if (userString) {
        try {
          const user = JSON.parse(userString);
          const userName = user.name;

          const userFeedback = filteredFeedback.filter(f =>
            f.coaches && f.coaches.some(coach =>
              coach.toLowerCase().includes(userName.split(' ')[0].toLowerCase())
            )
          );

          const userSubmissions = userFeedback.length;
          let userTarget = 5; // 5 per week

          // Calculate target based on period
          if (selectedFilter === 'ytd') {
            const now = new Date();
            let lastCompleteMonth = now.getMonth() - 1;
            if (now.getDate() <= 3) {
              lastCompleteMonth = now.getMonth() - 2;
            }
            const weeksInYTD = Math.max(1, Math.floor((lastCompleteMonth + 1) * 4.33));
            userTarget = weeksInYTD * 5;
          } else if (selectedFilter.startsWith('month-')) {
            userTarget = 4 * 5; // ~4 weeks per month
          }

          let userSubmissionsStatus = 'danger';
          if (userSubmissions >= 5 || (userTarget > 5 && userSubmissions >= userTarget)) {
            userSubmissionsStatus = 'good';
          } else if (userSubmissions >= 1) {
            userSubmissionsStatus = 'warning';
          }

          coachingKPIs.push({
            name: 'Jouw Feedback Submissions',
            permissionKey: 'coaching_feedback_submissions_personal',
            value: userSubmissions,
            target: `≥ ${userTarget}`,
            unit: 'submissions',
            status: userSubmissionsStatus,
            responsible: userName,
            yearData: calculateFeedbackCountYearTrend(userName),
          });
        } catch (e) {
          console.error('Error parsing user data for personal feedback submissions:', e);
        }
      }
    }

    // Calculate Facility KPIs
    const facilityKPIs = [];
    if (filteredFeedback.length > 0) {
      const cleanlinessRating = calculateAverageRating(filteredFeedback, 'cleanlinessRating');
      facilityKPIs.push({
        name: 'Facility Cleanliness',
        permissionKey: 'facility_cleanliness',
        value: cleanlinessRating,
        target: '≥ 9.0',
        unit: '',
        status: cleanlinessRating >= 9.0 ? 'good' : 'warning',
        responsible: 'Facility Manager',
        yearData: calculateFeedbackYearTrend('cleanlinessRating'),
      });
    }

    // Calculate Finance KPIs (monthly data)
    const financeKPIs = [];

    // For filters: use selected month, YTD average, or latest available month
    let financeData = null;

    if (selectedFilter.startsWith('month-')) {
      // Specific month filter
      const monthIndex = parseInt(selectedFilter.split('-')[1]);
      const currentYear = new Date().getFullYear();
      financeData = ceoData.find(d =>
        d.jaar === currentYear && getMonthIndex(d.maand) === monthIndex
      );
    } else if (selectedFilter === 'ytd') {
      // YTD: calculate average of all months from Jan to last complete month
      const currentYear = new Date().getFullYear();
      const now = new Date();
      let lastCompleteMonth = now.getMonth() - 1;
      if (now.getDate() <= 3) {
        lastCompleteMonth = now.getMonth() - 2;
      }

      const ytdMonths = ceoData.filter(d => {
        const monthIdx = getMonthIndex(d.maand);
        return d.jaar === currentYear && monthIdx >= 0 && monthIdx <= lastCompleteMonth;
      });

      if (ytdMonths.length > 0) {
        // Calculate average of all YTD months
        financeData = {
          maand: 'YTD Average',
          jaar: currentYear,
          omzet: ytdMonths.reduce((sum, d) => sum + d.omzet, 0) / ytdMonths.length,
          omzetDoel: ytdMonths.reduce((sum, d) => sum + d.omzetDoel, 0) / ytdMonths.length,
          ebitdaMarge: ytdMonths.reduce((sum, d) => sum + d.ebitdaMarge, 0) / ytdMonths.length,
          ebitdaDoel: ytdMonths.reduce((sum, d) => sum + d.ebitdaDoel, 0) / ytdMonths.length,
        };
      }
    } else {
      // For "Afgelopen Week" or default: use latest available month
      const currentYear = new Date().getFullYear();
      const yearData = ceoData.filter(d => d.jaar === currentYear);

      if (yearData.length > 0) {
        // Sort by month index and get the latest
        financeData = yearData.reduce((latest, current) => {
          const latestMonth = getMonthIndex(latest.maand);
          const currentMonth = getMonthIndex(current.maand);
          return currentMonth > latestMonth ? current : latest;
        });
      }
    }

    console.log('📊 Finance data found:', financeData);
    console.log('📊 CEO Data:', ceoData);
    console.log('📊 Selected filter:', selectedFilter);
    console.log('📊 Current year:', new Date().getFullYear());

    if (financeData) {
      const omzetPercentage = financeData.omzetDoel > 0
        ? parseFloat(((financeData.omzet / financeData.omzetDoel) * 100).toFixed(1))
        : 0;

      console.log('💰 Omzet calculation:', {
        omzet: financeData.omzet,
        omzetDoel: financeData.omzetDoel,
        percentage: omzetPercentage
      });

      financeKPIs.push({
        name: 'Omzet vs Budget',
        permissionKey: 'finance_omzet',
        value: omzetPercentage,
        target: '≥ 100%',
        unit: '%',
        status: omzetPercentage >= 100 ? 'good' : 'warning',
        responsible: 'Finance Manager',
        yearData: calculateFinanceYearTrend(ceoData, 'omzet', 'omzetDoel'),
        // Extra data for detail view
        actualValue: financeData.omzet,
        targetValue: financeData.omzetDoel,
        showAbsoluteValues: true,
        valueUnit: '€',
      });

      financeKPIs.push({
        name: 'EBITDA Marge',
        permissionKey: 'finance_ebitda',
        value: financeData.ebitdaMarge.toFixed(1),
        target: `≥ ${financeData.ebitdaDoel}%`,
        unit: '%',
        status: financeData.ebitdaMarge >= financeData.ebitdaDoel ? 'good' : 'warning',
        responsible: 'Finance Manager',
        yearData: calculateFinanceYearTrend(ceoData, 'ebitdaMarge', 'ebitdaDoel'),
      });
    }

    // Calculate Billable Hours KPIs (weekly data like Sales/GM)
    const billableKPIs = [];

    if (lcoachData.length > 0) {
      const currentYear = new Date().getFullYear();
      let billableWeekData = null;

      if (selectedFilter === 'lastWeek') {
        const lastWeek = getWeekNumber(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000));
        billableWeekData = lcoachData.find(d => d.week === lastWeek && d.jaar === currentYear);
      } else if (selectedFilter === 'ytd') {
        // YTD: sum all weeks from Jan to last complete month
        const now = new Date();
        let lastCompleteMonth = now.getMonth() - 1;
        if (now.getDate() <= 3) {
          lastCompleteMonth = now.getMonth() - 2;
        }

        const ytdWeeks = lcoachData.filter(d => {
          const weekDate = parseDate(d.startDatum);
          return weekDate &&
                 d.jaar === currentYear &&
                 weekDate.getMonth() <= lastCompleteMonth;
        });

        if (ytdWeeks.length > 0) {
          // Sum all billable hours for YTD
          const totalTarget = ytdWeeks.reduce((sum, d) => sum + d.target, 0);
          const totalActual = ytdWeeks.reduce((sum, d) => sum + d.actual, 0);
          const totalVakantie = ytdWeeks.reduce((sum, d) => sum + d.vakantie, 0);
          const totalZiek = ytdWeeks.reduce((sum, d) => sum + d.ziek, 0);
          const totalCompensatie = ytdWeeks.reduce((sum, d) => sum + d.billableCompensatie, 0);

          billableWeekData = {
            target: totalTarget,
            actual: totalActual,
            vakantie: totalVakantie,
            ziek: totalZiek,
            billableCompensatie: totalCompensatie,
          };
        }
      } else if (selectedFilter.startsWith('month-')) {
        // Specific month: sum all weeks in that month
        const monthIndex = parseInt(selectedFilter.split('-')[1]);
        const monthWeeks = lcoachData.filter(d => {
          const weekDate = parseDate(d.startDatum);
          return weekDate &&
                 d.jaar === currentYear &&
                 weekDate.getMonth() === monthIndex;
        });

        if (monthWeeks.length > 0) {
          // Sum all billable hours for the month
          const totalTarget = monthWeeks.reduce((sum, d) => sum + d.target, 0);
          const totalActual = monthWeeks.reduce((sum, d) => sum + d.actual, 0);
          const totalVakantie = monthWeeks.reduce((sum, d) => sum + d.vakantie, 0);
          const totalZiek = monthWeeks.reduce((sum, d) => sum + d.ziek, 0);
          const totalCompensatie = monthWeeks.reduce((sum, d) => sum + d.billableCompensatie, 0);

          billableWeekData = {
            target: totalTarget,
            actual: totalActual,
            vakantie: totalVakantie,
            ziek: totalZiek,
            billableCompensatie: totalCompensatie,
          };
        }
      }

      if (billableWeekData) {
        // Calculate effective hours (Actual + Vakantie + Ziek + Compensatie)
        const effectiveHours = billableWeekData.actual + billableWeekData.vakantie +
                               billableWeekData.ziek + billableWeekData.billableCompensatie;
        const percentage = billableWeekData.target > 0
          ? Math.round((effectiveHours / billableWeekData.target) * 100)
          : 0;

        // Determine status: >100% = good, 90-100% = warning, <90% = danger
        let status = 'danger';
        if (percentage > 100) {
          status = 'good';
        } else if (percentage >= 90) {
          status = 'warning';
        }

        billableKPIs.push({
          name: 'Billable Hours',
          permissionKey: 'billable_hours',
          value: percentage,
          target: '≥ 100%',
          unit: '%',
          status: status,
          responsible: 'Head Coach',
          yearData: calculateBillableYearTrend(lcoachData),
          // Extra breakdown for detail view (show actual hours)
          actualValue: effectiveHours,
          targetValue: billableWeekData.target,
          showAbsoluteValues: true,
          valueUnit: 'h',
          breakdown: {
            actual: billableWeekData.actual,
            vakantie: billableWeekData.vakantie,
            ziek: billableWeekData.ziek,
            compensatie: billableWeekData.billableCompensatie,
          },
        });
      }
    }

    // Calculate Marketing KPIs (Google Reviews)
    const marketingKPIs = [];

    if (reviewsData.length > 0) {
      // Helper function to parse review date (DD/MM/YYYY)
      const parseReviewDate = (dateStr) => {
        try {
          const parts = dateStr.split('/');
          if (parts.length === 3) {
            return new Date(parts[2], parts[1] - 1, parts[0]);
          }
          return null;
        } catch {
          return null;
        }
      };

      // Filter reviews based on selected period
      let filteredReviews = [];
      const currentYear = new Date().getFullYear();

      if (selectedFilter === 'lastWeek') {
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        filteredReviews = reviewsData.filter(r => {
          const reviewDate = parseReviewDate(r.datum);
          return reviewDate && reviewDate >= weekAgo;
        });
      } else if (selectedFilter === 'ytd') {
        const now = new Date();
        let lastCompleteMonth = now.getMonth() - 1;
        if (now.getDate() <= 3) {
          lastCompleteMonth = now.getMonth() - 2;
        }

        filteredReviews = reviewsData.filter(r => {
          const reviewDate = parseReviewDate(r.datum);
          return reviewDate &&
                 reviewDate.getFullYear() === currentYear &&
                 reviewDate.getMonth() <= lastCompleteMonth;
        });
      } else if (selectedFilter.startsWith('month-')) {
        const monthIndex = parseInt(selectedFilter.split('-')[1]);
        filteredReviews = reviewsData.filter(r => {
          const reviewDate = parseReviewDate(r.datum);
          return reviewDate &&
                 reviewDate.getFullYear() === currentYear &&
                 reviewDate.getMonth() === monthIndex;
        });
      } else {
        // Default: last week
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        filteredReviews = reviewsData.filter(r => {
          const reviewDate = parseReviewDate(r.datum);
          return reviewDate && reviewDate >= weekAgo;
        });
      }

      const reviewCount = filteredReviews.length;
      const avgRating = filteredReviews.length > 0
        ? (filteredReviews.reduce((sum, r) => sum + r.rating, 0) / filteredReviews.length).toFixed(1)
        : 0;

      // Calculate target based on period (5 reviews per week)
      let reviewTarget = 5;
      if (selectedFilter === 'ytd') {
        const now = new Date();
        let lastCompleteMonth = now.getMonth() - 1;
        if (now.getDate() <= 3) {
          lastCompleteMonth = now.getMonth() - 2;
        }
        const weeksInYTD = Math.max(1, Math.floor((lastCompleteMonth + 1) * 4.33));
        reviewTarget = weeksInYTD * 5;
      } else if (selectedFilter.startsWith('month-')) {
        reviewTarget = 4 * 5; // ~4 weeks per month
      }

      marketingKPIs.push({
        name: 'Google Reviews',
        permissionKey: 'marketing_google_reviews',
        value: reviewCount,
        target: `≥ ${reviewTarget}`,
        unit: 'reviews',
        status: reviewCount >= reviewTarget ? 'good' : 'warning',
        responsible: 'Marketing Lead',
        yearData: calculateGoogleReviewsYearTrend(),
        // Extra info: average rating
        avgRating: avgRating,
        showAvgRating: true,
      });
    }

    // Filter KPIs based on user permissions
    const filterByPermissions = (kpis) => {
      // If no permissions data or permissions.kpis is null, show all KPIs
      if (!userPermissions || !userPermissions.kpis) {
        return kpis;
      }

      // Filter KPIs based on permission keys
      return kpis.filter(kpi =>
        !kpi.permissionKey || userPermissions.kpis[kpi.permissionKey] === true
      );
    };

    setKPIs({
      sales: filterByPermissions(salesKPIs),
      clientSuccess: filterByPermissions(clientSuccessKPIs),
      coaching: filterByPermissions(coachingKPIs),
      finance: filterByPermissions(financeKPIs),
      facility: filterByPermissions(facilityKPIs),
      billable: filterByPermissions(billableKPIs),
      marketing: filterByPermissions(marketingKPIs),
    });
  };

  // Calculate show rate year trend (show aantal / intakes × 100)
  const calculateShowRateYearTrend = (data) => {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();

    const yearData = data.filter(d => {
      const date = parseDate(d.date || d.startDatum);
      return date && date.getFullYear() === currentYear;
    });

    // Group by month
    const monthlyData = Array(12).fill(null).map((_, i) => ({
      month: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dec'][i],
      showAantal: 0,
      intakes: 0,
      target: 0,
      count: 0,
    }));

    yearData.forEach(d => {
      const date = parseDate(d.date || d.startDatum);
      if (date) {
        const monthIndex = date.getMonth();
        monthlyData[monthIndex].showAantal += d.showAantal || 0;
        monthlyData[monthIndex].intakes += d.intakes || 0;
        monthlyData[monthIndex].count += 1;
        if (d.targetShowRate) {
          monthlyData[monthIndex].target = d.targetShowRate;
        }
      }
    });

    // Calculate show rate for each month and filter to YTD only
    const processed = monthlyData
      .map(m => ({
        month: m.month,
        value: m.intakes > 0 ? parseFloat(((m.showAantal / m.intakes) * 100).toFixed(1)) : 0,
        target: m.target,
      }))
      .slice(0, currentMonth + 1); // Only months up to current month

    // Add trendline
    return calculateTrendline(processed);
  };

  // Calculate membership total year trend (sum of all membership types)
  // Uses LAST value per month (most recent week in each month)
  const calculateMembershipTotalYearTrend = (data) => {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();

    const yearData = data.filter(d => {
      const date = parseDate(d.date || d.startDatum);
      return date && date.getFullYear() === currentYear;
    });

    // Group by month, keeping track of the latest week in each month
    const monthlyData = Array(12).fill(null).map((_, i) => ({
      month: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dec'][i],
      lastWeek: -1,
      getShredded: 0,
      unlock: 0,
      teen: 0,
      kickstarters: 0,
      resterende: 0,
    }));

    yearData.forEach(d => {
      const date = parseDate(d.date || d.startDatum);
      if (date) {
        const monthIndex = date.getMonth();
        // Only update if this week is later than the current lastWeek for this month
        if (d.week > monthlyData[monthIndex].lastWeek) {
          monthlyData[monthIndex].lastWeek = d.week;
          monthlyData[monthIndex].getShredded = d.getShredded || 0;
          monthlyData[monthIndex].unlock = d.unlock || 0;
          monthlyData[monthIndex].teen = d.teen || 0;
          monthlyData[monthIndex].kickstarters = d.kickstarters || 0;
          monthlyData[monthIndex].resterende = d.resterende || 0;
        }
      }
    });

    // Calculate total for each month using the LAST (most recent) value and filter to YTD only
    const processed = monthlyData
      .map(m => {
        const total = m.getShredded + m.unlock + m.teen + m.kickstarters + m.resterende;

        return {
          month: m.month,
          value: m.lastWeek > -1 ? parseFloat(total.toFixed(1)) : 0,
          target: 475,
        };
      })
      .slice(0, currentMonth + 1); // Only months up to current month

    // Add trendline
    return calculateTrendline(processed);
  };

  // Calculate year trend for membership counts (uses LAST value per month)
  const calculateMembershipYearTrend = (data, valueKey, fixedTarget) => {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();

    const yearData = data.filter(d => {
      const date = parseDate(d.date || d.startDatum);
      return date && date.getFullYear() === currentYear;
    });

    // Group by month, keeping track of the latest week in each month
    const monthlyData = Array(12).fill(null).map((_, i) => ({
      month: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dec'][i],
      lastWeek: -1,
      value: 0,
      target: fixedTarget || 0,
    }));

    yearData.forEach(d => {
      const date = parseDate(d.date || d.startDatum);
      if (date) {
        const monthIndex = date.getMonth();
        // Only update if this week is later than the current lastWeek for this month
        if (d.week > monthlyData[monthIndex].lastWeek) {
          monthlyData[monthIndex].lastWeek = d.week;
          monthlyData[monthIndex].value = d[valueKey] || 0;
        }
      }
    });

    // Filter to YTD only and format
    const processed = monthlyData
      .map(m => ({
        month: m.month,
        value: m.lastWeek > -1 ? parseFloat(m.value.toFixed(1)) : 0,
        target: m.target,
      }))
      .slice(0, currentMonth + 1);

    // Add trendline
    return calculateTrendline(processed);
  };

  // Helper: Calculate linear trendline
  const calculateTrendline = (dataPoints) => {
    const n = dataPoints.length;
    if (n === 0) return [];

    const sumX = dataPoints.reduce((sum, _, i) => sum + i, 0);
    const sumY = dataPoints.reduce((sum, d) => sum + d.value, 0);
    const sumXY = dataPoints.reduce((sum, d, i) => sum + i * d.value, 0);
    const sumX2 = dataPoints.reduce((sum, _, i) => sum + i * i, 0);

    const m = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const b = (sumY - m * sumX) / n;

    return dataPoints.map((d, i) => ({
      ...d,
      trendline: parseFloat((m * i + b).toFixed(1)),
    }));
  };

  // Calculate year trend for weekly data
  const calculateYearTrend = (data, valueKey, targetKey, fixedTarget = null) => {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();

    const yearData = data.filter(d => {
      const date = parseDate(d.date || d.startDatum);
      return date && date.getFullYear() === currentYear;
    });

    // Group by month
    const monthlyData = Array(12).fill(null).map((_, i) => ({
      month: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dec'][i],
      value: 0,
      target: fixedTarget || 0,
      count: 0,
    }));

    yearData.forEach(d => {
      const date = parseDate(d.date || d.startDatum);
      if (date) {
        const monthIndex = date.getMonth();
        monthlyData[monthIndex].value += d[valueKey] || 0;
        monthlyData[monthIndex].count += 1;
        if (targetKey && d[targetKey]) {
          monthlyData[monthIndex].target = d[targetKey];
        }
      }
    });

    // Average the values and filter to YTD only
    const processed = monthlyData
      .map(m => ({
        month: m.month,
        value: m.count > 0 ? parseFloat((m.value / m.count).toFixed(1)) : 0,
        target: m.target,
      }))
      .slice(0, currentMonth + 1); // Only months up to current month

    // Add trendline
    return calculateTrendline(processed);
  };

  // Calculate year trend for monthly finance data
  const calculateFinanceYearTrend = (data, valueKey, targetKey) => {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();
    const yearData = data.filter(d => d.jaar === currentYear);

    const monthlyData = Array(12).fill(null).map((_, i) => ({
      month: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dec'][i],
      value: 0,
      target: 0,
      actualValue: 0,
      targetValue: 0,
    }));

    yearData.forEach(d => {
      const monthIndex = getMonthIndex(d.maand);
      if (monthIndex !== -1) {
        if (valueKey === 'omzet' && targetKey === 'omzetDoel') {
          // For revenue, calculate percentage
          monthlyData[monthIndex].value = d.omzetDoel > 0
            ? parseFloat(((d.omzet / d.omzetDoel) * 100).toFixed(1))
            : 0;
          monthlyData[monthIndex].target = 100;
          // Store absolute values for tooltip
          monthlyData[monthIndex].actualValue = d.omzet;
          monthlyData[monthIndex].targetValue = d.omzetDoel;
        } else {
          monthlyData[monthIndex].value = parseFloat(d[valueKey]?.toFixed(1)) || 0;
          monthlyData[monthIndex].target = parseFloat(d[targetKey]?.toFixed(1)) || 0;
        }
      }
    });

    // Filter to YTD only and add trendline
    const ytdData = monthlyData.slice(0, currentMonth + 1);
    return calculateTrendline(ytdData);
  };

  // Calculate billable hours year trend
  const calculateBillableYearTrend = (data) => {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();

    const monthlyData = Array(12).fill(null).map((_, i) => ({
      month: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dec'][i],
      value: 0,
      target: 100, // Default target is 100% (effective hours should meet target)
      actualHours: 0,
      targetHours: 0,
    }));

    // Group by month and calculate percentage
    data.forEach(d => {
      const weekDate = parseDate(d.startDatum);
      if (weekDate && d.jaar === currentYear) {
        const monthIndex = weekDate.getMonth();
        const effectiveHours = d.actual + d.vakantie + d.ziek + d.billableCompensatie;

        monthlyData[monthIndex].actualHours += effectiveHours;
        monthlyData[monthIndex].targetHours += d.target;
      }
    });

    // Calculate percentages
    monthlyData.forEach(m => {
      if (m.targetHours > 0) {
        m.value = Math.round((m.actualHours / m.targetHours) * 100);
      }
    });

    const ytdData = monthlyData.slice(0, currentMonth + 1);
    return calculateTrendline(ytdData);
  };

  // Helper: get month index from Dutch month name
  const getMonthIndex = (maandNaam) => {
    const maanden = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
    return maanden.findIndex(m => m.toLowerCase() === maandNaam.toLowerCase());
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'good':
        return 'bg-verdigris-50 border-verdigris text-verdigris-900';
      case 'warning':
        return 'bg-jonquil-50 border-jonquil text-jonquil-900';
      case 'danger':
        return 'bg-cinnabar-50 border-cinnabar text-cinnabar-900';
      default:
        return 'bg-gray-50 border-gray-300 text-gray-900';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'good':
        return <FiCheckCircle className="w-4 h-4 text-verdigris" />;
      case 'warning':
        return <FiAlertCircle className="w-4 h-4 text-jonquil-600" />;
      case 'danger':
        return <FiAlertCircle className="w-4 h-4 text-cinnabar" />;
      default:
        return null;
    }
  };

  const openKPIDetail = (kpi) => {
    setSelectedKPI(kpi);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedKPI(null), 300);
  };

  // Handle status filter clicks
  const handleStatusFilterClick = (status) => {
    // If clicking the same filter, reset to show all
    if (selectedStatusFilter === status) {
      setSelectedStatusFilter(null);
    } else {
      setSelectedStatusFilter(status);
    }
  };

  // Filter KPIs by status
  const filterKPIsByStatus = (kpisArray) => {
    if (!selectedStatusFilter) return kpisArray;
    return kpisArray.filter(kpi => kpi.status === selectedStatusFilter);
  };

  // Filter options
  const filters = [
    { id: 'lastWeek', label: 'Afgelopen Week' },
    { id: 'ytd', label: 'YTD' },
    { id: 'month-0', label: 'Januari' },
    { id: 'month-1', label: 'Februari' },
    { id: 'month-2', label: 'Maart' },
    { id: 'month-3', label: 'April' },
    { id: 'month-4', label: 'Mei' },
    { id: 'month-5', label: 'Juni' },
    { id: 'month-6', label: 'Juli' },
    { id: 'month-7', label: 'Augustus' },
    { id: 'month-8', label: 'September' },
    { id: 'month-9', label: 'Oktober' },
    { id: 'month-10', label: 'November' },
    { id: 'month-11', label: 'December' },
  ];

  // KPI Card Component
  const KPICard = ({ kpi }) => (
    <div
      onClick={() => openKPIDetail(kpi)}
      className={`p-3 rounded-lg border-l-4 cursor-pointer transition-all hover:shadow-lg hover:scale-105 ${getStatusColor(kpi.status)}`}
    >
      <div className="flex items-start justify-between mb-1">
        <h4 className="font-heading font-bold text-xs sm:text-sm">{kpi.name}</h4>
        {getStatusIcon(kpi.status)}
      </div>
      <div className="flex items-end gap-2 mb-1">
        <span className="text-xl sm:text-2xl font-heading font-bold">
          {kpi.unit === '€' && '€'}{kpi.value}{kpi.unit !== '€' && kpi.unit}
        </span>
        <span className="text-xs text-gray-500 font-body mb-1">
          Target: {kpi.target}
        </span>
      </div>
      {kpi.showExtraMetrics && (
        <div className="flex gap-3 mb-1">
          <span className="text-xs text-gray-700 font-body">
            Won van showed: <span className="font-semibold">{kpi.wonPercentageShowed}%</span>
          </span>
          <span className="text-xs text-gray-700 font-body">
            Won van leads: <span className="font-semibold">{kpi.wonPercentageLeads}%</span>
          </span>
        </div>
      )}
      <p className="text-xs text-gray-600 font-body">
        {kpi.responsible}
      </p>
    </div>
  );

  const CategorySection = ({ title, kpis, icon: Icon, color }) => {
    if (kpis.length === 0) return null;

    return (
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-3">
          <div className={`p-2 rounded-lg ${color}`}>
            <Icon className="w-4 h-4" />
          </div>
          <h3 className="text-base sm:text-lg font-heading font-bold text-gray-900">
            {title}
            <span className="ml-2 text-sm text-gray-500 font-normal">
              ({kpis.length})
            </span>
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {kpis.map((kpi, index) => (
            <KPICard key={index} kpi={kpi} />
          ))}
        </div>
      </div>
    );
  };

  // Modal Component
  const KPIDetailModal = () => {
    if (!selectedKPI) return null;

    return (
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 transition-opacity duration-300 ${isModalOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={closeModal}
      >
        <div
          className={`bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto transform transition-all duration-300 ${isModalOpen ? 'scale-100' : 'scale-95'}`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
            <div>
              <h2 className="text-xl font-heading font-bold text-gray-900">{selectedKPI.name}</h2>
              <p className="text-sm text-gray-600 font-body mt-1">Jaaroverzicht 2025</p>
            </div>
            <button
              onClick={closeModal}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <FiX className="w-6 h-6 text-gray-500" />
            </button>
          </div>

          {/* Modal Content */}
          <div className="p-6">
            {/* Current Status */}
            <div className={`p-4 rounded-xl border-l-4 mb-6 ${getStatusColor(selectedKPI.status)}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-body text-gray-600">Huidige waarde</span>
                {getStatusIcon(selectedKPI.status)}
              </div>
              <div className="flex items-end gap-3">
                <span className="text-4xl font-heading font-bold">
                  {selectedKPI.unit === '€' && '€'}{selectedKPI.value}{selectedKPI.unit !== '€' && selectedKPI.unit}
                </span>
                <span className="text-sm text-gray-600 font-body mb-2">
                  Target: {selectedKPI.target}
                </span>
              </div>
              <p className="text-sm text-gray-600 font-body mt-2">
                Verantwoordelijke: {selectedKPI.responsible}
              </p>
            </div>

            {/* Absolute Values (for Omzet) */}
            {selectedKPI.showAbsoluteValues && (
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-verdigris-50 p-4 rounded-xl border border-verdigris">
                  <p className="text-xs text-gray-600 font-body mb-1">Daadwerkelijke Omzet</p>
                  <p className="text-2xl font-heading font-bold text-verdigris-900">
                    €{selectedKPI.actualValue?.toLocaleString('nl-NL', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </p>
                </div>
                <div className="bg-violet-50 p-4 rounded-xl border border-violet">
                  <p className="text-xs text-gray-600 font-body mb-1">Omzet Doel</p>
                  <p className="text-2xl font-heading font-bold text-violet-900">
                    €{selectedKPI.targetValue?.toLocaleString('nl-NL', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                  </p>
                </div>
              </div>
            )}

            {/* Extra Metrics (for Won Conversie) */}
            {selectedKPI.showExtraMetrics && (
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-cinnabar-50 p-4 rounded-xl border border-cinnabar">
                  <p className="text-xs text-gray-600 font-body mb-1">Won % van Showed</p>
                  <p className="text-2xl font-heading font-bold text-cinnabar-900">
                    {selectedKPI.wonPercentageShowed}%
                  </p>
                  <p className="text-xs text-gray-500 font-body mt-1">
                    Won ÷ Show Aantal
                  </p>
                </div>
                <div className="bg-jonquil-50 p-4 rounded-xl border border-jonquil">
                  <p className="text-xs text-gray-600 font-body mb-1">Won % van Leads</p>
                  <p className="text-2xl font-heading font-bold text-jonquil-900">
                    {selectedKPI.wonPercentageLeads}%
                  </p>
                  <p className="text-xs text-gray-500 font-body mt-1">
                    Won ÷ Leads
                  </p>
                </div>
              </div>
            )}

            {/* Year Chart */}
            <div className="mb-6">
              <h3 className="text-lg font-heading font-bold text-gray-900 mb-4">Jaarlijkse trend</h3>
              <div className="bg-gray-50 p-4 rounded-xl">
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={selectedKPI.yearData}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12 }}
                      stroke="#6b7280"
                    />
                    <YAxis
                      tick={{ fontSize: 12 }}
                      stroke="#6b7280"
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '14px'
                      }}
                      formatter={(value, name, props) => {
                        // For Omzet KPI, show absolute values in tooltip
                        if (selectedKPI.showAbsoluteValues && props.payload.actualValue) {
                          if (name === 'Waarde') {
                            return [
                              `${value}% (€${props.payload.actualValue.toLocaleString('nl-NL', { minimumFractionDigits: 0, maximumFractionDigits: 0 })})`,
                              'Omzet'
                            ];
                          }
                          if (name === 'Target') {
                            return [
                              `${value}% (€${props.payload.targetValue.toLocaleString('nl-NL', { minimumFractionDigits: 0, maximumFractionDigits: 0 })})`,
                              'Doel'
                            ];
                          }
                        }
                        return [value, name];
                      }}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#8884d8"
                      fillOpacity={1}
                      fill="url(#colorValue)"
                      name="Waarde"
                    />
                    <Line
                      type="monotone"
                      dataKey="target"
                      stroke="#ef4444"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      name="Target"
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="trendline"
                      stroke="#9333ea"
                      strokeWidth={3}
                      strokeDasharray="8 4"
                      name="Trend"
                      dot={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-verdigris-50 p-4 rounded-xl border border-verdigris">
                <p className="text-xs text-gray-600 font-body mb-1">Hoogste waarde</p>
                <p className="text-2xl font-heading font-bold text-verdigris-900">
                  {Math.max(...selectedKPI.yearData.map(d => d.value))}{selectedKPI.unit !== '€' && selectedKPI.unit}
                </p>
              </div>
              <div className="bg-cinnabar-50 p-4 rounded-xl border border-cinnabar">
                <p className="text-xs text-gray-600 font-body mb-1">Laagste waarde</p>
                <p className="text-2xl font-heading font-bold text-cinnabar-900">
                  {Math.min(...selectedKPI.yearData.map(d => d.value))}{selectedKPI.unit !== '€' && selectedKPI.unit}
                </p>
              </div>
              <div className="bg-jonquil-50 p-4 rounded-xl border border-jonquil">
                <p className="text-xs text-gray-600 font-body mb-1">Gemiddelde</p>
                <p className="text-2xl font-heading font-bold text-jonquil-900">
                  {(selectedKPI.yearData.reduce((sum, d) => sum + d.value, 0) / selectedKPI.yearData.length).toFixed(1)}{selectedKPI.unit !== '€' && selectedKPI.unit}
                </p>
              </div>
              <div className="bg-violet-50 p-4 rounded-xl border border-violet">
                <p className="text-xs text-gray-600 font-body mb-1">Trend</p>
                <p className="text-2xl font-heading font-bold text-violet-900 flex items-center gap-2">
                  {selectedKPI.yearData[selectedKPI.yearData.length - 1].value > selectedKPI.yearData[0].value ? (
                    <>
                      <FiTrendingUp className="w-6 h-6" />
                      Stijgend
                    </>
                  ) : (
                    <>
                      <FiTrendingDown className="w-6 h-6" />
                      Dalend
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Calculate summary stats (before status filtering)
  const allKPIs = [...kpis.sales, ...kpis.clientSuccess, ...kpis.coaching, ...kpis.finance, ...kpis.facility, ...kpis.billable, ...kpis.marketing];
  const onTarget = allKPIs.filter(kpi => kpi.status === 'good').length;
  const needsAttention = allKPIs.filter(kpi => kpi.status === 'warning').length;
  const actionRequired = allKPIs.filter(kpi => kpi.status === 'danger').length;

  // Apply status filter to all KPI categories
  const filteredKPIs = {
    sales: filterKPIsByStatus(kpis.sales),
    clientSuccess: filterKPIsByStatus(kpis.clientSuccess),
    coaching: filterKPIsByStatus(kpis.coaching),
    finance: filterKPIsByStatus(kpis.finance),
    facility: filterKPIsByStatus(kpis.facility),
    billable: filterKPIsByStatus(kpis.billable),
    marketing: filterKPIsByStatus(kpis.marketing),
  };

  // Check if there are any KPIs after filtering
  const hasFilteredKPIs = Object.values(filteredKPIs).some(arr => arr.length > 0);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cinnabar mx-auto mb-4"></div>
          <p className="text-gray-600 font-body">Loading KPI data...</p>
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
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 diamond-accent opacity-20"></div>
            <div>
              <h1 className="text-xl sm:text-2xl font-heading font-heading text-cinnabar">KPI DASHBOARD</h1>
              <p className="text-xs sm:text-sm text-gray-600 font-body">CrossFit Leiden Performance Metrics</p>
            </div>
          </div>

          {/* Filter Buttons */}
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => (
                <button
                  key={filter.id}
                  onClick={() => setSelectedFilter(filter.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                    selectedFilter === filter.id
                      ? 'bg-cinnabar text-white shadow-md'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          <button
            onClick={() => handleStatusFilterClick('good')}
            className={`bg-white p-3 sm:p-4 rounded-xl shadow-md border-t-4 border-verdigris transition-all hover:scale-105 hover:shadow-lg cursor-pointer text-left ${
              selectedStatusFilter === 'good' ? 'ring-4 ring-verdigris ring-opacity-50' : ''
            }`}
          >
            <p className="text-xs text-gray-500 font-body mb-1">On Target</p>
            <p className="text-2xl sm:text-3xl font-heading font-bold text-verdigris">{onTarget}</p>
          </button>
          <button
            onClick={() => handleStatusFilterClick('warning')}
            className={`bg-white p-3 sm:p-4 rounded-xl shadow-md border-t-4 border-jonquil transition-all hover:scale-105 hover:shadow-lg cursor-pointer text-left ${
              selectedStatusFilter === 'warning' ? 'ring-4 ring-jonquil ring-opacity-50' : ''
            }`}
          >
            <p className="text-xs text-gray-500 font-body mb-1">Aandacht</p>
            <p className="text-2xl sm:text-3xl font-heading font-bold text-jonquil-600">{needsAttention}</p>
          </button>
          <button
            onClick={() => handleStatusFilterClick('danger')}
            className={`bg-white p-3 sm:p-4 rounded-xl shadow-md border-t-4 border-cinnabar transition-all hover:scale-105 hover:shadow-lg cursor-pointer text-left ${
              selectedStatusFilter === 'danger' ? 'ring-4 ring-cinnabar ring-opacity-50' : ''
            }`}
          >
            <p className="text-xs text-gray-500 font-body mb-1">Actie</p>
            <p className="text-2xl sm:text-3xl font-heading font-bold text-cinnabar">{actionRequired}</p>
          </button>
          <button
            onClick={() => setSelectedStatusFilter(null)}
            className={`bg-white p-3 sm:p-4 rounded-xl shadow-md border-t-4 border-violet transition-all hover:scale-105 hover:shadow-lg cursor-pointer text-left ${
              selectedStatusFilter === null ? 'ring-4 ring-violet ring-opacity-50' : ''
            }`}
          >
            <p className="text-xs text-gray-500 font-body mb-1">Totaal KPIs</p>
            <p className="text-2xl sm:text-3xl font-heading font-bold text-violet">{allKPIs.length}</p>
          </button>
        </div>

        {/* Empty State Message */}
        {!hasFilteredKPIs && selectedStatusFilter && (
          <div className="bg-white p-8 rounded-2xl shadow-md text-center border-t-4 border-verdigris">
            <div className="text-6xl mb-4">🎉</div>
            <h3 className="text-xl font-heading font-bold text-gray-900 mb-2">
              {selectedStatusFilter === 'good' && 'Alle KPIs zijn on target!'}
              {selectedStatusFilter === 'warning' && 'Geen KPIs met aandacht nodig!'}
              {selectedStatusFilter === 'danger' && 'Geen KPIs met actie vereist!'}
            </h3>
            <p className="text-gray-600 font-body">
              Er zijn geen KPIs met de status "{
                selectedStatusFilter === 'good' ? 'On Target' :
                selectedStatusFilter === 'warning' ? 'Aandacht' :
                'Actie'
              }" voor de geselecteerde periode.
            </p>
            <button
              onClick={() => setSelectedStatusFilter(null)}
              className="mt-4 px-6 py-2 bg-cinnabar text-white rounded-lg font-heading font-bold hover:bg-cinnabar-600 transition-colors"
            >
              Toon Alle KPIs
            </button>
          </div>
        )}

        {/* KPI Categories */}
        {hasFilteredKPIs && (
          <div className="space-y-6 sm:space-y-8">
            <CategorySection
              title="Sales"
              kpis={filteredKPIs.sales}
              icon={FiDollarSign}
              color="bg-cinnabar-100"
            />

            <CategorySection
              title="Client Success"
              kpis={filteredKPIs.clientSuccess}
              icon={FiHeart}
              color="bg-verdigris-100"
            />

            <CategorySection
              title="Coaching"
              kpis={filteredKPIs.coaching}
              icon={FiUsers}
              color="bg-jonquil-100"
            />

            <CategorySection
              title="Finance"
              kpis={filteredKPIs.finance}
              icon={FiDollarSign}
              color="bg-violet-100"
            />

            <CategorySection
              title="Facility"
              kpis={filteredKPIs.facility}
              icon={FiHome}
              color="bg-gray-100"
            />

            <CategorySection
              title="Billable Hours"
              kpis={filteredKPIs.billable}
              icon={FiClock}
              color="bg-blue-100"
            />

            <CategorySection
              title="Marketing"
              kpis={filteredKPIs.marketing}
              icon={FiStar}
              color="bg-yellow-100"
            />
          </div>
        )}
      </div>

      {/* KPI Detail Modal */}
      <KPIDetailModal />
    </div>
  );
};

export default KPIDashboard;
