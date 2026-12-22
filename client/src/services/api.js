import axios from 'axios'

export default axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001/api',
  allowAbsoluteUrls: false,
  withCredentials: true,
  timeout: 5000
})
