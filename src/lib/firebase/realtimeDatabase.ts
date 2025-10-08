// Temporary stub file for backward compatibility
// Real-time database features are deprecated with Hive blockchain
// Components will be gradually updated

export const sendMessage = async () => {
  console.warn('sendMessage is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const getMessages = async () => {
  console.warn('getMessages is deprecated - use Hive blockchain utilities');
  return [];
};

export const markMessageAsRead = async () => {
  console.warn('markMessageAsRead is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const deleteMessage = async () => {
  console.warn('deleteMessage is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const addReaction = async () => {
  console.warn('addReaction is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const removeReaction = async () => {
  console.warn('removeReaction is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const reportMessage = async () => {
  console.warn('reportMessage is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const searchMessages = async () => {
  console.warn('searchMessages is deprecated - use Hive blockchain utilities');
  return [];
};

export const updateUserPresence = async () => {
  console.warn('updateUserPresence is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const getUserPresence = async () => {
  console.warn('getUserPresence is deprecated - use Hive blockchain utilities');
  return null;
};

export const subscribeToMessages = () => {
  console.warn('subscribeToMessages is deprecated - use Hive blockchain utilities');
  return () => {};
};

export const subscribeToPresence = () => {
  console.warn('subscribeToPresence is deprecated - use Hive blockchain utilities');
  return () => {};
};

