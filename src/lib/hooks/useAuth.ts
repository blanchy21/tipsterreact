// Temporary alias for backward compatibility
// This maps the old Firebase useAuth to the new Hive useHiveAuth
// Components will be gradually updated to use useHiveAuth directly

import { useHiveAuth } from './useHiveAuth';

export const useAuth = useHiveAuth;

