import { useContext } from 'react';
import { HiveAuthContext } from '../contexts/HiveAuthContext';

export const useHiveAuth = () => {
  const context = useContext(HiveAuthContext);
  
  if (!context) {
    throw new Error('useHiveAuth must be used within a HiveAuthProvider');
  }
  
  return context;
};

