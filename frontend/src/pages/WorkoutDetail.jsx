import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  Dumbbell, 
  User, 
  Target, 
  Weight, 
  Check, 
  Plus, 
  Trash2,
  Edit3,
  BarChart3,
  TrendingUp,
  FileText
} from 'lucide-react';
import { ApiService } from '../services/api';

// 训练组行组件
const SetRow = ({ set, setNumber, completed }) => {
  return (
    <div className={`flex items-center justify-between p-3 rounded-lg ${
      completed ? 'bg-primary-50' : 'bg-white'
    }`}>
      <div className="flex items-center space-x-4">
        <span className={`text-lg font-bold ${
          completed ? 'text-primary-600 line-through' : 'text-slate-800'
        }`}>
          第 {setNumber} 组
        </span>
        <div className={`flex items-center space-x-4 ${completed ? 'text-slate-400 line-through' : 'text-slate-500'}`}>
          <div className="flex items-center">
            <Target className="w-4 h-4 mr-1.5" />
            <span>{set.target_reps} 次</span>
          </div>
          <div className="flex items-center">
            <Weight className="w-4 h-4 mr-1.5" />
            <span>{set.target_weight} kg</span>
          </div>
        </div>
      </div>
      {completed && (
        <div className="w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center">
          <Check className="w-4 h-4 text-white" strokeWidth={3} />
        </div>
      )}
    </div>
  );
};

// 训练动作卡片组件
const ExerciseCard = ({ exercise }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  
  const getIconComponent = (iconName) => {
    switch (iconName) {
      case 'dumbbell': return Dumbbell;
      case 'user': return User;
      default: return Dumbbell;
    }
  };

  const IconComponent = getIconComponent(exercise.icon_name);
  // 转换后端completed字段（0/1）为布尔值，确保兼容性
  const completedSets = exercise.sets.filter(set => {
    // 处理可能的格式：布尔值、数字0/1、字符串'0'/'1'
    return set.completed === true || set.completed === 1 || set.completed === '1';
  }).length;
  const totalSets = exercise.sets.length;
  const completionRate = totalSets > 0 ? Math.round((completedSets / totalSets) * 100) : 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden"
    >
      <div className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary-50 rounded-lg">
              <IconComponent className="w-6 h-6 text-primary-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">{exercise.name}</h3>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <div className="text-sm text-slate-500">完成度</div>
              <div className="text-lg font-bold text-primary-600">{completionRate}%</div>
            </div>
            <motion.button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
              whileTap={{ scale: 0.9 }}
            >
              <motion.div
                animate={{ rotate: isExpanded ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </motion.div>
            </motion.button>
          </div>
        </div>
        
        {/* 进度条 */}
        <div className="mb-4">
          <div className="flex justify-between text-sm text-slate-600 mb-1">
            <span>完成组数: {completedSets}/{totalSets}</span>
            <span>{completionRate}%</span>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-2">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${completionRate}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="bg-primary-500 h-2 rounded-full"
            />
          </div>
        </div>
        
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-2"
            >
              {exercise.sets.map((set, index) => (
                <SetRow 
                  key={set.id}
                  set={set}
                  setNumber={index + 1}
                  completed={set.completed === true || set.completed === 1 || set.completed === '1'}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// 统计卡片组件
const StatCard = ({ icon: Icon, title, value, subtitle, color = 'primary' }) => {
  const colorClasses = {
    primary: 'bg-primary-50 text-primary-600',
    green: 'bg-green-50 text-green-600',
    blue: 'bg-blue-50 text-blue-600',
    orange: 'bg-orange-50 text-orange-600'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-xl shadow-sm border border-slate-100 p-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-600 mb-1">{title}</p>
          <p className="text-2xl font-bold text-slate-900">{value}</p>
          {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </motion.div>
  );
};

// 主训练详情组件
const WorkoutDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [workout, setWorkout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (id) {
      loadWorkoutDetail();
    }
  }, [id]);

  const loadWorkoutDetail = async () => {
    try {
      const workoutData = await ApiService.getWorkoutDetails(id);
      console.log('API返回的训练数据:', workoutData);
      console.log('workout对象:', workoutData.workout);
      console.log('exercises数组:', workoutData.workout?.exercises);
      setWorkout(workoutData.workout);
    } catch (err) {
      console.error('加载训练详情失败:', err);
      setError('加载训练详情失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateWorkoutStats = () => {
    if (!workout) return {};

    console.log('计算统计信息时的workout对象:', workout);
    console.log('exercises数组:', workout.exercises);
    
    const totalExercises = workout.exercises?.length || 0;
    const totalSets = workout.exercises?.reduce((sum, ex) => sum + (ex.sets?.length || 0), 0) || 0;
    const completedSets = workout.exercises?.reduce((sum, ex) => 
      sum + (ex.sets?.filter(set => set.completed === 1 || set.completed === true).length || 0), 0
    ) || 0;
    const completionRate = totalSets > 0 ? Math.round((completedSets / totalSets) * 100) : 0;

    // 计算训练时长（假设每组合格需要2分钟）
    const estimatedDuration = Math.round(totalSets * 2);

    console.log('统计计算结果:', {
      totalExercises,
      totalSets,
      completedSets,
      completionRate,
      estimatedDuration
    });

    return {
      totalExercises,
      totalSets,
      completedSets,
      completionRate,
      estimatedDuration
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-100 p-4 md:p-10">
        <div className="max-w-4xl mx-auto">
          <div className="card p-8 text-center">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">加载失败</h2>
            <p className="text-slate-600 mb-6">{error}</p>
            <button 
              onClick={() => navigate('/dashboard')}
              className="btn-primary"
            >
              返回仪表板
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!workout) {
    return (
      <div className="min-h-screen bg-slate-100 p-4 md:p-10">
        <div className="max-w-4xl mx-auto">
          <div className="card p-8 text-center">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">训练不存在</h2>
            <p className="text-slate-600 mb-6">您要查看的训练可能已被删除或不存在</p>
            <button 
              onClick={() => navigate('/dashboard')}
              className="btn-primary"
            >
              返回仪表板
            </button>
          </div>
        </div>
      </div>
    );
  }

  const stats = calculateWorkoutStats();

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-10">
      <main className="max-w-4xl mx-auto">
        {/* 头部导航 */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center space-x-4 mb-6">
            <Link 
              to="/dashboard" 
              className="flex items-center space-x-2 text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>返回仪表板</span>
            </Link>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-extrabold text-slate-900 mb-2">
                训练详情
              </h1>
              <div className="flex items-center space-x-4 text-slate-600">
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>{formatDate(workout.workout_date)}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4" />
                  <span>约 {stats.estimatedDuration} 分钟</span>
                </div>
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-sm text-slate-500">总体完成度</div>
              <div className="text-2xl font-bold text-primary-600">{stats.completionRate}%</div>
            </div>
          </div>
        </motion.header>

        {/* 训练备注 */}
        {workout.notes && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card p-6 mb-8"
          >
            <div className="flex items-center space-x-2 mb-4">
              <FileText className="w-5 h-5 text-slate-600" />
              <h3 className="text-lg font-semibold text-slate-900">训练备注</h3>
            </div>
            <p className="text-slate-700 whitespace-pre-wrap">{workout.notes}</p>
          </motion.div>
        )}

        {/* 统计卡片 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          <StatCard
            icon={Dumbbell}
            title="动作数量"
            value={stats.totalExercises}
            color="primary"
          />
          <StatCard
            icon={Target}
            title="总组数"
            value={stats.totalSets}
            color="green"
          />
          <StatCard
            icon={Check}
            title="完成组数"
            value={stats.completedSets}
            color="blue"
          />
          <StatCard
            icon={TrendingUp}
            title="完成率"
            value={`${stats.completionRate}%`}
            color="orange"
          />
        </motion.div>

        {/* 动作列表 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          {workout.exercises && workout.exercises.length > 0 ? (
            workout.exercises.map((exercise, index) => (
              <ExerciseCard 
                key={exercise.id}
                exercise={exercise}
                index={index}
              />
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="card p-12 text-center"
            >
              <Dumbbell className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                暂无训练动作
              </h3>
              <p className="text-slate-600">
                这个训练还没有添加任何动作
              </p>
            </motion.div>
          )}
        </motion.div>
      </main>
    </div>
  );
};

export default WorkoutDetail;