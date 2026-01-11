const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api';

// 测试数据
const testUser = {
  username: 'testuser_' + Date.now(),
  email: `test${Date.now()}@example.com`,
  password: 'testpassword123'
};

let authToken = '';
let userId = '';
let workoutId = '';
let exerciseId = '';
let setId = '';

// 测试函数
async function testAPI() {
  console.log('🧪 开始 API 测试...\n');

  try {
    // 1. 测试健康检查
    console.log('1. 测试健康检查端点...');
    const healthResponse = await axios.get(`${BASE_URL.replace('/api', '')}/health`);
    console.log('✅ 健康检查通过:', healthResponse.data);

    // 2. 测试用户注册
    console.log('\n2. 测试用户注册...');
    const registerResponse = await axios.post(`${BASE_URL}/users/register`, testUser);
    console.log('✅ 用户注册成功:', registerResponse.data.message);
    authToken = registerResponse.data.token;
    userId = registerResponse.data.user.id;

    // 3. 测试用户登录
    console.log('\n3. 测试用户登录...');
    const loginResponse = await axios.post(`${BASE_URL}/users/login`, {
      username: testUser.username,
      password: testUser.password
    });
    console.log('✅ 用户登录成功:', loginResponse.data.message);

    // 4. 测试获取当前用户信息
    console.log('\n4. 测试获取当前用户信息...');
    const userResponse = await axios.get(`${BASE_URL}/users/me`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ 获取用户信息成功:', userResponse.data.user.username);

    // 5. 测试创建训练记录
    console.log('\n5. 测试创建训练记录...');
    const workoutResponse = await axios.post(`${BASE_URL}/workouts`, 
      { notes: '测试训练记录' },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    console.log('✅ 创建训练记录成功:', workoutResponse.data.message);
    workoutId = workoutResponse.data.workout.id;

    // 6. 测试创建动作到动作库
    console.log('\n6. 测试创建动作到动作库...');
    const exerciseResponse = await axios.post(`${BASE_URL}/exercises`, 
      { name: '测试卧推', icon_name: 'dumbbell' },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    console.log('✅ 创建动作成功:', exerciseResponse.data.message);
    exerciseId = exerciseResponse.data.exercise.id;

    // 7. 测试在训练中添加动作
    console.log('\n7. 测试在训练中添加动作...');
    const addExerciseResponse = await axios.post(
      `${BASE_URL}/exercises/workouts/${workoutId}/exercises`,
      { 
        exercise_library_id: exerciseId,
        target_reps: 10,
        target_weight: 50
      },
      { headers: { Authorization: `Bearer ${authToken}` } }
    );
    console.log('✅ 添加动作到训练成功:', addExerciseResponse.data.message);
    const workoutExerciseId = addExerciseResponse.data.exercise.id;

    // 8. 测试获取训练记录
    console.log('\n8. 测试获取训练记录...');
    const workoutsResponse = await axios.get(`${BASE_URL}/workouts`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ 获取训练记录成功，数量:', workoutsResponse.data.workouts.length);

    // 9. 测试获取训练详情
    console.log('\n9. 测试获取训练详情...');
    const workoutDetailsResponse = await axios.get(`${BASE_URL}/workouts/${workoutId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ 获取训练详情成功，动作数量:', workoutDetailsResponse.data.workout.exercises.length);
    
    // 获取组数ID用于后续测试
    if (workoutDetailsResponse.data.workout.exercises[0] && 
        workoutDetailsResponse.data.workout.exercises[0].sets[0]) {
      setId = workoutDetailsResponse.data.workout.exercises[0].sets[0].id;
    }

    // 10. 测试更新组数状态
    if (setId) {
      console.log('\n10. 测试更新组数状态...');
      const updateSetResponse = await axios.put(
        `${BASE_URL}/sets/${setId}`,
        { completed: true, target_reps: 12 },
        { headers: { Authorization: `Bearer ${authToken}` } }
      );
      console.log('✅ 更新组数状态成功:', updateSetResponse.data.message);
    }

    // 11. 测试获取动作库
    console.log('\n11. 测试获取动作库...');
    const exercisesResponse = await axios.get(`${BASE_URL}/exercises`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ 获取动作库成功，数量:', exercisesResponse.data.exercises.length);

    console.log('\n🎉 所有 API 端点测试通过！');
    console.log('\n📊 测试总结:');
    console.log(`   用户: ${testUser.username}`);
    console.log(`   训练记录ID: ${workoutId}`);
    console.log(`   动作ID: ${exerciseId}`);
    console.log(`   组数ID: ${setId}`);

  } catch (error) {
    console.error('❌ API 测试失败:', error.response?.data || error.message);
    
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
    }
  }
}

// 运行测试
if (require.main === module) {
  testAPI();
}

module.exports = testAPI;