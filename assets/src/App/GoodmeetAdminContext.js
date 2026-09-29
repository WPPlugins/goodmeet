// GoodmeetAdminContext.jsx
import React, { createContext, useContext, useState } from 'react';

// Create a context
const GoodmeetAdminContext = createContext();

// Create a provider component
export const GoodmeetAdminProvider = ({ children }) => {
  const [isModalOpen, setIsProModalOpen] = useState(false);

  const openProModal = () => {
    setIsProModalOpen(true);
  };
  
  const closeProModal = () => setIsProModalOpen(false);


  const contextValue = {
    isModalOpen,
    openProModal,
    closeProModal,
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
