import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  ClipboardList, 
  Dumbbell, 
  User, 
  Repeat, 
  Weight, 
  Check, 
  Plus, 
  Trash2, 
  Target,
  X,
  Calendar,
  Clock
} from 'lucide-react';
import { ApiService } from '../../services/api';

// 动画复选框组件
const AnimatedCheckbox = ({ completed, onToggle }) => {
  return (
    <motion.div
      onClick={onToggle}
      className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-colors duration-300 ease-in-out
        ${completed ? 'bg-primary-500' : 'bg-slate-200 hover:bg-slate-300'}
      `}
      whileTap={{ scale: 0.9 }}
    >
      <AnimatePresence>
        {completed && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          >
            <Check className="w-6 h-6 text-white" strokeWidth={3} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// 训练组行组件
const SetRow = ({ set, setNumber, onToggle, onSetChange, onDelete }) => {
  return (
    <motion.div
      layout 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={`flex items-center justify-between p-4 rounded-lg ${
        set.completed ? 'bg-primary-50' : 'bg-white'
      }`}
    >
      <div className="flex items-center space-x-4">
        <span className={`text-lg font-bold ${
          set.completed ? 'text-primary-600 line-through' : 'text-slate-800'
        }`}>
          第 {setNumber} 组
        </span>
        <div className={`flex items-center space-x-4 ${set.completed ? 'text-slate-400 line-through' : 'text-slate-500'}`}>
          <div className="flex items-center">
            <Target className="w-4 h-4 mr-1.5" />
            <input
              type="number"
              value={set.targetReps}
              onChange={(e) => onSetChange('targetReps', e.target.value)}
              disabled={set.completed}
              className="w-16 bg-transparent p-0.5 rounded text-slate-600 text-center focus:outline-none focus:bg-white focus:ring-1 focus:ring-primary-500 disabled:bg-transparent disabled:text-slate-400"
              aria-label="目标次数"
            />
            <span>次</span>
          </div>
          <div className="flex items-center">
            <Weight className="w-4 h-4 mr-1.5" />
            <input
              type="number"
              value={set.targetWeight}
              onChange={(e) => onSetChange('targetWeight', e.target.value)}
              disabled={set.completed}
              className="w-16 bg-transparent p-0.5 rounded text-slate-600 text-center focus:outline-none focus:bg-white focus:ring-1 focus:ring-primary-500 disabled:bg-transparent disabled:text-slate-400"
              aria-label="目标重量"
            />
            <span>kg</span>
          </div>
        </div>
      </div>
      <div className="flex items-center space-x-3">
        <AnimatedCheckbox completed={set.completed} onToggle={onToggle} />
        {onDelete && (
          <button 
            onClick={onDelete}
            className="text-slate-400 hover:text-red-500 transition-colors rounded-full p-1 hover:bg-red-100"
            aria-label="删除组数"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </motion.div>
  );
};

// 训练动作卡片组件
const ExerciseCard = ({ exercise, onDelete, onUpdateSet }) => {
  // 转换后端组数数据格式为前端期望的格式
  const transformSets = (backendSets) => {
    if (!backendSets || !Array.isArray(backendSets) || backendSets.length === 0) {
      // 当没有后端数据时，返回空数组，避免使用硬编码ID导致404错误
      return [];
    }
    
    return backendSets.map(set => ({
      id: set.id,
      targetReps: set.target_reps || set.targetReps || 10,
      targetWeight: set.target_weight || set.targetWeight || 50,
      completed: set.completed === 1 || set.completed === true
    }));
  };
  
  const [sets, setSets] = useState(transformSets(exercise.sets));

  const handleToggleSet = async (setId) => {
    const updatedSets = sets.map(s => 
      s.id === setId ? { ...s, completed: !s.completed } : s
    );
    setSets(updatedSets);
    
    // 更新到后端
    if (onUpdateSet) {
      await onUpdateSet(exercise.id, setId, updatedSets.find(s => s.id === setId));
    }
  };

  const handleSetChange = (setId, field, value) => {
    const numValue = parseInt(value, 10);
    if (isNaN(numValue) && value !== '') return;

    const updatedSets = sets.map(s =>
      s.id === setId ? { ...s, [field]: value === '' ? 0 : numValue } : s
    );
    setSets(updatedSets);
  };

  const handleDeleteSet = async (setId) => {
    try {
      // 调用后端API删除组数
      await ApiService.deleteSet(setId);
      
      // 从前端状态中移除组数
      const updatedSets = sets.filter(s => s.id !== setId);
      setSets(updatedSets);
    } catch (error) {
      console.error('删除组数失败:', error);
      // 如果后端调用失败，使用前端逻辑作为降级方案
      const updatedSets = sets.filter(s => s.id !== setId);
      setSets(updatedSets);
    }
  };

  const handleAddSet = async () => {
    try {
      const lastSet = sets[sets.length - 1] || { targetReps: 10, targetWeight: 50 };
      
      // 调用后端API添加新组数
      const response = await ApiService.addSetToExercise(exercise.id, {
        target_reps: lastSet.targetReps,
        target_weight: lastSet.targetWeight
      });
      
      // 使用后端返回的组数数据更新前端状态
      const newSet = {
        id: response.set.id,
        targetReps: response.set.target_reps,
        targetWeight: response.set.target_weight,
        completed: response.set.completed === 1
      };
      
      setSets([...sets, newSet]);
    } catch (error) {
      console.error('添加组数失败:', error);
      // 如果后端调用失败，使用前端逻辑作为降级方案
      const newSetId = sets.length > 0 ? Math.max(...sets.map(s => s.id)) + 1 : Date.now();
      const lastSet = sets[sets.length - 1] || { targetReps: 10, targetWeight: 50 };
      setSets([
        ...sets,
        { 
          id: newSetId, 
          targetReps: lastSet.targetReps, 
          targetWeight: lastSet.targetWeight, 
          completed: false 
        }
      ]);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ type: 'spring', duration: 0.4 }}
      className="bg-white rounded-xl shadow-md overflow-hidden"
    >
      <div className="p-5 flex justify-between items-center border-b border-slate-100">
        <div className="flex items-center space-x-3">
          <exercise.icon className="w-8 h-8 text-primary-500" />
          <h2 className="text-2xl font-bold text-slate-900">{exercise.name}</h2>
        </div>
        <button 
          onClick={onDelete} 
          className="text-slate-400 hover:text-red-500 transition-colors rounded-full p-1 hover:bg-red-100"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
      
      <div className="p-4 space-y-3 bg-slate-50">
        <AnimatePresence>
          {sets.map((set, index) => (
            <SetRow 
              key={set.id}
              set={set}
              setNumber={index + 1}
              onToggle={() => handleToggleSet(set.id)}
              onSetChange={(field, value) => handleSetChange(set.id, field, value)}
              onDelete={() => handleDeleteSet(set.id)}
            />
          ))}
        </AnimatePresence>
      </div>

      <div className="p-4 bg-white border-t border-slate-100">
        <motion.button
          onClick={handleAddSet}
          className="w-full flex items-center justify-center px-4 py-3 bg-primary-100 text-primary-700 font-semibold rounded-lg transition-all duration-300"
          whileHover={{ backgroundColor: '#bae6fd' }}
          whileTap={{ scale: 0.98 }}
        >
          <Plus className="w-5 h-5 mr-2" />
          添加一组
        </motion.button>
      </div>
    </motion.div>
  );
};

// 添加动作模态框
const AddExerciseModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  name, 
  setName, 
  icon, 
  setIcon 
}) => {
  const iconOptions = [
    { component: Dumbbell, label: '力量训练' },
    { component: User, label: '自重训练' },
  ];

  const SelectedIcon = icon;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-xl shadow-2xl w-full max-w-md"
          >
            <div className="flex justify-between items-center p-5 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900">添加新动作</h3>
              <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 space-y-5">
              <div>
                <label htmlFor="exerciseName" className="block text-sm font-semibold text-slate-700 mb-2">
                  动作名称
                </label>
                <input
                  type="text"
                  id="exerciseName"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="例如：杠铃卧推"
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <span className="block text-sm font-semibold text-slate-700 mb-2">
                  选择图标
                </span>
                <div className="flex space-x-3">
                  {iconOptions.map((option) => {
                    const isSelected = icon === option.component;
                    return (
                      <button
                        key={option.label}
                        onClick={() => setIcon(option.component)}
                        className={`flex items-center space-x-2 px-4 py-3 rounded-lg border-2 transition-all
                          ${isSelected ? 'border-primary-500 bg-primary-50' : 'border-slate-200 bg-white hover:border-slate-300'}
                        `}
                      >
                        <option.component className={`w-5 h-5 ${isSelected ? 'text-primary-500' : 'text-slate-500'}`} />
                        <span className={`font-medium ${isSelected ? 'text-primary-600' : 'text-slate-700'}`}>
                          {option.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 p-5 bg-slate-50 border-t border-slate-100 rounded-b-xl">
              <motion.button
                onClick={onClose}
                className="px-5 py-2.5 font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                whileTap={{ scale: 0.98 }}
              >
                取消
              </motion.button>
              <motion.button
                onClick={onConfirm}
                disabled={!name.trim()}
                className="px-5 py-2.5 font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-600 disabled:bg-slate-300 disabled:cursor-not-allowed"
                whileTap={{ scale: 0.98 }}
              >
                确认添加
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// 主训练追踪组件
const WorkoutTracker = () => {
  const [currentWorkout, setCurrentWorkout] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isNotesModalOpen, setIsNotesModalOpen] = useState(false);
  const [newExerciseName, setNewExerciseName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState(() => Dumbbell);
  const [workoutNotes, setWorkoutNotes] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadWorkouts();
  }, []);

  const loadWorkouts = async () => {
    try {
      const workoutsData = await ApiService.getWorkouts();
      setWorkouts(workoutsData.workouts || []);
    } catch (error) {
      console.error('加载训练记录失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const startNewWorkout = async (notes = '') => {
    try {
      const workoutData = await ApiService.createWorkout({ notes });
      setCurrentWorkout(workoutData.workout);
      setExercises([]);
      setWorkoutNotes(''); // 重置备注
    } catch (error) {
      console.error('创建训练失败:', error);
    }
  };

  const handleAddExercise = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setNewExerciseName('');
    setSelectedIcon(() => Dumbbell);
  };

  const handleOpenNotesModal = () => {
    setIsNotesModalOpen(true);
  };

  const handleCloseNotesModal = () => {
    setIsNotesModalOpen(false);
    setWorkoutNotes('');
  };

  const handleConfirmNotes = () => {
    if (workoutNotes.trim()) {
      startNewWorkout(workoutNotes.trim());
    } else {
      startNewWorkout();
    }
    setIsNotesModalOpen(false);
  };
  
  const handleConfirmAdd = async () => {
    if (!newExerciseName.trim() || !currentWorkout) return;

    try {
      let exerciseLibraryId;
      
      // 首先检查动作库中是否已存在同名动作
      const existingExercises = await ApiService.getExercises();
      const existingExercise = existingExercises.exercises?.find(
        ex => ex.name.toLowerCase() === newExerciseName.toLowerCase()
      );
      
      if (existingExercise) {
        // 如果动作已存在，使用现有的动作ID
        exerciseLibraryId = existingExercise.id;
      } else {
        // 如果动作不存在，创建新动作到动作库
        const exerciseData = await ApiService.createExercise({
          name: newExerciseName,
          icon_name: selectedIcon === Dumbbell ? 'dumbbell' : 'user'
        });
        exerciseLibraryId = exerciseData.exercise.id;
      }

      // 然后添加到当前训练，传递第一组的完成状态（默认为false）
      const workoutExercise = await ApiService.addExerciseToWorkout(
        currentWorkout.id,
        {
          exercise_library_id: exerciseLibraryId,
          target_reps: 10,
          target_weight: 50,
          completed: false // 默认第一组为未完成状态
        }
      );

      const newExercise = {
        id: workoutExercise.exercise.id,
        name: newExerciseName,
        icon: selectedIcon,
        sets: workoutExercise.exercise.sets || [{ id: 1, targetReps: 10, targetWeight: 50, completed: false }]
      };

      setExercises([...exercises, newExercise]);
      handleCloseModal();
    } catch (error) {
      console.error('添加动作失败:', error);
    }
  };

  const handleDeleteExercise = (id) => {
    setExercises(exercises.filter(e => e.id !== id));
  };

  const handleUpdateSet = async (exerciseId, setId, setData) => {
    try {
      // 调用后端API更新组数状态
      await ApiService.updateSetStatus(setId, {
        target_reps: setData.targetReps,
        target_weight: setData.targetWeight,
        completed: setData.completed ? 1 : 0
      });
    } catch (error) {
      console.error('更新组数状态失败:', error);
      // 如果后端调用失败，可以在这里添加降级方案
    }
  };

  const handleCompleteWorkout = async () => {
    try {
      // 这里可以添加训练完成后的逻辑，比如更新训练记录
      // 目前训练数据已经自动保存到数据库，只需返回仪表板
      setCurrentWorkout(null);
      setExercises([]);
      await loadWorkouts(); // 重新加载训练记录
    } catch (error) {
      console.error('完成训练失败:', error);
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
    <div className="min-h-screen bg-slate-100 p-4 md:p-10">
      <main className="max-w-4xl mx-auto">
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <ClipboardList className="w-10 h-10 text-primary-600" />
              <h1 className="text-4xl font-extrabold text-slate-900">
                {currentWorkout ? '当前训练' : '训练追踪'}
              </h1>
            </div>
            {!currentWorkout && (
              <motion.button
                onClick={handleOpenNotesModal}
                className="btn-primary flex items-center space-x-2"
                whileTap={{ scale: 0.98 }}
              >
                <Plus className="w-5 h-5" />
                <span>开始新训练</span>
              </motion.button>
            )}
          </div>
        </motion.header>

        {currentWorkout ? (
          <>
            <div className="space-y-6">
              <AnimatePresence>
                {exercises.map(exercise => (
                  <ExerciseCard 
                    key={exercise.id}
                    exercise={exercise}
                    onDelete={() => handleDeleteExercise(exercise.id)}
                    onUpdateSet={handleUpdateSet}
                  />
                ))}
              </AnimatePresence>
            </div>

            <div className="mt-8 space-y-4">
              <motion.button
                onClick={handleAddExercise}
                className="w-full px-6 py-4 bg-white text-slate-700 font-semibold rounded-xl shadow-sm border border-slate-200 flex items-center justify-center"
                whileHover={{ 
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
                  borderColor: '#cbd5e1'
                }}
                whileTap={{ scale: 0.98 }}
              >
                <Plus className="w-5 h-5 mr-2" />
                添加新动作
              </motion.button>
              
              <motion.button
                onClick={handleCompleteWorkout}
                className="w-full px-6 py-4 bg-green-500 text-white font-semibold rounded-xl shadow-sm flex items-center justify-center hover:bg-green-600"
                whileHover={{ 
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)'
                }}
                whileTap={{ scale: 0.98 }}
              >
                <Check className="w-5 h-5 mr-2" />
                完成训练
              </motion.button>
            </div>
          </>
        ) : workouts.length > 0 ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">训练记录</h2>
              <span className="text-slate-600">共 {workouts.length} 个训练</span>
            </div>
            
            <div className="space-y-4">
              {workouts.map((workout, index) => (
                <motion.div
                  key={workout.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="card p-6 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => window.location.href = `/workout/${workout.id}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <Calendar className="w-6 h-6 text-primary-500" />
                      <div>
                        <h3 className="font-semibold text-slate-900">
                          训练 #{workout.id}
                        </h3>
                        <p className="text-slate-600">
                          {new Date(workout.workout_date).toLocaleDateString('zh-CN')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4 text-slate-600">
                      <div className="flex items-center space-x-2">
                        <Target className="w-4 h-4" />
                        <span>{workout.exercise_count || 0} 个动作</span>
                      </div>
                      <Link
                        to={`/workout/${workout.id}`}
                        className="text-primary-500 hover:text-primary-600 font-medium"
                        onClick={(e) => e.stopPropagation()}
                      >
                        查看详情
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        ) : (
          <div className="card p-8 text-center">
            <Dumbbell className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              开始您的第一个训练
            </h3>
            <p className="text-slate-600 mb-6">
              点击上方按钮开始记录您的训练进度
            </p>
            <motion.button
              onClick={handleOpenNotesModal}
              className="btn-primary inline-flex items-center space-x-2"
              whileTap={{ scale: 0.98 }}
            >
              <Plus className="w-5 h-5" />
              <span>开始训练</span>
            </motion.button>
          </div>
        )}

        <AddExerciseModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onConfirm={handleConfirmAdd}
          name={newExerciseName}
          setName={setNewExerciseName}
          icon={selectedIcon}
          setIcon={setSelectedIcon}
        />

        {/* 备注输入模态框 */}
        <AnimatePresence>
          {isNotesModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-2xl shadow-xl w-full max-w-md"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-semibold text-slate-900">添加训练备注</h3>
                    <button
                      onClick={handleCloseNotesModal}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="workoutNotes" className="block text-sm font-semibold text-slate-700 mb-2">
                        训练备注（可选）
                      </label>
                      <textarea
                        id="workoutNotes"
                        value={workoutNotes}
                        onChange={(e) => setWorkoutNotes(e.target.value)}
                        placeholder="例如：今天的训练重点是胸肌，感觉状态不错..."
                        rows={4}
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end space-x-3 p-5 bg-slate-50 border-t border-slate-100 rounded-b-xl">
                  <motion.button
                    onClick={handleCloseNotesModal}
                    className="px-5 py-2.5 font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                    whileTap={{ scale: 0.98 }}
                  >
                    取消
                  </motion.button>
                  <motion.button
                    onClick={handleConfirmNotes}
                    className="px-5 py-2.5 font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-600"
                    whileTap={{ scale: 0.98 }}
                  >
                    开始训练
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default WorkoutTracker;