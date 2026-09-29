// GoodmeetAdminContext.jsx
import React, { createContext, useCallback, useContext, useState } from 'react';

// Create a context
const GoodmeetAdminContext = createContext();

// Create a provider component
export const GoodmeetAdminProvider = ({ children }) => {
  const [isModalOpen, setIsProModalOpen] = useState(false);

  /*
   * Stable across renders. The upgrade dialog's focus trap and Escape handler
   * re-arm whenever onClose changes identity, so a fresh function on every
   * provider render would re-run them on every unrelated state change.
   */
  const openProModal = useCallback(() => {
    setIsProModalOpen(true);
  }, []);

  const closeProModal = useCallback(() => setIsProModalOpen(false), []);

  /*
   * Connection state, keyed the way platform-meta keys it.
   *
   * GoodMeet ships one platform, so this holds one entry. It is a map rather
   * than a boolean because the shared components ported from MeetingHub take a
   * platform id and look its status up here, and because the stored value is a
   * string with three meanings, not two: 'connected', '' on a fresh install,
   * and an error marker. `isPlatformConnected` compares against the literal
   * 'connected' for exactly that reason - a truthiness check would read a
   * failed connection as a good one.
   */
  const [connectionStatuses, setConnectionStatuses] = useState({
    google_meet: (typeof goodmeetMeetingsData !== 'undefined' && goodmeetMeetingsData.google_account) || '',
  });

  /**
   * Record a platform's new connection state.
   *
   * Also writes through to the localized global, because parts of the admin
   * that are not React read `goodmeetMeetingsData.google_account` directly and
   * would otherwise keep showing the state as it was at page load.
   *
   * @param {string} platform Platform id, e.g. 'google_meet'.
   * @param {string} status   'connected', or '' when disconnected.
   */
  const updateConnectionStatus = (platform, status) => {
    setConnectionStatuses(prev => ({
      ...prev,
      [platform]: status
    }));

    if (typeof window !== 'undefined' && window.goodmeetMeetingsData && 'google_meet' === platform) {
      window.goodmeetMeetingsData.google_account = status;
    }
  };

  const contextValue = {
    isModalOpen,
    openProModal,
    closeProModal,
    connectionStatuses,
    updateConnectionStatus,
    // Add other functions here
  };

  return (
    <GoodmeetAdminContext.Provider value={contextValue}>
      {children}
    </GoodmeetAdminContext.Provider>
  );
};

// Custom hook to use the context
export const useGoodmeetAdmin = () => useContext(GoodmeetAdminContext);
