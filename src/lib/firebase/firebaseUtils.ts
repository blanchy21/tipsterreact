// Temporary stub file for backward compatibility
// These functions are no longer used with Hive blockchain
// Components will be gradually updated to use Hive utilities

export const createComment = async () => {
  console.warn('createComment is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const deleteComment = async () => {
  console.warn('deleteComment is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const updateComment = async () => {
  console.warn('updateComment is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const getComments = async () => {
  console.warn('getComments is deprecated - use Hive blockchain utilities');
    return [];
};

export const toggleCommentLike = async () => {
  console.warn('toggleCommentLike is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const followUser = async () => {
  console.warn('followUser is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const unfollowUser = async () => {
  console.warn('unfollowUser is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const getFollowing = async () => {
  console.warn('getFollowing is deprecated - use Hive blockchain utilities');
    return [];
};

export const getUserProfile = async () => {
  console.warn('getUserProfile is deprecated - use Hive blockchain utilities');
      return null;
};

export const updateUserProfile = async () => {
  console.warn('updateUserProfile is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const getDocuments = async () => {
  console.warn('getDocuments is deprecated - use Hive blockchain utilities');
  return [];
};

export const getPosts = async () => {
  console.warn('getPosts is deprecated - use Hive blockchain utilities');
    return [];
};

export const createPost = async () => {
  console.warn('createPost is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const togglePostLike = async () => {
  console.warn('togglePostLike is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const incrementPostViews = async () => {
  console.warn('incrementPostViews is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const createUserProfile = async () => {
  console.warn('createUserProfile is deprecated - use Hive blockchain utilities');
  return { success: false };
};

// Profile and image functions
export const uploadProfileImage = async () => {
  console.warn('uploadProfileImage is deprecated - use Hive blockchain utilities');
    return null;
};

export const updateUserAvatar = async () => {
  console.warn('updateUserAvatar is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const updateUserCoverPhoto = async () => {
  console.warn('updateUserCoverPhoto is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const addProfilePhoto = async () => {
  console.warn('addProfilePhoto is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const removeProfilePhoto = async () => {
  console.warn('removeProfilePhoto is deprecated - use Hive blockchain utilities');
  return { success: false };
};

// Comments functions
export const getCommentsByPostId = async () => {
  console.warn('getCommentsByPostId is deprecated - use Hive blockchain utilities');
  return [];
};

// Social functions
export const checkIfFollowing = async () => {
  console.warn('checkIfFollowing is deprecated - use Hive blockchain utilities');
  return false;
};

export const getFollowingUsers = async () => {
  console.warn('getFollowingUsers is deprecated - use Hive blockchain utilities');
    return [];
};

export const getFollowers = async () => {
  console.warn('getFollowers is deprecated - use Hive blockchain utilities');
    return [];
};

export const getFollowSuggestions = async () => {
  console.warn('getFollowSuggestions is deprecated - use Hive blockchain utilities');
    return [];
};

export const searchUsers = async () => {
  console.warn('searchUsers is deprecated - use Hive blockchain utilities');
    return [];
};

export const checkUserProfileExists = async () => {
  console.warn('checkUserProfileExists is deprecated - use Hive blockchain utilities');
    return false;
};

// Like functions
export const likePost = async () => {
  console.warn('likePost is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const unlikePost = async () => {
  console.warn('unlikePost is deprecated - use Hive blockchain utilities');
  return { success: false };
};

// Stats functions
export const getUserStats = async () => {
  console.warn('getUserStats is deprecated - use Hive blockchain utilities');
    return {
      totalPosts: 0,
      totalLikes: 0,
      totalComments: 0,
      totalViews: 0,
      engagementRate: 0,
      streak: 0,
      daysActive: 0,
      memberSince: new Date().toISOString()
    };
};

export const calculateAndUpdateUserBadges = async () => {
  console.warn('calculateAndUpdateUserBadges is deprecated - use Hive blockchain utilities');
  return { success: false };
};

// Notification functions
export const getUserNotifications = async () => {
  console.warn('getUserNotifications is deprecated - use Hive blockchain utilities');
  return [];
};

export const markNotificationAsRead = async () => {
  console.warn('markNotificationAsRead is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const markAllNotificationsAsRead = async () => {
  console.warn('markAllNotificationsAsRead is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const createNotification = async () => {
  console.warn('createNotification is deprecated - use Hive blockchain utilities');
  return { success: false };
};

export const deleteNotification = async () => {
  console.warn('deleteNotification is deprecated - use Hive blockchain utilities');
  return { success: false };
};

