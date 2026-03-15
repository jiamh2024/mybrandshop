/**
 * 批量生成随机产品脚本
 * 生成 100 个 TS 开头的随机产品
 */

const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

// 分类列表
const categories = [
  '电子产品',
  '家用电器',
  '数码配件',
  '智能设备',
  '音频设备',
  '电脑办公',
  '手机通讯',
  '摄影摄像'
];

// 品牌列表
const brands = [
  'Chefman',
  'TechPro',
  'SmartLife',
  'AudioMax',
  'DigitalEdge',
  'PowerPlus',
  'ConnectHub',
  'VisionTech'
];

// 产品描述模板
const descriptions = [
  '高品质产品，为您带来卓越体验',
  '精心设计，满足日常需求',
  '创新科技，引领未来生活',
  '优质材料，持久耐用',
  '智能设计，便捷生活',
  '时尚外观，强大性能',
  '节能环保，绿色生活',
  '多功能设计，一机多用'
];

// 特性列表
const featuresList = [
  ['智能控制', '节能环保', '静音设计'],
  ['快速充电', '长续航', '便携设计'],
  ['高清显示', '触控操作', '无线连接'],
  ['防水设计', '防滑底座', '易清洁'],
  ['语音控制', 'APP 远程', '定时功能'],
  ['快充技术', '多重保护', '小巧便携'],
  ['高清画质', '立体声效', '蓝牙连接'],
  ['智能感应', '自动调节', '低功耗']
];

// 规格模板
const specificationsTemplates = {
  '电子产品': ['电压：220V', '功率：500W', '重量：1kg'],
  '家用电器': ['容量：5L', '功率：800W', '能效等级：1 级'],
  '数码配件': ['接口：USB-C', '长度：1m', '材质：TPE'],
  '智能设备': ['连接：WiFi/蓝牙', '兼容：iOS/Android', '功耗：5W'],
  '音频设备': ['频响：20Hz-20kHz', '阻抗：32Ω', '灵敏度：105dB'],
  '电脑办公': ['接口：USB3.0', '传输速度：5Gbps', '兼容：Win/Mac'],
  '手机通讯': ['网络：5G/4G', '蓝牙：5.0', 'NFC：支持'],
  '摄影摄像': ['分辨率：4K', '帧率：60fps', '防抖：光学']
};

// 标签池
const tagsPool = [
  '新品', '热销', '推荐', '包邮', '质保',
  '智能', '便携', '时尚', '耐用', '节能',
  '高清', '无线', '快充', '轻量', '多功能'
];

// 生成随机整数
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 生成随机数组元素
function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// 生成随机标签（3-5 个）
function generateTags() {
  const count = randomInt(3, 5);
  const tags = new Set();
  while (tags.size < count) {
    tags.add(randomChoice(tagsPool));
  }
  return Array.from(tags);
}

// 生成产品数据
function generateProduct(index) {
  const category = randomChoice(categories);
  const brand = randomChoice(brands);
  const price = randomInt(20, 500);
  const originalPrice = price + randomInt(10, 200);
  const stock = randomInt(10, 500);
  const sales = randomInt(0, 1000);
  const rating = (Math.random() * 2 + 3).toFixed(1); // 3.0-5.0
  const reviewCount = randomInt(10, 500);
  
  // 生成 TS 开头的 3 位数字产品名称
  const productNumber = String(index).padStart(3, '0');
  const name = `TS${productNumber}`;
  
  // SKU: TS-分类首字母 - 随机 4 位数字
  const categoryInitial = category.charAt(0).toUpperCase();
  const sku = `TS-${categoryInitial}-${randomInt(1000, 9999)}`;
  
  const featureIndex = randomInt(0, featuresList.length - 1);
  const specs = specificationsTemplates[category] || ['标准规格', '通用型号', '品质保证'];
  
  return {
    name: name,
    description: randomChoice(descriptions),
    detailedDescription: `这是一款优质的${category}产品，由${brand}品牌精心打造。${randomChoice(descriptions)}。适合各种使用场景，为您带来便捷舒适的体验。`,
    features: featuresList[featureIndex],
    category: category,
    brand: brand,
    price: price,
    originalPrice: originalPrice,
    stock: stock,
    sku: sku,
    images: [
      `https://picsum.photos/seed/${sku}1/400/400`,
      `https://picsum.photos/seed/${sku}2/400/400`,
      `https://picsum.photos/seed/${sku}3/400/400`
    ],
    coverImage: `https://picsum.photos/seed/${sku}cover/600/600`,
    specifications: specs.reduce((acc, spec) => {
      if (spec.includes(':')) {
        const [key, value] = spec.split(':');
        acc[key.trim()] = value.trim();
      } else {
        acc[spec] = '标准';
      }
      return acc;
    }, {}),
    status: 'active',
    sales: sales,
    rating: parseFloat(rating),
    reviewCount: reviewCount,
    tags: generateTags()
  };
}

// 批量创建产品
async function seedProducts() {
  console.log('🚀 开始生成 100 个随机产品...\n');
  
  // 先登录获取 token（如果需要认证）
  let token = null;
  try {
    // 尝试登录管理员账户
    const loginRes = await axios.post(`${API_URL}/auth/login`, {
      email: 'admin@example.com',
      password: 'admin123'
    });
    token = loginRes.data.data.token;
    console.log('✅ 登录成功，获取到管理员 token\n');
  } catch (error) {
    console.log('⚠️  未登录状态，尝试直接创建（可能需要管理员权限）\n');
  }

  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  
  let successCount = 0;
  let failCount = 0;
  
  for (let i = 1; i <= 100; i++) {
    const product = generateProduct(i);
    
    try {
      const response = await axios.post(`${API_URL}/admin/products`, product, { headers });
      
      if (response.data.success) {
        successCount++;
        console.log(`✅ [${i}/100] 创建成功：${product.name} - ¥${product.price} (${product.category})`);
      } else {
        failCount++;
        console.log(`❌ [${i}/100] 创建失败：${product.name} - ${response.data.message}`);
      }
    } catch (error) {
      failCount++;
      const errorMsg = error.response?.data?.message || error.message;
      console.log(`❌ [${i}/100] 创建失败：${product.name} - ${errorMsg}`);
      
      // 如果是认证错误，提示用户
      if (error.response?.status === 401 || error.response?.status === 403) {
        console.log('\n⚠️  需要管理员权限才能创建产品');
        console.log('请先创建一个管理员账户，或登录现有管理员账户\n');
      }
    }
    
    // 添加小延迟，避免请求过快
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  
  console.log('\n' + '='.repeat(50));
  console.log(`📊 生成完成！`);
  console.log(`   ✅ 成功：${successCount} 个`);
  console.log(`   ❌ 失败：${failCount} 个`);
  console.log('='.repeat(50));
}

// 运行脚本
seedProducts().catch(error => {
  console.error('💥 脚本执行失败:', error.message);
  process.exit(1);
});
