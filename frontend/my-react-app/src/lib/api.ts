import axiosInstance from './axios';

// post api/auth/login
export const login = async (email: string, password: string): Promise<{
    success: boolean,
    failureReason: string,
    user?: any
}> => {
    try {
        const res = await axiosInstance.post('/auth/login', {email, password});
        // The HttpOnly cookie is set by the browser automatically.
        // So we can just return user data from res.
        return {success: true, failureReason: '', user: res.data};

    } catch (error: any) {
        const errorMessage = error.response?.data?.message || "An unknown error occured";
        return {success: false, failureReason: errorMessage};
    }
};

// post api/auth/register
export const register = async (first_name: string, last_name: string, email: string, password: string): Promise<{
    success: boolean,
    failureReason: string
}> => {
    try {
        await axiosInstance.post('/auth/register', {first_name, last_name, email, password});
        return {success: true, failureReason: ''};
    } catch (error: any) {
        // get message from error
        const errorMessage = error.response?.data?.message || "An unknown error occured";
        return {success: false, failureReason: errorMessage};
    }
};

// get api/post/bulk/limit/skip
export const getPosts = async (limit: number, skip: number, type: "idea" | "challenge", form: "recent" | "top"): Promise<{
    success: boolean,
    data: any[],
    message: string
}> => {
    try {
        const res = await axiosInstance.get(`/post/bulk?limit=${limit}&skip=${skip}&type=${type}&form=${form}`);
        return res.data;
    } catch (error) {
        console.error("Failed to fetch posts", error);
        return {success: false, message: "Failed to fetch posts", data: []};
    }
};

export const getFollowingPosts = async (limit: number, skip: number, form: "recent" | "top"): Promise<{
    success: boolean,
    data: any[],
    message: string
}> => {
    try {
        const res = await axiosInstance.get(`/post/following?limit=${limit}&skip=${skip}&form=${form}`);
        return res.data;
    } catch (error) {
        console.error("Failed to fetch following posts", error);
        return {success: false, message: "Failed to fetch following posts", data: []};
    }
}

//get post/challenges/featured
export const getFeaturedChallenge = async (): Promise<{ success: boolean, data: any, message: string }> => {
    try {
        const res = await axiosInstance.get('/post/challenges/featured');
        return res.data;
    } catch (error) {
        console.error("Failed to fetch featured challenge", error);
        return {success: false, message: "Failed to fetch featured challenge", data: null};
    }
};


// get comment/post/by_post/:id

export const getCommentsByPostId = async (postId: number): Promise<{
    success: boolean,
    data: any[],
    message: string
}> => {
    try {
        const res = await axiosInstance.get(`/comment/post/by_post/${postId}`);
        return res.data;
    } catch (error) {
        console.error("Failed to fetch comments for post", error);
        return {success: false, message: "Failed to fetch comments for post", data: []};
    }
}

// get comment/project/by_project/:id
export const getCommentsByProjectId = async (projectId: number): Promise<{
    success: boolean,
    data: any[],
    message: string
}> => {
    try {
        const res = await axiosInstance.get(`/comment/post/by_project/${projectId}`);
        return res.data;
    } catch (error) {
        console.error("Failed to fetch comments for project", error);
        return {success: false, message: "Failed to fetch comments for project", data: []};
    }
}
