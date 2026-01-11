import React, { useState } from 'react';
// 导入 framer-motion 库以实现丰富的动画
import { motion, AnimatePresence } from 'framer-motion';

// 导入精致的图标库: lucide-react
import { 
  ClipboardList, // 主标题图标
  Dumbbell,      // 力量训练
  User,          // 自重训练
  Repeat,        // 次数 (Reps)
  Weight,        // 重量 (Weight)
  Check,         // 完成
  Plus,          // 添加
  Trash2,        // 删除
  Target,         // 目标
  X              // 关闭模态框图标
} from 'lucide-react';

/*
 * =================================================================
 * 1. 核心组件：动画复选框 (Animated Checkbox)
 * =================================================================
 * 这是最能体现“丰富组件”和“动画”的地方
 */
const AnimatedCheckbox = ({ completed, onToggle }) => {
  return (
    <motion.div
      onClick={onToggle}
      className={`w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-colors duration-300 ease-in-out
        ${completed ? 'bg-sky-500' : 'bg-slate-200 hover:bg-slate-300'}
      `}
      whileTap={{ scale: 0.9 }} // 点击时的缩小动画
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

/*
 * =================================================================
 * 2. 核心组件：训练组行 (Set Row)
 * =================================================================
 * 显示：组数、目标、完成状态
 */
const SetRow = ({ set, setNumber, onToggle, onSetChange }) => {
  return (
    // 'layout' 属性是 Framer Motion 的核心，它能自动为位置变化添加动画
    <motion.div
      layout 
      initial={{ opacity: 0, y: 10 }} // 初始状态
      animate={{ opacity: 1, y: 0 }} // 动画进入
      exit={{ opacity: 0, x: -20 }} // 动画退出
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={`flex items-center justify-between p-4 rounded-lg ${
        set.completed ? 'bg-sky-50' : 'bg-white' // 完成后背景色变化
      }`}
    >
      <div className="flex items-center space-x-4">
        <span className={`text-lg font-bold ${
          set.completed ? 'text-sky-600 line-through' : 'text-slate-800' // 完成后划线
        }`}>
          第 {setNumber} 组
        </span>
        <div className={`flex items-center space-x-4 ${set.completed ? 'text-slate-400 line-through' : 'text-slate-500'}`}>
          {/* 目标次数 */}
          <div className="flex items-center">
            <Target className="w-4 h-4 mr-1.5" />
            <input
              type="number"
              value={set.targetReps}
              onChange={(e) => onSetChange('targetReps', e.target.value)}
              disabled={set.completed}
              className="w-16 bg-transparent p-0.5 rounded text-slate-600 text-center focus:outline-none focus:bg-white focus:ring-1 focus:ring-sky-500 disabled:bg-transparent disabled:text-slate-400"
              aria-label="Target reps"
            />
            <span>次</span>
          </div>
          {/* 目标重量 */}
          <div className="flex items-center">
            <Weight className="w-4 h-4 mr-1.5" />
            <input
              type="number"
              value={set.targetWeight}
              onChange={(e) => onSetChange('targetWeight', e.target.value)}
              disabled={set.completed}
              className="w-16 bg-transparent p-0.5 rounded text-slate-600 text-center focus:outline-none focus:bg-white focus:ring-1 focus:ring-sky-500 disabled:bg-transparent disabled:text-slate-400"
              aria-label="Target weight"
            />
            <span>kg</span>
          </div>
        </div>
      </div>
      {/* 动画复选框组件 */}
      <AnimatedCheckbox completed={set.completed} onToggle={onToggle} />
    </motion.div>
  );
};

/*
 * =================================================================
 * 3. 核心组件：训练动作卡片 (Exercise Card)
 * =================================================================
 * 管理一个动作的所有组数 (sets)
 */
const ExerciseCard = ({ exercise, onDelete }) => {
  const [sets, setSets] = useState([
    { id: 1, targetReps: 10, targetWeight: 50, completed: false },
  ]);

  // 切换一组的完成状态
  const handleToggleSet = (setId) => {
    setSets(sets.map(s => 
      s.id === setId ? { ...s, completed: !s.completed } : s
    ));
  };

  // --- 新增：处理组数内容（次数、重量）的变化 ---
  const handleSetChange = (setId, field, value) => {
    // 确保值是数字
    const numValue = parseInt(value, 10);
    // 允许清空输入框 (设为0)，但阻止非数字输入
    if (isNaN(numValue) && value !== '') return; 

    setSets(sets.map(s =>
      s.id === setId ? { ...s, [field]: value === '' ? 0 : numValue } : s
    ));
  };

  // 添加新的一组
  const handleAddSet = () => {
    const newSetId = sets.length > 0 ? Math.max(...sets.map(s => s.id)) + 1 : 1;
    // 默认复制上一组的配置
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
  };

  return (
    <motion.div
      layout // 自动动画
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ type: 'spring', duration: 0.4 }}
      className="bg-white rounded-xl shadow-md overflow-hidden"
    >
      {/* 卡片头部：动作名称和图标 */}
      <div className="p-5 flex justify-between items-center border-b border-slate-100">
        <div className="flex items-center space-x-3">
          <exercise.icon className="w-8 h-8 text-sky-500" />
          <h2 className="text-2xl font-bold text-slate-900">{exercise.name}</h2>
        </div>
        <button 
          onClick={onDelete} 
          className="text-slate-400 hover:text-red-500 transition-colors rounded-full p-1 hover:bg-red-100"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
      
      {/* 组数清单 */}
      <div className="p-4 space-y-3 bg-slate-50">
        {/* AnimatePresence 用于包裹列表，以实现添加/删除时的动画 */}
        <AnimatePresence>
          {sets.map((set, index) => (
            <SetRow 
              key={set.id}
              set={set}
              setNumber={index + 1}
              onToggle={() => handleToggleSet(set.id)}
              onSetChange={(field, value) => handleSetChange(set.id, field, value)}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* 卡片底部：添加组按钮 */}
      <div className="p-4 bg-white border-t border-slate-100">
        <motion.button
          onClick={handleAddSet}
          className="w-full flex items-center justify-center px-4 py-3 bg-sky-100 text-sky-700 font-semibold rounded-lg transition-all duration-300"
          whileHover={{ backgroundColor: '#bae6fd' }} // 悬停动画
          whileTap={{ scale: 0.98 }} // 点击动画
        >
          <Plus className="w-5 h-5 mr-2" />
          添加一组
        </motion.button>
      </div>
    </motion.div>
  );
};

/*
 * =================================================================
 * 4. 新组件：添加动作模态框 (Add Exercise Modal)
 * =================================================================
 */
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

  const SelectedIcon = icon; // 辅助变量，用于渲染组件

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
            {/* 头部 */}
            <div className="flex justify-between items-center p-5 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900">添加新动作</h3>
              <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            {/* 表单内容 */}
            <div className="p-6 space-y-5">
              {/* 动作名称输入 */}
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
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                />
              </div>
              
              {/* 图标选择 */}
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
                          ${isSelected ? 'border-sky-500 bg-sky-50' : 'border-slate-200 bg-white hover:border-slate-300'}
                        `}
                      >
                        <option.component className={`w-5 h-5 ${isSelected ? 'text-sky-500' : 'text-slate-500'}`} />
                        <span className={`font-medium ${isSelected ? 'text-sky-600' : 'text-slate-700'}`}>
                          {option.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 底部按钮 */}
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
                className="px-5 py-2.5 font-semibold text-white bg-sky-500 rounded-lg hover:bg-sky-600 disabled:bg-slate-300 disabled:cursor-not-allowed"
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


/*
 * =================================================================
 * 主应用组件 (Main App Component)
 * =================================================================
 */
export default function WorkoutTrackerApp() {
  const [exercises, setExercises] = useState([
    { id: 1, name: '杠铃卧推', icon: Dumbbell },
    { id: 2, name: '引体向上', icon: User },
  ]);

  // --- 新增状态用于模态框 ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newExerciseName, setNewExerciseName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState(() => Dumbbell); // 默认图标

  // --- 修改：打开模态框，而不是直接添加 ---
  const handleAddExercise = () => {
    setIsModalOpen(true);
  };

  // --- 新增：关闭模态框并重置状态 ---
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setNewExerciseName('');
    setSelectedIcon(() => Dumbbell); // 重置为默认图标
  };
  
  // --- 新增：确认添加新动作 ---
  const handleConfirmAdd = () => {
    if (!newExerciseName.trim()) return; // 防止添加空名称

    const newId = exercises.length > 0 ? Math.max(...exercises.map(e => e.id)) + 1 : 1;
    const newExercise = {
      id: newId, 
      name: newExerciseName, 
      icon: selectedIcon // 使用选择的图标
    };
    setExercises([...exercises, newExercise]);
    
    handleCloseModal(); // 关闭模态框
  };

  // 删除动作
  const handleDeleteExercise = (id) => {
    setExercises(exercises.filter(e => e.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-10 font-sans">
      <main className="max-w-2xl mx-auto">
        {/* 1. 顶部标题 */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex items-center space-x-3"
        >
          <ClipboardList className="w-10 h-10 text-sky-600" />
          <h1 className="text-4xl font-extrabold text-slate-900">
            今日训练清单
          </h1>
        </motion.header>
        
        {/* 2. 训练动作列表 */}
        <div className="space-y-6">
          <AnimatePresence>
            {exercises.map(exercise => (
              <ExerciseCard 
                key={exercise.id}
                exercise={exercise}
                onDelete={() => handleDeleteExercise(exercise.id)}
              />
            ))}
          </AnimatePresence>
        </div>

        {/* 3. 添加新动作按钮 */}
        <div className="mt-8">
          <motion.button
            onClick={handleAddExercise}
            className="w-full px-6 py-4 bg-white text-slate-700 font-semibold rounded-xl shadow-sm border border-slate-200 flex items-center justify-center"
            whileHover={{ 
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
              borderColor: '#cbd5e1'
            }} // 悬停动画
            whileTap={{ scale: 0.98 }} // 点击动画
          >
            <Plus className="w-5 h-5 mr-2" />
            添加新动作
          </motion.button>
        </div>
        
        {/* 4. 页脚 */}
        <footer className="text-center py-10 mt-8 text-slate-500">
            © {new Date().getFullYear()} · 专注每一次重复
        </footer>
      </main>

      {/* --- 新增：渲染模态框 --- */}
      <AddExerciseModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onConfirm={handleConfirmAdd}
        name={newExerciseName}
        setName={setNewExerciseName}
        icon={selectedIcon}
        setIcon={setSelectedIcon}
      />
    </div>
  );
}