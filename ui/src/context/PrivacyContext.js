import React, { createContext, useContext, useState } from 'react';

const PrivacyContext = createContext();

export const usePrivacy = () => {
  const context = useContext(PrivacyContext);
  if (!context) {
    throw new Error('usePrivacy must be used within a PrivacyProvider');
  }
  return context;
};

export const PrivacyProvider = ({ children }) => {
  const [isPrivacyMode, setIsPrivacyMode] = useState(false);

  const togglePrivacyMode = () => {
    setIsPrivacyMode(!isPrivacyMode);
  };

  return (
    <PrivacyContext.Provider value={{
      isPrivacyMode,
      togglePrivacyMode
    }}>
      {children}
    </PrivacyContext.Provider>
  );
};
