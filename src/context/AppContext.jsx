import { createContext, useContext, useState, useEffect } from 'react';
import { sheetsService } from '../utils/dummyDataService';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [managementMessage, setManagementMessage] = useState(null);
  const [personalMessage, setPersonalMessage] = useState(null);
  const [unreadPoliciesCount, setUnreadPoliciesCount] = useState(0);
  const [showPolicyNotification, setShowPolicyNotification] = useState(false);

  // Load management message when authorized
  useEffect(() => {
    if (isAuthorized) {
      loadManagementMessage();
      loadPersonalMessage();
    }
  }, [isAuthorized, user]);

  const authorize = async () => {
    try {
      const userData = {
        email: 'demo@gymops.nl',
        name: 'Demo Coach',
        picture: null,
      };

      setIsAuthorized(true);
      setUser(userData);

      // Check for unread policies
      await checkUnreadPolicies(userData.email);

      console.log('✅ [DEMO] Logged in as Demo Coach');
      return true;
    } catch (error) {
      console.error('Authorization error:', error);
      return false;
    }
  };

  const signOut = () => {
    setIsAuthorized(false);
    setUser(null);
    setManagementMessage(null);
    setPersonalMessage(null);
    console.log('✅ [DEMO] Signed out');
  };

  const loadManagementMessage = async () => {
    try {
      const message = await sheetsService.getManagementMessage();
      setManagementMessage(message);
    } catch (error) {
      console.error('Error loading management message:', error);
    }
  };

  const loadPersonalMessage = async () => {
    try {
      if (user?.email) {
        const message = await sheetsService.getPersonalMessage(null, user.email);
        setPersonalMessage(message);
      }
    } catch (error) {
      console.error('Error loading personal message:', error);
    }
  };

  const getOpeningTasks = async () => {
    return await sheetsService.getOpeningTasks();
  };

  const getClosingTasks = async () => {
    return await sheetsService.getClosingTasks();
  };

  const getEndOfShiftTasks = async () => {
    return await sheetsService.getEndOfShiftTasks();
  };

  const getSectionMessages = async () => {
    return await sheetsService.getSectionMessages();
  };

  const getCoachingFeedback = async () => {
    return await sheetsService.getCoachingFeedback();
  };

  const submitChecklist = async (checklistData) => {
    const data = {
      ...checklistData,
      userName: user?.name,
      userEmail: user?.email,
      timestamp: new Date().toISOString(),
    };
    return await sheetsService.submitChecklist(null, data);
  };

  // Maintenance routine functions
  const getMaintenanceTasks = async () => {
    return await sheetsService.getMaintenanceTasks();
  };

  const getAllMaintenanceTasks = async () => {
    return await sheetsService.getAllMaintenanceTasks();
  };

  const getMaintenanceKnowledge = async () => {
    return await sheetsService.getMaintenanceKnowledge();
  };

  const getMaintenanceLastCompleted = async () => {
    return await sheetsService.getMaintenanceLastCompleted();
  };

  const submitMaintenanceLog = async (maintenanceData) => {
    const data = {
      ...maintenanceData,
      userName: user?.name,
      userEmail: user?.email,
    };
    return await sheetsService.submitMaintenanceLog(null, data);
  };

  const checkUnreadPolicies = async (userEmail = null) => {
    try {
      const email = userEmail || user?.email;
      if (!email) return;
      const count = await sheetsService.getUnreadPoliciesCount(null, email);
      setUnreadPoliciesCount(count);
      if (count > 0) {
        setShowPolicyNotification(true);
      }
    } catch (error) {
      console.error('Error checking unread policies:', error);
    }
  };

  const updatePolicyCount = async () => {
    try {
      if (!user?.email) return;
      const count = await sheetsService.getUnreadPoliciesCount(null, user.email);
      setUnreadPoliciesCount(count);
      if (count === 0) {
        setShowPolicyNotification(false);
      }
    } catch (error) {
      console.error('Error updating policy count:', error);
    }
  };

  const dismissPolicyNotification = () => {
    setShowPolicyNotification(false);
  };

  const value = {
    isAuthorized,
    isLoading,
    user,
    managementMessage,
    personalMessage,
    spreadsheetId: 'demo',
    setSpreadsheetId: () => {},
    feedbackSpreadsheetId: 'demo',
    setFeedbackSpreadsheetId: () => {},
    authorize,
    signOut,
    getOpeningTasks,
    getClosingTasks,
    getEndOfShiftTasks,
    getSectionMessages,
    getCoachingFeedback,
    submitChecklist,
    getMaintenanceTasks,
    getAllMaintenanceTasks,
    getMaintenanceKnowledge,
    getMaintenanceLastCompleted,
    submitMaintenanceLog,
    loadManagementMessage,
    loadPersonalMessage,
    unreadPoliciesCount,
    showPolicyNotification,
    checkUnreadPolicies,
    updatePolicyCount,
    dismissPolicyNotification,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
