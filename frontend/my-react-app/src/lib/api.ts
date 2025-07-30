import type { ProjectIdea, proConsType } from '@/components/types';
import axiosInstance from './axios';

// post api/auth/login
export const login = async (
  email: string,
  password: string
): Promise<{
  success: boolean;
  failureReason: string;
  user?: any;
}> => {
  try {
    const res = await axiosInstance.post('/auth/login', { email, password });
    // The HttpOnly cookie is set by the browser automatically.
    // So we can just return user data from res.
    return { success: true, failureReason: '', user: res.data };
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || 'An unknown error occured';
    return { success: false, failureReason: errorMessage };
  }
};

// post api/auth/register
export const register = async (
  first_name: string,
  last_name: string,
  email: string,
  password: string
): Promise<{
  success: boolean;
  failureReason: string;
  token: string;
}> => {
  try {
    const res = await axiosInstance.post('/auth/register', {
      first_name,
      last_name,
      email,
      password,
    });
    return { success: true, failureReason: '', token: res.data.token };
  } catch (error: any) {
    // get message from error
    const errorMessage = error.response?.data?.message || 'An unknown error occured';
    return { success: false, failureReason: errorMessage, token: '' };
  }
};

// get api/post/bulk/limit/skip
export const getPosts = async (
  limit: number,
  skip: number,
  type: 'idea' | 'challenge' | 'any',
  form: 'recent' | 'top' | 'interests',
  interestSort?: 'recent' | 'top'
): Promise<{
  success: boolean;
  data: any[];
  message: string;
}> => {
  try {
    let url = `/post/bulk?limit=${limit}&skip=${skip}&type=${type}&form=${form}`;
    if (form === 'interests' && interestSort) {
      url += `&interestSort=${interestSort}`;
      url += `&interestSort=${interestSort}`;
    }
    const res = await axiosInstance.get(url);
    return res.data;
  } catch (error) {
    console.error('Failed to fetch posts', error);
    return { success: false, message: 'Failed to fetch posts', data: [] };
  }
};

export const getFollowingPosts = async (
  limit: number,
  skip: number,
  form: 'recent' | 'top'
): Promise<{
  success: boolean;
  data: any[];
  message: string;
}> => {
  try {
    const res = await axiosInstance.get(`/post/following?limit=${limit}&skip=${skip}&form=${form}`);
    return res.data;
  } catch (error) {
    console.error('Failed to fetch following posts', error);
    return { success: false, message: 'Failed to fetch following posts', data: [] };
  }
};

//get post/challenges/featured
export const getFeaturedChallenge = async (): Promise<{
  success: boolean;
  data: any;
  message: string;
}> => {
  try {
    const res = await axiosInstance.get('/post/challenges/featured');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch featured challenge', error);
    return { success: false, message: 'Failed to fetch featured challenge', data: null };
  }
};

export const getPostById = async (
  id: string
): Promise<{ success: boolean; data: any; message: string }> => {
  try {
    const res = await axiosInstance.get(`/post/by_id/${id}`);
    return res.data;
  } catch (error) {
    console.error('Failed to fetch post', error);
    return { success: false, message: 'Failed to fetch post', data: null };
  }
};

export const logPostView = async (id: string): Promise<void> => {
  try {
    await axiosInstance.post(`/post/view/${id}`);
  } catch (error) {
    console.error('Failed to log post view', error);
  }
};

// get comment/post/by_post/:id

export const getCommentsByPostId = async (
  postId: number
): Promise<{
  success: boolean;
  data: any[];
  message: string;
}> => {
  try {
    const res = await axiosInstance.get(`/comment/post/by_post/${postId}`);
    return res.data;
  } catch (error) {
    console.error('Failed to fetch comments for post', error);
    return { success: false, message: 'Failed to fetch comments for post', data: [] };
  }
};

// get comment/project/by_project/:id
export const getCommentsByProjectId = async (
  projectId: number
): Promise<{
  success: boolean;
  data: any[];
  message: string;
}> => {
  try {
    const res = await axiosInstance.get(`/comment/post/by_project/${projectId}`);
    return res.data;
  } catch (error) {
    console.error('Failed to fetch comments for project', error);
    return { success: false, message: 'Failed to fetch comments for project', data: [] };
  }
};

export const getCommentsBySolutionId = async (
  solutionId: number
): Promise<{ success: boolean; data: any[] }> => {
  try {
    const res = await axiosInstance.get(`/comment/post/by_solution/${solutionId}`);
    console.log('chats responses:');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch comments for solution', error);
    return { success: false, data: [] };
  }
};

export const getSolutionsByChallengeId = async (
  challengeId: number
): Promise<{
  success: boolean;
  data: any[];
  message: string;
}> => {
  try {
    const res = await axiosInstance.get(`/solution/challenge/${challengeId}`);
    return res.data;
  } catch (error) {
    console.error('Failed to fetch solutions for challenge', error);
    return { success: false, message: 'Failed to fetch solutions for challenge', data: [] };
  }
};

export const createSolution = async (
  challengeId: number,
  bodyMd: string,
  isAnonymous: boolean
): Promise<{ success: boolean; message: string; id: number }> => {
  try {
    const response = await axiosInstance.post(`/solution/`, {
      challengeId,
      bodyMd,
      isAnonymous,
    });
    console.log('RESONSE:', response.data);
    return { success: true, message: response.data, id: response.data.id };
  } catch (err) {
    console.error('Error:', err);
    return { success: false, message: 'Failed to create solution', id: challengeId };
  }
};

export const deleteSolution = async (
  solutionId: number
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await axiosInstance.delete(`/solution/${solutionId}`);
    console.log(response.data);
    return { success: true, message: 'Solution deleted successfuly' };
  } catch (err) {
    console.error('Error', err);
    return { success: false, message: 'Failed to delete solution' };
  }
};

export const updateSolution = async (
  solutionId: number,
  bodyMd: string,
  isAnonymous: boolean
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await axiosInstance.put(`/solution/${solutionId}`, {
      bodyMd,
      isAnonymous,
    });
    console.log('response:', response.data);
    return { success: true, message: 'Solution updated successfully' };
  } catch (err) {
    console.error('Error', err);
    return { success: false, message: 'Failed to update solution' };
  }
};

export const createProCon = async (
  id: number,
  title: string,
  bodyMd: string,
  type: 'pro' | 'con',
  isAnonymous: boolean | undefined
): Promise<{ success: boolean; message: string }> => {
  try {
    console.log('pro data:', { id, title, bodyMd, type, isAnonymous });
    const response = await axiosInstance.post(`/solution/${id}/procon`, {
      title: title,
      bodyMd: bodyMd,
      type: type,
      isAnonymous: isAnonymous,
    });
    return { success: true, message: response.data };
  } catch (err) {
    console.error('Error', err);
    return { success: false, message: 'Failed to create pro cons' };
  }
};

export const updateProCon = async (
  proConId: number,
  title: string,
  bodyMd: string,
  type: 'pro' | 'con',
  isAnonymous: boolean
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await axiosInstance.put(`/solution/procon/${proConId}`, {
      title,
      bodyMd,
      type,
      isAnonymous,
    });
    return { success: true, message: 'Pro/Con updated successfully' };
  } catch (err) {
    console.error('Error', err);
    return { success: false, message: 'Failed to update pro/con' };
  }
};

export const deleteProCon = async (
  proConId: number
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await axiosInstance.delete(`/solution/procon/${proConId}`);
    return { success: true, message: 'Pro/Con deleted successfully' };
  } catch (err) {
    console.error('Error', err);
    return { success: false, message: 'Failed to delete pro/con' };
  }
};

export const getProsCons = async (
  id: number
): Promise<{ success: true; message: proConsType[] } | { success: false; error: string }> => {
  try {
    const response = await axiosInstance.get(`/solution/${id}`);
    return { success: true, message: response.data };
  } catch (err) {
    return { success: false, error: 'Failed to fetch pros and cons' };
  }
};

export const reactToPost = async (
  postId: number,
  reaction: 'upvote' | 'downvote'
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.post(`/post/react/${postId}`, { reaction });
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return { success: false, message: error.response?.data?.message || 'Failed to react to post' };
  }
};

export const removePostReaction = async (
  postId: number
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.delete(`/post/react/${postId}`);
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to remove reaction',
    };
  }
};

export const getMyReactionForPost = async (
  postId: number
): Promise<{
  success: boolean;
  data: {
    kind: string;
  } | null;
  message: string;
}> => {
  try {
    const res = await axiosInstance.get(`/post/reaction/${postId}`);
    return res.data;
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to get reaction for post',
      data: null,
    };
  }
};

export const createComment = async (commentData: {
  bodyMd: string;
  postId?: number;
  projectId?: number;
  parentId?: number;
  solutionId?: number;
  isAnonymous?: boolean;
}): Promise<{ success: boolean; data?: any; message: string }> => {
  try {
    const res = await axiosInstance.post('/comment/post/create', commentData);
    return { success: true, data: res.data.data, message: res.data.message };
  } catch (error: any) {
    return { success: false, message: error.response?.data?.message || 'Failed to create comment' };
  }
};

export const createPost = async (postData: {
  title: string;
  bodyMd: string;
  type: 'idea' | 'challenge';
  isAnonymous: boolean;
  categories: string[];
}): Promise<{ success: boolean; data?: any; message: string }> => {
  try {
    const res = await axiosInstance.post('/post/create', postData);
    return { success: true, data: res.data.data, message: res.data.message };
  } catch (error: any) {
    return { success: false, message: error.response?.data?.message || 'Failed to create post' };
  }
};

export const saveDraft = async (draftData: {
  title: string;
  bodyMd: string;
  type: 'idea' | 'challenge';
}): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.post('/post/draft', draftData);
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return { success: false, message: error.response?.data?.message || 'Failed to save draft' };
  }
};

export const getDraft = async (): Promise<{ success: boolean; data?: any; message: string }> => {
  try {
    const res = await axiosInstance.get('/post/draft');
    return res.data;
  } catch (error: any) {
    if (error.response?.status === 404) {
      return { success: false, message: 'No draft found', data: null };
    }
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to get draft',
      data: null,
    };
  }
};

export const deleteDraft = async (): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.delete('/post/draft');
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return { success: false, message: error.response?.data?.message || 'Failed to delete draft' };
  }
};

export const reactToComment = async (
  commentId: number,
  reaction: 'upvote' | 'downvote'
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.post(`/comment/post/react/${commentId}`, { reaction });
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to react to comment',
    };
  }
};

export const removeCommentReaction = async (
  commentId: number
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.delete(`/comment/post/react/${commentId}`);
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to remove reaction',
    };
  }
};

export const getMyReactionForComment = async (
  commentId: number
): Promise<{ success: boolean; data: { kind: string } | null; message: string }> => {
  try {
    const res = await axiosInstance.get(`/comment/reaction/${commentId}`);
    return res.data;
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to get reaction for comment',
      data: null,
    };
  }
};

export const followComment = async (
  commentId: number
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.post(`/comment/follow/${commentId}`);
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to follow comment',
    };
  }
};

export const unfollowComment = async (
  commentId: number
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.delete(`/comment/follow/${commentId}`);
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to unfollow comment',
    };
  }
};

export const getCommentFollowStatus = async (
  commentId: number
): Promise<{ success: boolean; data: { isFollowing: boolean } | null; message: string }> => {
  try {
    const res = await axiosInstance.get(`/comment/follow-status/${commentId}`);
    return res.data;
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to get follow status',
      data: null,
    };
  }
};

export const updateUserProfile = async (
  profileData: any
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.patch('/profile/update', profileData);
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return { success: false, message: error.response?.data?.message || 'Failed to update profile' };
  }
};

export const uploadProfilePicture = async (
  formData: FormData
): Promise<{ success: boolean; data?: any; message: string }> => {
  try {
    const res = await axiosInstance.post('/profile/upload-profile-picture', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return { success: true, data: res.data.data, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to upload profile picture',
    };
  }
};

// get user/by_id/:id
export const getUserById = async (
  id: string
): Promise<{ success: boolean; data: any; message: string }> => {
  try {
    const res = await axiosInstance.get(`/profile/${id}`);
    return res.data;
  } catch (error) {
    console.error('Failed to fetch user', error);
    return { success: false, message: 'Failed to fetch user', data: null };
  }
};

// get profile/valid-interests
export const getValidInterests = async (): Promise<{
  success: boolean;
  data: any;
  message: string;
}> => {
  try {
    const res = await axiosInstance.get('/profile/valid-interests');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch valid interests', error);
    return { success: false, message: 'Failed to fetch valid interests', data: null };
  }
};

export const getValidAttributes = async (): Promise<{
  success: boolean;
  data: any[];
  message: string;
}> => {
  try {
    const res = await axiosInstance.get('/profile/valid-attributes');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch valid attributes', error);
    return { success: false, message: 'Failed to fetch valid attributes', data: [] };
  }
};

export const updateUserAttributes = async (
  attributes: { name: string; isWeakness: boolean }[]
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.post('/profile/attributes', { attributes });
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to update attributes',
    };
  }
};

export const followUser = async (
  userId: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.post(`/profile/follow/${userId}`);
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return { success: false, message: error.response?.data?.message || 'Failed to follow user' };
  }
};

export const unfollowUser = async (
  userId: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.post(`/profile/unfollow/${userId}`);
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return { success: false, message: error.response?.data?.message || 'Failed to unfollow user' };
  }
};

export const getFollowers = async (
  userId: string
): Promise<{ success: boolean; data: any[]; message: string }> => {
  try {
    const res = await axiosInstance.get(`/profile/${userId}/followers`);
    return res.data;
  } catch (error) {
    console.error('Failed to fetch followers', error);
    return { success: false, message: 'Failed to fetch followers', data: [] };
  }
};

export const getFollowing = async (
  userId: string
): Promise<{ success: boolean; data: any[]; message: string }> => {
  try {
    const res = await axiosInstance.get(`/profile/${userId}/following`);
    return res.data;
  } catch (error) {
    console.error('Failed to fetch following', error);
    return { success: false, message: 'Failed to fetch following', data: [] };
  }
};

export const getFollowerCount = async (
  userId: string
): Promise<{ success: boolean; data: { count: number }; message: string }> => {
  try {
    const res = await axiosInstance.get(`/profile/${userId}/follower-count`);
    return res.data;
  } catch (error) {
    console.error('Failed to fetch follower count', error);
    return { success: false, message: 'Failed to fetch follower count', data: { count: 0 } };
  }
};

export const getFollowingCount = async (
  userId: string
): Promise<{ success: boolean; data: { count: number }; message: string }> => {
  try {
    const res = await axiosInstance.get(`/profile/${userId}/following-count`);
    return res.data;
  } catch (error) {
    console.error('Failed to fetch following count', error);
    return { success: false, message: 'Failed to fetch following count', data: { count: 0 } };
  }
};

export const getUserPosts = async (
  userId: string
): Promise<{ success: boolean; data: any[]; message: string }> => {
  try {
    const res = await axiosInstance.get(`/profile/${userId}/posts`);
    return res.data;
  } catch (error) {
    console.error('Failed to fetch user posts', error);
    return { success: false, message: 'Failed to fetch user posts', data: [] };
  }
};

export const getUserProjects = async (
  userId: string
): Promise<{ success: boolean; data: any[]; message: string }> => {
  try {
    const res = await axiosInstance.get(`/profile/${userId}/projects`);
    return res.data;
  } catch (error) {
    console.error('Failed to fetch user projects', error);
    return { success: false, message: 'Failed to fetch user projects', data: [] };
  }
};

export const getNotifications = async (): Promise<{
  success: boolean;
  data: any[];
  message: string;
}> => {
  try {
    const res = await axiosInstance.get('/notifications');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch notifications', error);
    return { success: false, message: 'Failed to fetch notifications', data: [] };
  }
};

export const getUnreadNotificationCount = async (): Promise<{
  success: boolean;
  data: { count: number };
  message: string;
}> => {
  try {
    const res = await axiosInstance.get('/notifications/unread/count');
    return res.data;
  } catch (error) {
    console.error('Failed to fetch unread notification count', error);
    return {
      success: false,
      message: 'Failed to fetch unread notification count',
      data: { count: 0 },
    };
  }
};

export const readNotification = async (
  id: number
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.patch(`/notifications/read/${id}`);
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to read notification',
    };
  }
};

export const readAllNotifications = async (): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.patch('/notifications/read_all');
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to read all notifications',
    };
  }
};

export const searchAll = async (
  query: string,
  limit: number = 20,
  skip: number = 0
): Promise<{
  success: boolean;
  data: {
    ideas: any[];
    challenges: any[];
    projects: any[];
    people: any[];
  };
  message: string;
}> => {
  try {
    const res = await axiosInstance.get(
      `/search?q=${encodeURIComponent(query)}&limit=${limit}&skip=${skip}`
    );
    return res.data;
  } catch (error) {
    console.error('Failed to fetch search results', error);
    return {
      success: false,
      message: 'Failed to fetch search results',
      data: { ideas: [], challenges: [], projects: [], people: [] },
    };
  }
};

// Added helpers for updating and deleting posts/comments

export const updatePost = async (
  id: number,
  updateData: {
    title?: string;
    bodyMd?: string;
    categories?: string[];
    isAnonymous?: boolean;
    // challenge-only fields
    acceptedSolutionId?: number | null;
    featured?: boolean;
  }
): Promise<{ success: boolean; data?: any; message: string }> => {
  try {
    // Remove undefined values to prevent backend 'No values to set' error
    const filtered: any = {};
    Object.entries(updateData).forEach(([k, v]) => {
      if (v !== undefined) filtered[k] = v;
    });
    const res = await axiosInstance.patch(`/post/update/${id}`, filtered);
    return { success: true, data: res.data.data, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to update post',
    };
  }
};

export const deletePostById = async (
  id: number
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.delete(`/post/by_id/${id}`);
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to delete post',
    };
  }
};

export const updateComment = async (
  id: number,
  updateData: { bodyMd: string }
): Promise<{ success: boolean; data?: any; message: string }> => {
  try {
    const res = await axiosInstance.patch(`/comment/post/by_id/${id}`, updateData);
    return { success: true, data: res.data.data, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to update comment',
    };
  }
};

export const deleteCommentById = async (
  id: number
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.delete(`/comment/post/by_id/${id}`);
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to delete comment',
    };
  }
};

export const createReport = async (reportData: {
  reason: string;
  postId?: number;
  commentId?: number;
  projectId?: number;
  reportedUserId?: number;
}): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.post('/report', reportData);
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to submit report',
    };
  }
};

export const verifyEmail = async (
  code: string,
  token: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.post('/auth/verify?token=' + token, { code });
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to verify email',
    };
  }
};

export const resendVerificationCode = async (
  email: string
): Promise<{ success: boolean; message: string; token: string }> => {
  try {
    const res = await axiosInstance.post('/auth/resend_verification_code', { email });
    return { success: true, message: res.data.message, token: res.data.token };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to resend verification code',
      token: '',
    };
  }
};

export const enhanceAccessibility = async (postData: {
  title: string;
  bodyMd: string;
}): Promise<{ success: boolean; data?: any; message: string }> => {
  try {
    const res = await axiosInstance.post('/post/enhance_accessibility', postData);
    return { success: true, data: res.data.data, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to enhance accessibility',
    };
  }
};

export const generateIdeas = async (
  projectId: number
): Promise<{ success: boolean; data?: any; message: string }> => {
  try {
    const res = await axiosInstance.post('/project/ideas/generate', { projectId });
    return { success: true, data: res.data.data, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to generate ideas',
    };
  }
};

export const getProjectById = async (
  projectId: number
): Promise<{ success: boolean; data?: any; message: string }> => {
  try {
    const res = await axiosInstance.get(`/project/${projectId}`);
    return { success: true, data: res.data.data, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to get project',
    };
  }
};

export const createProjectIdea = async (
  idea: ProjectIdea,
  projectId: number
): Promise<{ success: boolean; data?: any; message: string }> => {
  try {
    const res = await axiosInstance.post('/project/idea/create', {
      body: idea.body,
      type: idea.type,
      projectId,
    });
    return { success: true, data: res.data.data, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to create idea',
    };
  }
};

export const deleteProjectIdea = async (ideaId: number) => {
  try {
    const response = await axiosInstance.delete(`/project/idea/${ideaId}`);
    return response.data;
  } catch (error: any) {
    console.error('Error deleting project idea:', error);
    return { success: false, message: error.response?.data?.message || 'Failed to delete idea' };
  }
};

export const updateProjectStage = async (
  projectId: number,
  stage: 'brainstorming' | 'development' | 'done'
) => {
  try {
    const response = await axiosInstance.patch(`/project/${projectId}/stage`, { stage });
    return response.data;
  } catch (error: any) {
    console.error('Error updating project stage:', error);
    return { success: false, message: error.response?.data?.message || 'Failed to update stage' };
  }
};

export const getAllInterests = async () => {
  try {
    const response = await axiosInstance.get('/project/interests');
    return response.data;
  } catch (error: any) {
    console.error('Error fetching interests:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to fetch interests',
    };
  }
};

export const addProjectInterest = async (projectId: number, interestName: string) => {
  try {
    const response = await axiosInstance.post(`/project/${projectId}/interests`, { interestName });
    return response.data;
  } catch (error: any) {
    console.error('Error adding project interest:', error);
    return { success: false, message: error.response?.data?.message || 'Failed to add interest' };
  }
};

export const removeProjectInterest = async (projectId: number, interestName: string) => {
  try {
    const response = await axiosInstance.delete(`/project/${projectId}/interests`, {
      data: { interestName },
    });
    return response.data;
  } catch (error: any) {
    console.error('Error removing project interest:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to remove interest',
    };
  }
};

export const getAllAttributes = async () => {
  try {
    const response = await axiosInstance.get('/project/attributes');
    return response.data;
  } catch (error: any) {
    console.error('Error fetching attributes:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to fetch attributes',
    };
  }
};

export const addProjectAttribute = async (projectId: number, attributeName: string) => {
  try {
    const response = await axiosInstance.post(`/project/${projectId}/attributes`, {
      attributeName,
    });
    return response.data;
  } catch (error: any) {
    console.error('Error adding project attribute:', error);
    return { success: false, message: error.response?.data?.message || 'Failed to add attribute' };
  }
};

export const removeProjectAttribute = async (projectId: number, attributeName: string) => {
  try {
    const response = await axiosInstance.delete(`/project/${projectId}/attributes`, {
      data: { attributeName },
    });
    return response.data;
  } catch (error: any) {
    console.error('Error removing project attribute:', error);
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to remove attribute',
    };
  }
};

export type MessageRole = 'system' | 'user' | 'assistant';
export type ChatMessage = [MessageRole, string];
export type ResourceLink = [string, string];

export interface ChatBotRequest {
  query: string;
  context?: ChatMessage[];
}

export interface ChatBotResponse {
  response: string;
  links?: ResourceLink[];
  context?: ChatMessage[];
}

export const askChatbot = async (request: ChatBotRequest): Promise<ChatBotResponse> => {
  try {
    const res = await axiosInstance.post(
      '/chatbot/send',
      {
        query: request.query.trim(),
        context: request.context || [],
      },
      {
        timeout: 15000,
      }
    );

    const botResponse = res.data?.data?.response;

    if (!botResponse || typeof botResponse.response !== 'string') {
      throw new Error('Invalid response format from server');
    }

    return {
      response: botResponse.response,
      links: Array.isArray(botResponse.links) ? botResponse.links : [],
      context: Array.isArray(botResponse.context) ? botResponse.context : [],
    };
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

export const joinProject = async (
  projectId: number
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.post('/project/join', { projectId });
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to join project',
    };
  }
};

export const leaveProject = async (
  projectId: number
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.post(`/project/${projectId}/leave`);
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to leave project',
    };
  }
};

// Chatroom APIs
export const getChatroomsByProject = async (
  projectId: number
): Promise<{ success: boolean; data: any[]; message: string }> => {
  try {
    const res = await axiosInstance.get(`/chatroom/by_project/${projectId}`);
    return res.data;
  } catch (error) {
    console.error('Failed to fetch chatrooms', error);
    return { success: false, message: 'Failed to fetch chatrooms', data: [] } as any;
  }
};

export const createChatroomApi = async (
  projectId: number,
  title: string
): Promise<{ success: boolean; data?: any; message: string }> => {
  try {
    const res = await axiosInstance.post('/chatroom/create', { projectId, title });
    return { success: true, data: res.data.data, message: res.data.message } as any;
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to create chatroom',
    };
  }
};

export const getChatroomMessages = async (chatroomId: number, limit: number, offset: number) => {
  return (
    await axiosInstance.get(`/chatroom/messages/${chatroomId}?limit=${limit}&offset=${offset}`)
  ).data;
};

export const sendChatMessage = async (
  chatroomId: number,
  bodyMd: string,
  isAnonymous: boolean = false,
  parentId?: number
): Promise<{ success: boolean; data?: any; message: string }> => {
  try {
    const res = await axiosInstance.post('/chatroom/message', {
      chatroomId,
      bodyMd,
      isAnonymous,
      parentId,
    });
    return { success: true, data: res.data.data, message: res.data.message } as any;
  } catch (error: any) {
    return { success: false, message: error.response?.data?.message || 'Failed to send message' };
  }
};

export const getProjects = async (
  limit: number = 50,
  skip: number = 0
): Promise<{ success: boolean; data: any[]; message: string }> => {
  try {
    const res = await axiosInstance.get(`/project/bulk?limit=${limit}&skip=${skip}`);
    return res.data;
  } catch (error) {
    console.error('Failed to fetch projects', error);
    return { success: false, message: 'Failed to fetch projects', data: [] };
  }
};

// ---------------- Project Tasks ----------------

export const createProjectTask = async (taskData: {
  projectId: number;
  title: string;
  description?: string;
  dueDate?: string;
}) => {
  try {
    const response = await axiosInstance.post('/project/task/create', taskData);
    return response.data;
  } catch (error: any) {
    console.error('Error creating project task:', error);
    return { success: false, message: error.response?.data?.message || 'Failed to create task' };
  }
};

export const updateProjectTaskStatusApi = async (
  taskId: number,
  isDone: boolean
): Promise<{ success: boolean; data?: any; message: string }> => {
  try {
    const res = await axiosInstance.patch(`/project/task/${taskId}`, { isDone });
    return { success: true, data: res.data.data, message: res.data.message } as any;
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to update task',
    } as any;
  }
};

export const deleteProjectTaskApi = async (
  taskId: number
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.delete(`/project/task/${taskId}`);
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to delete task',
    };
  }
};

// ---------------- Post Follow ----------------

export const getMyFollowForPost = async (
  postId: number
): Promise<{ success: boolean; data?: any; message: string }> => {
  try {
    const res = await axiosInstance.get(`/post/follow/${postId}`);
    return { success: true, data: res.data.data, message: res.data.message } as any;
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to get follow for post',
    } as any;
  }
};

export const followPost = async (
  postId: number
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.post(`/post/follow/${postId}`);
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return { success: false, message: error.response?.data?.message || 'Failed to follow post' };
  }
};

export const unfollowPost = async (
  postId: number
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.delete(`/post/follow/${postId}`);
    return { success: true, message: res.data.message };
  } catch (error: any) {
    return { success: false, message: error.response?.data?.message || 'Failed to unfollow post' };
  }
};

// ============================================================================
// ADMIN API FUNCTIONS
// ============================================================================

export const getAllUsers = async (options?: {
  limit?: number;
  offset?: number;
}): Promise<{ success: boolean; data: any[]; pagination?: any; message: string }> => {
  try {
    const { limit = 50, offset = 0 } = options || {};
    const res = await axiosInstance.get(`/admin/users?limit=${limit}&offset=${offset}`);
    return res.data;
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to fetch users',
      data: [],
    };
  }
};

export const getAllAdmins = async (): Promise<{
  success: boolean;
  data: any[];
  message: string;
}> => {
  try {
    const res = await axiosInstance.get('/admin/admins');
    return res.data;
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to fetch admins',
      data: [],
    };
  }
};

export const promoteUserToAdmin = async (
  userId: number
): Promise<{ success: boolean; data?: any; message: string }> => {
  try {
    const res = await axiosInstance.post(`/admin/users/${userId}/promote`);
    return res.data;
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to promote user',
    };
  }
};

export const demoteAdminToUser = async (
  userId: number
): Promise<{ success: boolean; data?: any; message: string }> => {
  try {
    const res = await axiosInstance.post(`/admin/users/${userId}/demote`);
    return res.data;
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to demote admin',
    };
  }
};

export const promoteAdminToSuperAdmin = async (
  userId: number
): Promise<{ success: boolean; data?: any; message: string }> => {
  try {
    const res = await axiosInstance.post(`/admin/admins/${userId}/promote-super`);
    return res.data;
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to promote to super admin',
    };
  }
};

export const banUser = async (
  userId: number
): Promise<{ success: boolean; data?: any; message: string }> => {
  try {
    const res = await axiosInstance.post(`/admin/users/${userId}/ban`);
    return res.data;
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to ban user',
    };
  }
};

export const unbanUser = async (
  userId: number
): Promise<{ success: boolean; data?: any; message: string }> => {
  try {
    const res = await axiosInstance.post(`/admin/users/${userId}/unban`);
    return res.data;
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to unban user',
    };
  }
};

export const getAllReports = async (options?: {
  limit?: number;
  offset?: number;
}): Promise<{ success: boolean; data: any[]; pagination?: any; message: string }> => {
  try {
    const { limit = 50, offset = 0 } = options || {};
    const res = await axiosInstance.get(`/admin/reports?limit=${limit}&offset=${offset}`);
    return res.data;
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to fetch reports',
      data: [],
    };
  }
};

export const deleteReport = async (
  reportId: number
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.delete(`/admin/reports/${reportId}`);
    return res.data;
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to delete report',
    };
  }
};

// ---------------- Post Featured ----------------

export const makePostFeatured = async (
  postId: number
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axiosInstance.post(`/post/promote_challenge_to_featured/${postId}`);
    console.log(res);
    return { success: true, message: res.data.message };
  } catch (error: any) {
    console.log(error);
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to make post featured',
    };
  }
};

export const checkIfAuthor = async (
  postId: number
): Promise<{ success: boolean; data: boolean; message: string }> => {
  try {
    const res = await axiosInstance.post(`/post/am_i_author/${postId}`);
    return { success: true, data: res.data.data, message: res.data.message };
  } catch (error: any) {
    return {
      success: false,
      data: false,
      message: error.response?.data?.message || 'Failed to check if user is author',
    };
  }
};

export const promoteSolutionToProject = async (
  solutionId: number,
  name: string,
  description: string
): Promise<{ success: boolean; message: string; data?: any }> => {
  try {
    const res = await axiosInstance.post(`/project/promote`, { solutionId, name, description });
    return { success: true, message: res.data.message, data: res.data.data };
  } catch (error: any) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to promote solution to project',
    };
  }
};
