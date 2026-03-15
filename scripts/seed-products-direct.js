/**
 * 直接通过 MongoDB 批量创建产品
 * 绕过 API 认证，直接插入数据库
 */

const { MongoClient } = require('mongodb');

// MongoDB 连接字符串（根据 server/.env 配置）
const MONGO_URI = 'mongodb://admin:123@localhost:27017/brand-ecommerce?authSource=admin';
const DB_NAME = 'brand-ecommerce';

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
  '电子产品': { '电压': '220V', '功率': '500W', '重量': '1kg' },
  '家用电器': { '容量': '5L', '功率': '800W', '能效等级': '1 级' },
  '数码配件': { '接口': 'USB-C', '长度': '1m', '材质': 'TPE' },
  '智能设备': { '连接': 'WiFi/蓝牙', '兼容': 'iOS/Android', '功耗': '5W' },
  '音频设备': { '频响': '20Hz-20kHz', '阻抗': '32Ω', '灵敏度': '105dB' },
  '电脑办公': { '接口': 'USB3.0', '传输速度': '5Gbps', '兼容': 'Win/Mac' },
  '手机通讯': { '网络': '5G/4G', '蓝牙': '5.0', 'NFC': '支持' },
  '摄影摄像': { '分辨率': '4K', '帧率': '60fps', '防抖': '光学' }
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
  const rating = parseFloat((Math.random() * 2 + 3).toFixed(1)); // 3.0-5.0
  const reviewCount = randomInt(10, 500);
  
  // 生成 TS 开头的 3 位数字产品名称
  const productNumber = String(index).padStart(3, '0');
  const name = `TS${productNumber}`;
  
  // SKU: TS-分类首字母 - 随机 4 位数字
  const categoryInitial = category.charAt(0).toUpperCase();
  const sku = `TS-${categoryInitial}-${randomInt(1000, 9999)}`;
  
  const featureIndex = randomInt(0, featuresList.length - 1);
  const specs = specificationsTemplates[category] || { '规格': '标准' };
  
  const now = new Date();
  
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
    specifications: specs,
    status: 'active',
    sales: sales,
    rating: rating,
    reviewCount: reviewCount,
    tags: generateTags(),
    createdAt: now,
    updatedAt: now
  };
}

// 批量插入产品
async function seedProducts() {
  console.log('🚀 开始生成 100 个随机产品...\n');
  
  const client = new MongoClient(MONGO_URI);
  
  try {
    await client.connect();
    console.log('✅ MongoDB 连接成功\n');
    
    const db = client.db(DB_NAME);
    const productsCollection = db.collection('products');
    
    // 生成 100 个产品
    const products = [];
    for (let i = 1; i <= 100; i++) {
      products.push(generateProduct(i));
    }
    
    // 批量插入
    const result = await productsCollection.insertMany(products);
    
    console.log('✅ 产品生成成功！\n');
    console.log('='.repeat(50));
    console.log(`📊 插入结果:`);
    console.log(`   ✅ 成功插入：${result.insertedCount} 个产品`);
    console.log('='.repeat(50));
    
    // 显示前 10 个产品摘要
    console.log('\n📦 前 10 个产品摘要:');
    console.log('-'.repeat(50));
    products.slice(0, 10).forEach((p, i) => {
      console.log(`${i + 1}. ${p.name} - ¥${p.price} (${p.category}/${p.brand})`);
    });
    console.log('-'.repeat(50));
    console.log('... 还有 90 个产品');
    
  } catch (error) {
    console.error('💥 错误:', error.message);
    process.exit(1);
  } finally {
    await client.close();
    console.log('\n✅ MongoDB 连接已关闭');
  }
}

// 运行脚本
seedProducts().catch(error => {
  console.error('💥 脚本执行失败:', error.message);
  process.exit(1);
});
