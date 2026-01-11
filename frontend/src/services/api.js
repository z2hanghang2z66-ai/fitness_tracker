import axios from 'axios';

// 创建axios实例
const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

// 请求拦截器 - 添加认证token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器 - 处理错误
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token过期或无效，清除本地存储并跳转到登录页
      localStorage.removeItem('authToken');
      localStorage.removeItem('userInfo');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API服务类
export class ApiService {
  // 健康检查
  static async healthCheck() {
    const response = await api.get('/health');
    return response.data;
  }

  // 用户认证
  static async register(userData) {
    const response = await api.post('/users/register', userData);
    return response.data;
  }

  static async login(credentials) {
    const response = await api.post('/users/login', credentials);
    if (response.data.token) {
      localStorage.setItem('authToken', response.data.token);
      localStorage.setItem('userInfo', JSON.stringify(response.data.user));
    }
    return response.data;
  }

  static async getCurrentUser() {
    const response = await api.get('/users/me');
    return response.data;
  }

  static logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userInfo');
  }

  // 训练管理
  static async getWorkouts() {
    const response = await api.get('/workouts');
    return response.data;
  }

  static async createWorkout(workoutData) {
    const response = await api.post('/workouts', workoutData);
    return response.data;
  }

  static async getWorkoutById(workoutId) {
    const response = await api.get(`/workouts/${workoutId}`);
    return response.data;
  }

  // 动作库管理
  static async getExercises() {
    const response = await api.get('/exercises');
    return response.data;
  }

  static async createExercise(exerciseData) {
    const response = await api.post('/exercises', exerciseData);
    return response.data;
  }

  static async updateExercise(exerciseId, exerciseData) {
    const response = await api.put(`/exercises/${exerciseId}`, exerciseData);
    return response.data;
  }

  static async deleteExercise(exerciseId) {
    const response = await api.delete(`/exercises/${exerciseId}`);
    return response.data;
  }

  // 训练动作管理
  static async addExerciseToWorkout(workoutId, exerciseData) {
    const response = await api.post(`/workouts/${workoutId}/exercises`, exerciseData);
    return response.data;
  }

  static async updateSetStatus(setId, setData) {
    const response = await api.put(`/sets/${setId}`, setData);
    return response.data;
  }

  // 获取训练详情（包含动作和组数）
  static async getWorkoutDetails(workoutId) {
    const response = await api.get(`/workouts/${workoutId}`);
    return response.data;
  }

  // 为动作添加新组数
  static async addSetToExercise(exerciseId, setData) {
    const response = await api.post(`/sets/exercises/${exerciseId}/sets`, setData);
    return response.data;
  }

  // 删除组数
  static async deleteSet(setId) {
    const response = await api.delete(`/sets/${setId}`);
    return response.data;
  }
}

export default api;