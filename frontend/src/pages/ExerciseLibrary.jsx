import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Plus, 
  Dumbbell, 
  User, 
  Target, 
  Weight, 
  Edit3, 
  Trash2, 
  X,
  Filter,
  SortAsc,
  SortDesc
} from 'lucide-react';
import { ApiService } from '../services/api';

// 动作卡片组件
const ExerciseCard = ({ exercise, onEdit, onDelete }) => {
  const [isHovered, setIsHovered] = useState(false);
  
  const getIconComponent = (iconName) => {
    switch (iconName) {
      case 'dumbbell': return Dumbbell;
      case 'user': return User;
      default: return Dumbbell;
    }
  };

  const IconComponent = getIconComponent(exercise.icon_name);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -2, boxShadow: '0 10px 25px -3px rgb(0 0 0 / 0.1)' }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden"
    >
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary-50 rounded-lg">
              <IconComponent className="w-6 h-6 text-primary-600" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">{exercise.name}</h3>
          </div>
          
          <AnimatePresence>
            {isHovered && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex space-x-1"
              >
                <motion.button
                  onClick={() => onEdit(exercise)}
                  className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                  whileTap={{ scale: 0.9 }}
                >
                  <Edit3 className="w-4 h-4" />
                </motion.button>
                <motion.button
                  onClick={() => onDelete(exercise.id)}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  whileTap={{ scale: 0.9 }}
                >
                  <Trash2 className="w-4 h-4" />
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        <div className="grid grid-cols-2 gap-4 text-sm text-slate-600">
          <div className="flex items-center">
            <Target className="w-4 h-4 mr-2 text-primary-500" />
            <span>推荐次数: 8-12</span>
          </div>
          <div className="flex items-center">
            <Weight className="w-4 h-4 mr-2 text-primary-500" />
            <span>推荐重量: 适中</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// 添加/编辑动作模态框
const ExerciseModal = ({ 
  isOpen, 
  onClose, 
  onSave, 
  exercise, 
  name, 
  setName, 
  icon, 
  setIcon 
}) => {
  const isEditing = !!exercise;
  const iconOptions = [
    { component: Dumbbell, label: '力量训练', value: 'dumbbell' },
    { component: User, label: '自重训练', value: 'user' },
  ];

  const SelectedIcon = iconOptions.find(opt => opt.value === icon)?.component || Dumbbell;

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
              <h3 className="text-xl font-bold text-slate-900">
                {isEditing ? '编辑动作' : '添加新动作'}
              </h3>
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
                  选择图标类型
                </span>
                <div className="grid grid-cols-2 gap-3">
                  {iconOptions.map((option) => {
                    const isSelected = icon === option.value;
                    return (
                      <button
                        key={option.value}
                        onClick={() => setIcon(option.value)}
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
                onClick={onSave}
                disabled={!name.trim()}
                className="px-5 py-2.5 font-semibold text-white bg-primary-500 rounded-lg hover:bg-primary-600 disabled:bg-slate-300 disabled:cursor-not-allowed"
                whileTap={{ scale: 0.98 }}
              >
                {isEditing ? '保存更改' : '确认添加'}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// 主动作库组件
const ExerciseLibrary = () => {
  const [exercises, setExercises] = useState([]);
  const [filteredExercises, setFilteredExercises] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExercise, setEditingExercise] = useState(null);
  const [newExerciseName, setNewExerciseName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('dumbbell');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadExercises();
  }, []);

  useEffect(() => {
    filterAndSortExercises();
  }, [exercises, searchTerm, sortBy, sortOrder]);

  const loadExercises = async () => {
    try {
      const exercisesData = await ApiService.getExercises();
      setExercises(exercisesData.exercises || []);
    } catch (error) {
      console.error('加载动作库失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortExercises = () => {
    let filtered = exercises;

    // 搜索过滤
    if (searchTerm) {
      filtered = filtered.filter(exercise =>
        exercise.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // 排序
    filtered = [...filtered].sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'created_at':
          aValue = new Date(a.created_at);
          bValue = new Date(b.created_at);
          break;
        default:
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
      }

      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    setFilteredExercises(filtered);
  };

  const handleAddExercise = () => {
    setEditingExercise(null);
    setNewExerciseName('');
    setSelectedIcon('dumbbell');
    setIsModalOpen(true);
  };

  const handleEditExercise = (exercise) => {
    setEditingExercise(exercise);
    setNewExerciseName(exercise.name);
    setSelectedIcon(exercise.icon_name || 'dumbbell');
    setIsModalOpen(true);
  };

  const handleSaveExercise = async () => {
    if (!newExerciseName.trim()) return;

    try {
      if (editingExercise) {
        // 编辑现有动作
        await ApiService.updateExercise(editingExercise.id, {
          name: newExerciseName,
          icon_name: selectedIcon
        });
        
        setExercises(exercises.map(ex => 
          ex.id === editingExercise.id 
            ? { ...ex, name: newExerciseName, icon_name: selectedIcon }
            : ex
        ));
      } else {
        // 添加新动作
        const newExercise = await ApiService.createExercise({
          name: newExerciseName,
          icon_name: selectedIcon
        });
        
        setExercises([...exercises, newExercise.exercise]);
      }
      
      handleCloseModal();
    } catch (error) {
      console.error('保存动作失败:', error);
    }
  };

  const handleDeleteExercise = async (exerciseId) => {
    if (window.confirm('确定要删除这个动作吗？此操作不可撤销。')) {
      try {
        await ApiService.deleteExercise(exerciseId);
        setExercises(exercises.filter(ex => ex.id !== exerciseId));
      } catch (error) {
        console.error('删除动作失败:', error);
      }
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingExercise(null);
    setNewExerciseName('');
    setSelectedIcon('dumbbell');
  };

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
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
      <main className="max-w-6xl mx-auto">
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Dumbbell className="w-10 h-10 text-primary-600" />
              <h1 className="text-4xl font-extrabold text-slate-900">动作库</h1>
            </div>
            <motion.button
              onClick={handleAddExercise}
              className="btn-primary flex items-center space-x-2"
              whileTap={{ scale: 0.98 }}
            >
              <Plus className="w-5 h-5" />
              <span>添加动作</span>
            </motion.button>
          </div>
        </motion.header>

        {/* 搜索和筛选栏 */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-6 mb-8"
        >
          <div className="flex flex-col md:flex-row gap-4">
            {/* 搜索框 */}
            <div className="flex-1 relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="搜索动作名称..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            
            {/* 排序选项 */}
            <div className="flex space-x-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="name">按名称排序</option>
                <option value="created_at">按创建时间排序</option>
              </select>
              
              <motion.button
                onClick={toggleSortOrder}
                className="px-4 py-3 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
                whileTap={{ scale: 0.98 }}
              >
                {sortOrder === 'asc' ? <SortAsc className="w-5 h-5" /> : <SortDesc className="w-5 h-5" />}
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* 动作网格 */}
        {filteredExercises.length > 0 ? (
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence>
              {filteredExercises.map((exercise) => (
                <ExerciseCard
                  key={exercise.id}
                  exercise={exercise}
                  onEdit={handleEditExercise}
                  onDelete={handleDeleteExercise}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="card p-12 text-center"
          >
            <Dumbbell className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-900 mb-2">
              {searchTerm ? '没有找到匹配的动作' : '动作库为空'}
            </h3>
            <p className="text-slate-600 mb-6">
              {searchTerm 
                ? '尝试使用不同的搜索词或添加新动作' 
                : '点击上方按钮添加您的第一个动作'
              }
            </p>
            {!searchTerm && (
              <motion.button
                onClick={handleAddExercise}
                className="btn-primary inline-flex items-center space-x-2"
                whileTap={{ scale: 0.98 }}
              >
                <Plus className="w-5 h-5" />
                <span>添加动作</span>
              </motion.button>
            )}
          </motion.div>
        )}

        <ExerciseModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          onSave={handleSaveExercise}
          exercise={editingExercise}
          name={newExerciseName}
          setName={setNewExerciseName}
          icon={selectedIcon}
          setIcon={setSelectedIcon}
        />
      </main>
    </div>
  );
};

export default ExerciseLibrary;