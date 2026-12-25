// 初始化模拟数据的工具函数
import type { CareRecord, CareTask, Plant } from '../store/types';

const LEGACY_IMAGE_FIXES: Record<string, string> = {
  'photo-1545249390-6bdfa286032f': '/plants/pothos.jpg',
  'photo-1509423350716-97f9360b4e09': '/plants/succulent.jpg',
};

const buildRecordsFromCompletedTasks = (tasks: CareTask[]): CareRecord[] =>
  tasks
    .filter((task) => task.completed && task.completedAt)
    .map((task, index) => ({
      id: `record-${index + 1}`,
      plantId: task.plantId,
      plantName: task.plantName,
      type: task.type,
      title: task.title,
      description: task.description,
      completedAt: task.completedAt || new Date().toISOString(),
      notes:
        task.type === 'water'
          ? '检查了盆土湿度，浇透后沥干多余水分。'
          : undefined,
    }));

const migrateLegacyPlantImages = (existingPlants: string) => {
  try {
    const parsed: unknown = JSON.parse(existingPlants);
    if (!Array.isArray(parsed)) return;

    let changed = false;
    const migrated = parsed.map((item) => {
      if (!item || typeof item !== 'object' || !('image' in item)) {
        return item;
      }
      const plant = item as { image?: unknown };
      if (typeof plant.image !== 'string') {
        return item;
      }
      const image = plant.image;
      const matched = Object.entries(LEGACY_IMAGE_FIXES).find(([legacyId]) =>
        image.includes(legacyId)
      );
      if (!matched) {
        return item;
      }
      changed = true;
      const nextItem: Record<string, unknown> = {
        ...(item as Record<string, unknown>),
        image: matched[1],
      };
      if (
        matched[1] === '/plants/pothos.jpg' &&
        (item as { species?: unknown }).species === '绿萝'
      ) {
        nextItem.species = '绿萝属';
      }
      return nextItem;
    });

    if (changed) {
      localStorage.setItem('plants', JSON.stringify(migrated));
    }
  } catch {
    // Ignore malformed local data; the normal seeding path will handle it.
  }
};

export const initializeMockCareData = () => {
  // 检查是否已经有数据
  const existingTasks = localStorage.getItem('careTasks');
  const existingPlants = localStorage.getItem('plants');

  if (existingPlants) {
    migrateLegacyPlantImages(existingPlants);
  }
  
  if (existingTasks && existingPlants) {
    const existingRecords = localStorage.getItem('careRecords');
    if (!existingRecords || existingRecords === '[]') {
      try {
        const parsedTasks: unknown = JSON.parse(existingTasks);
        if (Array.isArray(parsedTasks)) {
          const derived = buildRecordsFromCompletedTasks(
            parsedTasks as CareTask[]
          );
          if (derived.length > 0) {
            localStorage.setItem('careRecords', JSON.stringify(derived));
          }
        }
      } catch {
        // Ignore malformed local data.
      }
    }
    return; // 如果已有数据，不覆盖
  }

  // 模拟植物数据
  const mockPlants: Plant[] = [
    {
      id: '1',
      name: '绿萝',
      species: '绿萝属',
      location: '客厅',
      wateringFrequency: 3,
      description: '喜欢散射光，保持土壤微湿',
      image: '/plants/pothos.jpg',
      careLevel: 'easy',
      lightNeeds: 'medium',
      waterNeeds: 'medium',
      temperature: {
        min: 15,
        max: 30
      },
      humidity: 60,
      careTips: ['保持土壤微湿', '避免阳光直射', '定期清洁叶片'],
      status: 'healthy',
      health: 'good',
      lastWatered: '2024-01-14T10:30:00Z',
      nextWatering: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      createdAt: '2024-01-10T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z'
    },
    {
      id: '2',
      name: '娃娃菜',
      species: '多肉植物',
      location: '阳台',
      wateringFrequency: 7,
      description: '耐旱多肉，少量浇水',
      image: '/plants/succulent.jpg',
      careLevel: 'easy',
      lightNeeds: 'high',
      waterNeeds: 'low',
      temperature: {
        min: 10,
        max: 35
      },
      humidity: 40,
      careTips: ['少量浇水', '充足光照', '通风良好'],
      status: 'healthy',
      health: 'excellent',
      lastWatered: '2024-01-12T14:00:00Z',
      nextWatering: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      createdAt: '2024-01-12T10:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z'
    }
  ];

  // 模拟养护任务数据
  const mockCareTasks: CareTask[] = [
    // 绿萝的任务
    {
      id: '1',
      plantId: '1',
      plantName: '绿萝',
      type: 'water',
      title: '给绿萝浇水',
      description: '检查土壤湿度，适量浇水',
      dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 明天
      completed: false,
      priority: 'medium',
      createdAt: '2024-01-15T10:00:00Z'
    },
    {
      id: '2',
      plantId: '1',
      plantName: '绿萝',
      type: 'fertilize',
      title: '给绿萝施肥',
      description: '使用稀释的液体肥料',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 一周后
      completed: false,
      priority: 'low',
      createdAt: '2024-01-15T10:00:00Z'
    },
    {
      id: '3',
      plantId: '1',
      plantName: '绿萝',
      type: 'water',
      title: '给绿萝浇水',
      description: '上次浇水记录',
      dueDate: '2024-01-14T10:00:00Z',
      completed: true,
      completedAt: '2024-01-14T10:30:00Z',
      priority: 'medium',
      createdAt: '2024-01-12T10:00:00Z'
    },
    {
      id: '4',
      plantId: '1',
      plantName: '绿萝',
      type: 'prune',
      title: '修剪绿萝',
      description: '修剪老叶和枯叶',
      dueDate: '2024-01-13T10:00:00Z',
      completed: true,
      completedAt: '2024-01-13T11:00:00Z',
      priority: 'low',
      createdAt: '2024-01-10T10:00:00Z'
    },
    // 娃娃菜的任务
    {
      id: '5',
      plantId: '2',
      plantName: '娃娃菜',
      type: 'water',
      title: '给娃娃菜浇水',
      description: '少量浇水，避免积水',
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 三天后
      completed: false,
      priority: 'low',
      createdAt: '2024-01-15T10:00:00Z'
    },
    {
      id: '6',
      plantId: '2',
      plantName: '娃娃菜',
      type: 'water',
      title: '给娃娃菜浇水',
      description: '上次浇水记录',
      dueDate: '2024-01-12T10:00:00Z',
      completed: true,
      completedAt: '2024-01-12T14:00:00Z',
      priority: 'low',
      createdAt: '2024-01-10T10:00:00Z'
    }
  ];

  const mockCareRecords = buildRecordsFromCompletedTasks(mockCareTasks);

  // 保存到localStorage
  localStorage.setItem('plants', JSON.stringify(mockPlants));
  localStorage.setItem('careTasks', JSON.stringify(mockCareTasks));
  localStorage.setItem('careRecords', JSON.stringify(mockCareRecords));
  localStorage.setItem('carePlans', JSON.stringify([]));
  
  console.log('初始化模拟数据完成');
};

// 重置数据函数（用于测试）
export const resetMockData = () => {
  localStorage.removeItem('plants');
  localStorage.removeItem('careTasks');
  localStorage.removeItem('careRecords');
  localStorage.removeItem('carePlans');
  console.log('清除模拟数据完成');
};
