import { Dish, PricingPlan, User } from '@/types';

export const MOCK_DISHES: Dish[] = [
  {
    id: '1',
    name: '红烧肉',
    image: 'https://images.unsplash.com/photo-1529312266912-b33cf6227e2f?q=80&w=600&auto=format&fit=crop',
    steps: [
      '五花肉切块，冷水下锅焯水。',
      '锅中倒油，放入冰糖炒出糖色。',
      '放入五花肉翻炒上色。',
      '加入葱姜蒜、八角、桂皮等香料。',
      '倒入生抽、老抽、料酒。',
      '加入热水没过肉，小火炖煮1小时。',
      '大火收汁即可。'
    ],
    tags: ['家常菜', '肉类', '下饭'],
    cookingTime: 90
  },
  {
    id: '2',
    name: '番茄炒蛋',
    image: 'https://images.unsplash.com/photo-1525124568691-d031c5b25203?q=80&w=600&auto=format&fit=crop',
    steps: [
      '鸡蛋打散，番茄切块。',
      '热锅凉油，倒入鸡蛋炒熟盛出。',
      '锅中留底油，放入葱花爆香。',
      '倒入番茄炒出汁水。',
      '加入鸡蛋翻炒均匀。',
      '加入盐、糖调味。'
    ],
    tags: ['家常菜', '快手菜'],
    cookingTime: 15
  },
  {
    id: '3',
    name: '宫保鸡丁',
    image: 'https://images.unsplash.com/photo-1525124568691-d031c5b25203?q=80&w=600&auto=format&fit=crop', // Placeholder image
    steps: [
      '鸡胸肉切丁，加淀粉料酒腌制。',
      '花生米炸脆备用。',
      '调碗汁：生抽、醋、糖、淀粉、水。',
      '热锅凉油，滑炒鸡丁变色盛出。',
      '炒香干辣椒、花椒、葱姜蒜。',
      '倒入鸡丁翻炒。',
      '倒入碗汁勾芡。',
      '加入花生米翻匀出锅。'
    ],
    tags: ['川菜', '辣味'],
    cookingTime: 30
  },
  {
    id: '4',
    name: '清炒时蔬',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=600&auto=format&fit=crop',
    steps: [
      '青菜洗净沥干。',
      '大蒜拍碎切末。',
      '热锅烧油，放入蒜末爆香。',
      '放入青菜大火快炒。',
      '加盐调味，出锅。'
    ],
    tags: ['素菜', '健康'],
    cookingTime: 10
  }
];

export const MOCK_USER: User = {
  id: 'u1',
  email: 'user@example.com',
  name: '吃货小王',
  dishPoints: 12
};

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'basic',
    name: '基础包',
    price: 20,
    points: 10,
    description: '适合偶尔尝鲜的用户'
  },
  {
    id: 'pro',
    name: '超值包',
    price: 40,
    points: 30,
    description: '适合天天做饭的用户，性价比首选'
  }
];
