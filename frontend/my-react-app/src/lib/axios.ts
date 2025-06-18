import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:3001/api', // This may change when deploying so TODO: set to env variable
  timeout: 5000, // no request should take more than 5 seconds
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Allow cookies to be sent with requests
});

export default axiosInstance; 