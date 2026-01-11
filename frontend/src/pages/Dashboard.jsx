import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Dumbbell, 
  Plus, 
  TrendingUp, 
  Calendar,
  Target,
  Clock,
  ClipboardList
} from 'lucide-react';
import { ApiService } from '../services/api';

const Dashboard = () => {
  const [workouts, setWorkouts] = useState([]);
  const [stats, setStats] = useState({
    totalWorkouts: 0,
    totalExercises: 0,
    thisWeekWorkouts: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [workoutsData] = await Promise.all([
        ApiService.getWorkouts()
      ]);
      
      setWorkouts(workoutsData.workouts || []);
      setStats({
        totalWorkouts: workoutsData.workouts?.length || 0,
        totalExercises: workoutsData.workouts?.reduce((acc, workout) => 
          acc + (workout.exercise_count || 0), 0) || 0,
        thisWeekWorkouts: workoutsData.workouts?.filter(workout => {
          const workoutDate = new Date(workout.workout_date);
          const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
          return workoutDate > oneWeekAgo;
        }).length || 0
      });
    } catch (error) {
      console.error('加载仪表板数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* 欢迎标题 */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-slate-900 mb-2">训练仪表板</h1>
          <p className="text-slate-600">跟踪您的训练进度和统计数据</p>
        </motion.div>

        {/* 统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">总训练次数</p>
                <p className="text-3xl font-bold text-slate-900">{stats.totalWorkouts}</p>
              </div>
              <Dumbbell className="w-8 h-8 text-primary-500" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">总动作数量</p>
                <p className="text-3xl font-bold text-slate-900">{stats.totalExercises}</p>
              </div>
              <Target className="w-8 h-8 text-green-500" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">本周训练</p>
                <p className="text-3xl font-bold text-slate-900">{stats.thisWeekWorkouts}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-blue-500" />
            </div>
          </motion.div>
        </div>

        {/* 快速操作 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8"
        >
          <Link 
            to="/workout" 
            className="card p-6 hover:shadow-lg transition-shadow cursor-pointer group"
          >
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-primary-100 rounded-lg">
                <Plus className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 group-hover:text-primary-600 transition-colors">
                  开始新训练
                </h3>
                <p className="text-slate-600">记录您的训练进度</p>
              </div>
            </div>
          </Link>
          
          <Link 
            to="/exercises" 
            className="card p-6 hover:shadow-lg transition-shadow cursor-pointer group"
          >
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Dumbbell className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 group-hover:text-green-600 transition-colors">
                  管理动作库
                </h3>
                <p className="text-slate-600">查看和编辑训练动作</p>
              </div>
            </div>
          </Link>
        </motion.div>

        {/* 最近训练 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900">最近训练</h2>
            <Link
              to="/workout"
              className="text-primary-500 hover:text-primary-600 font-medium"
            >
              查看全部
            </Link>
          </div>

          {workouts.length === 0 ? (
            <div className="text-center py-12">
              <Dumbbell className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-600">还没有训练记录</p>
              <Link
                to="/workout"
                className="btn-primary inline-block mt-4"
              >
                开始第一个训练
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {workouts.slice(0, 5).map((workout, index) => (
                <motion.div
                  key={workout.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  className="flex items-center justify-between p-4 bg-slate-50 rounded-lg"
                >
                  <div className="flex items-center space-x-4">
                    <Calendar className="w-5 h-5 text-slate-400" />
                    <div>
                      <h3 className="font-medium text-slate-900">
                        训练 #{workout.id}
                      </h3>
                      <p className="text-sm text-slate-500">
                        {new Date(workout.workout_date).toLocaleDateString('zh-CN')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-slate-500">
                    <div className="flex items-center space-x-1">
                      <Target className="w-4 h-4" />
                      <span>{workout.exercise_count || 0} 个动作</span>
                    </div>
                    <Link
                      to={`/workout/${workout.id}`}
                      className="text-primary-500 hover:text-primary-600 font-medium"
                    >
                      查看详情
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;