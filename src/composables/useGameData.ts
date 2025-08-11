import { computed, reactive, watch } from 'vue'
import { MaterialType, WizardStepType } from '@/types'
import type { 
  AppState, 
  RequirementCalculation,
  ProfessionStatus,
  MaterialRequirement,
  WizardState,
  WizardStep
} from '../types'

// 应用状态
const state = reactive<AppState>({
  professions: [],
  materials: [],
  inventory: [],
  selectedWeeklyGroups: {},
  maxFocusPoints: 400
})

// 向导状态
const wizardState = reactive<WizardState>({
  isActive: false,
  currentStepIndex: 0,
  steps: [],
  completedSteps: new Set(),
  showBulkEdit: false
})

// 本地存储键名
const STORAGE_KEY = 'xhgm_weekly_calculator'

// 加载初始数据
export function useGameData() {
  
  // 初始化示例数据
  const initializeData = () => {
    // 星痕共鸣职业数据
    state.professions = [
      {
        id: 'cooking',
        name: '烹饪',
        weeklyRequirements: [{
          isFixed: true,
          materials: [
            { materialId: 'flour', quantity: 45 }
          ]
        }]
      },
      {
        id: 'weaving',
        name: '织造',
        weeklyRequirements: [{
          isFixed: true,
          materials: [
            { materialId: 'improved_cotton_cloth', quantity: 20 }
          ]
        }]
      },
      {
        id: 'botany',
        name: '植生学',
        weeklyRequirements: [{
          isFixed: true,
          materials: [
            { materialId: 'hay', quantity: 80 },
            { materialId: 'sour_fruit_juice', quantity: 80 },
            { materialId: 'substrate_soil', quantity: 80 },
            { materialId: 'resin', quantity: 80 }
          ]
        }]
      },
      {
        id: 'crafting',
        name: '工艺',
        weeklyRequirements: [{
          isFixed: true,
          materials: [
            { materialId: 'sandstone_polished_stone', quantity: 40 }
          ]
        }]
      },
      {
        id: 'crystallogy',
        name: '晶石学',
        weeklyRequirements: [{
          isFixed: true,
          materials: [
            { materialId: 'clay', quantity: 80 },
            { materialId: 'fine_sand', quantity: 80 },
            { materialId: 'clear_blue_water', quantity: 80 },
            { materialId: 'rock_salt', quantity: 80 }
          ]
        }]
      },
      {
        id: 'casting',
        name: '铸造',
        weeklyRequirements: [{
          isFixed: true,
          materials: [
            { materialId: 'raw_iron_ingot', quantity: 40 }
          ]
        }]
      },
      {
        id: 'woodworking',
        name: '木作',
        weeklyRequirements: [{
          isFixed: true,
          materials: [
            { materialId: 'pine_wood', quantity: 40 }
          ]
        }]
      },
      {
        id: 'mineralogy',
        name: '矿物学',
        weeklyRequirements: [{
          isFixed: true,
          materials: [
            { materialId: 'clay', quantity: 80 },
            { materialId: 'fine_sand', quantity: 80 },
            { materialId: 'clear_blue_water', quantity: 80 },
            { materialId: 'metal_fine_sand', quantity: 80 }
          ]
        }]
      },
      {
        id: 'alchemy',
        name: '炼金',
        weeklyRequirements: [{
          isFixed: true,
          materials: [
            { materialId: 'mystery_stone_powder', quantity: 40 }
          ]
        }]
      }
    ]

    // 星痕共鸣材料数据
    state.materials = [
      // 炼金材料
      {
        id: 'mystery_stone_powder',
        name: '谜石粉',
        profession: 'alchemy',
        level: 1,
        shopPrice: 0,
        focusPointCost: 0,
        type: MaterialType.CRAFTING,
        requiredMaterials: [
          { materialId: 'mystery_stone_raw', quantity: 4 },
          { materialId: 'tree_branch', quantity: 5 }
        ]
      },
      {
        id: 'mystery_stone_raw',
        name: '谜石原石',
        profession: 'crystallogy',
        level: 1,
        shopPrice: 0,
        focusPointCost: 0,
        type: MaterialType.GATHERING,
        gatheringSources: ['安德拉谜石（晶石学1级）']
      },
      {
        id: 'tree_branch',
        name: '树枝',
        profession: 'botany',
        level: 1,
        shopPrice: 0,
        focusPointCost: 0,
        type: MaterialType.GATHERING,
        gatheringSources: ['细枝（植生学1级）', '木枝（植生学10级）', '枝簇（植生学17级）']
      },
      // 烹饪材料
      {
        id: 'flour',
        name: '面粉',
        profession: 'cooking',
        level: 1,
        shopPrice: 0,
        focusPointCost: 0,
        type: MaterialType.CRAFTING,
        requiredMaterials: [
          { materialId: 'wheat', quantity: 3 }
        ]
      },
      {
        id: 'wheat',
        name: '小麦',
        profession: 'botany',
        level: 1,
        shopPrice: 0,
        focusPointCost: 0,
        type: MaterialType.GATHERING,
        gatheringSources: ['麦田（植生学1级）']
      },
      // 织造材料
      {
        id: 'improved_cotton_cloth',
        name: '改良棉布',
        profession: 'weaving',
        level: 1,
        shopPrice: 0,
        focusPointCost: 0,
        type: MaterialType.CRAFTING,
        requiredMaterials: [
          { materialId: 'improved_thread', quantity: 10 }
        ]
      },
      {
        id: 'improved_thread',
        name: '改良织线',
        profession: 'weaving',
        level: 1,
        shopPrice: 0,
        focusPointCost: 0,
        type: MaterialType.CRAFTING,
        outputQuantity: 3,
        specialNotes: '一次产出3个',
        requiredMaterials: [
          { materialId: 'flax', quantity: 1 }
        ]
      },
      {
        id: 'flax',
        name: '亚麻',
        profession: 'botany',
        level: 1,
        shopPrice: 0,
        focusPointCost: 0,
        type: MaterialType.GATHERING,
        gatheringSources: ['苍顶亚麻（植生学1级）']
      },
      // 植生学采集材料
      {
        id: 'hay',
        name: '干草',
        profession: 'botany',
        level: 1,
        shopPrice: 0,
        focusPointCost: 0,
        type: MaterialType.GATHERING,
        gatheringSources: [
          '舵轮葵（植生学1级）', '雪花芹（植生学1级）', 
          '苍顶亚麻（植生学1级）', '麦田（植生学1级）',
          '粉麝香（植生学10级）', '平原棉草（植生学10级）',
          '寄语兰（植生学17级）'
        ]
      },
      {
        id: 'sour_fruit_juice',
        name: '酸果液',
        profession: 'botany',
        level: 1,
        shopPrice: 0,
        focusPointCost: 0,
        type: MaterialType.GATHERING,
        gatheringSources: [
          '甜甜浆果（植生学1级）',
          '乌姆果（植生学10级）',
          '幽兰果（植生学17级）'
        ]
      },
      {
        id: 'substrate_soil',
        name: '基质土',
        profession: 'botany',
        level: 1,
        shopPrice: 0,
        focusPointCost: 0,
        type: MaterialType.GATHERING,
        gatheringSources: [
          '草地小伞（植生学1级）',
          '荧光蔁（植生学10级）',
          '婆婆树松（植生学17级）'
        ]
      },
      {
        id: 'resin',
        name: '树脂',
        profession: 'botany',
        level: 1,
        shopPrice: 0,
        focusPointCost: 0,
        type: MaterialType.GATHERING,
        gatheringSources: [
          '细枝（植生学1级）',
          '木枝（植生学10级）',
          '枝簇（植生学17级）'
        ]
      },
      // 工艺材料
      {
        id: 'sandstone_polished_stone',
        name: '砂岩抛光石',
        profession: 'crafting',
        level: 1,
        shopPrice: 0,
        focusPointCost: 0,
        type: MaterialType.CRAFTING,
        requiredMaterials: [
          { materialId: 'limestone_raw', quantity: 2 },
          { materialId: 'clear_blue_water', quantity: 1 }
        ]
      },
      {
        id: 'limestone_raw',
        name: '石灰岩原石',
        profession: 'crystallogy',
        level: 1,
        shopPrice: 0,
        focusPointCost: 0,
        type: MaterialType.GATHERING,
        gatheringSources: ['石灰岩（晶石学1级）']
      },
      {
        id: 'clear_blue_water',
        name: '清莹碧水',
        profession: 'crystallogy',
        level: 1,
        shopPrice: 0,
        focusPointCost: 0,
        type: MaterialType.GATHERING,
        specialNotes: '推荐从晶石学兑换',
        gatheringSources: ['晶石学兑换（推荐）', '矿物学采集']
      },
      // 晶石学/矿物学材料
      {
        id: 'clay',
        name: '黏土',
        profession: 'crystallogy',
        level: 1,
        shopPrice: 0,
        focusPointCost: 0,
        type: MaterialType.GATHERING,
        gatheringSources: [
          '蓝水晶原矿（晶石学1级）', '赤红水晶原矿（晶石学1级）',
          '黄水晶原矿（晶石学1级）', '绿水晶原矿（晶石学1级）',
          '石灰岩（晶石学1级）', '安德拉谜石（晶石学1级）',
          '蓝水晶富矿（晶石学10级）', '赤红水晶富矿（晶石学10级）',
          '黄水晶富矿（晶石学10级）', '绿水晶富矿（晶石学10级）',
          '板岩（晶石学10级）'
        ]
      },
      {
        id: 'fine_sand',
        name: '细沙',
        profession: 'crystallogy',
        level: 1,
        shopPrice: 0,
        focusPointCost: 0,
        type: MaterialType.GATHERING,
        gatheringSources: ['晶石学各种矿物采集']
      },
      {
        id: 'rock_salt',
        name: '岩盐',
        profession: 'crystallogy',
        level: 1,
        shopPrice: 0,
        focusPointCost: 0,
        type: MaterialType.GATHERING,
        gatheringSources: ['晶石学各种矿物采集']
      },
      {
        id: 'metal_fine_sand',
        name: '金属细沙',
        profession: 'mineralogy',
        level: 1,
        shopPrice: 0,
        focusPointCost: 0,
        type: MaterialType.GATHERING,
        gatheringSources: ['矿物学采集']
      },
      // 铸造材料
      {
        id: 'raw_iron_ingot',
        name: '生铁锭',
        profession: 'casting',
        level: 1,
        shopPrice: 0,
        focusPointCost: 0,
        type: MaterialType.CRAFTING,
        // 这里需要补充制作需求
      },
      // 木作材料
      {
        id: 'pine_wood',
        name: '松木木材',
        profession: 'woodworking',
        level: 1,
        shopPrice: 0,
        focusPointCost: 0,
        type: MaterialType.CRAFTING,
        // 这里需要补充制作需求
      }
    ]

    // 初始化库存
    state.inventory = state.materials.map(material => ({
      materialId: material.id,
      currentQuantity: 0
    }))
  }

  // 获取材料信息
  const getMaterial = (id: string) => {
    return state.materials.find(m => m.id === id)
  }

  // 获取库存数量
  const getInventoryQuantity = (materialId: string) => {
    return state.inventory.find(item => item.materialId === materialId)?.currentQuantity || 0
  }

  // 更新库存
  const updateInventory = (materialId: string, quantity: number) => {
    const item = state.inventory.find(item => item.materialId === materialId)
    if (item) {
      item.currentQuantity = Math.max(0, quantity)
    }
  }

  // 选择每周组别
  const selectWeeklyGroup = (professionId: string, groupId: string) => {
    state.selectedWeeklyGroups[professionId] = groupId
  }

  // 计算当前周需求
  const getCurrentWeekRequirements = computed(() => {
    const requirements: MaterialRequirement[] = []
    
    state.professions.forEach(profession => {
      const weeklyReq = profession.weeklyRequirements[0]
      
      if (weeklyReq.isFixed && weeklyReq.materials) {
        requirements.push(...weeklyReq.materials)
      } else if (!weeklyReq.isFixed && weeklyReq.groups) {
        const selectedGroupId = state.selectedWeeklyGroups[profession.id]
        const selectedGroup = weeklyReq.groups.find(g => g.id === selectedGroupId)
        if (selectedGroup) {
          requirements.push(...selectedGroup.materials)
        }
      }
    })

    // 合并相同材料的需求
    const mergedRequirements: Record<string, number> = {}
    requirements.forEach(req => {
      mergedRequirements[req.materialId] = (mergedRequirements[req.materialId] || 0) + req.quantity
    })

    return Object.entries(mergedRequirements).map(([materialId, quantity]) => ({
      materialId,
      quantity
    }))
  })

  // 计算需求缺口
  const getRequirementCalculations = computed((): RequirementCalculation[] => {
    return getCurrentWeekRequirements.value.map(req => {
      const material = getMaterial(req.materialId)!
      const available = getInventoryQuantity(req.materialId)
      const shortage = Math.max(0, req.quantity - available)
      
      return {
        materialId: req.materialId,
        required: req.quantity,
        available,
        shortage,
        totalCost: shortage * material.shopPrice,
        totalFocusPoints: shortage * material.focusPointCost
      }
    })
  })

  // 获取职业完成状态
  const getProfessionStatus = computed((): ProfessionStatus[] => {
    return state.professions.map(profession => {
      const weeklyReq = profession.weeklyRequirements[0]
      
      if (weeklyReq.isFixed && weeklyReq.materials) {
        const isCompleted = weeklyReq.materials.every(req => {
          const available = getInventoryQuantity(req.materialId)
          return available >= req.quantity
        })
        return {
          professionId: profession.id,
          isCompleted
        }
      } else if (!weeklyReq.isFixed && weeklyReq.groups) {
        const selectedGroupId = state.selectedWeeklyGroups[profession.id]
        const selectedGroup = weeklyReq.groups.find(g => g.id === selectedGroupId)
        
        if (!selectedGroup) {
          return {
            professionId: profession.id,
            isCompleted: false
          }
        }

        const isCompleted = selectedGroup.materials.every(req => {
          const available = getInventoryQuantity(req.materialId)
          return available >= req.quantity
        })

        return {
          professionId: profession.id,
          isCompleted,
          completedGroups: isCompleted ? [selectedGroupId] : []
        }
      }

      return {
        professionId: profession.id,
        isCompleted: false
      }
    })
  })

  // 保存到本地存储
  const saveToLocalStorage = () => {
    try {
      const dataToSave = {
        inventory: state.inventory,
        selectedWeeklyGroups: state.selectedWeeklyGroups,
        wizardState: {
          ...wizardState,
          completedSteps: Array.from(wizardState.completedSteps)
        }
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave))
    } catch (error) {
      console.error('保存数据失败:', error)
    }
  }

  // 从本地存储加载
  const loadFromLocalStorage = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const data = JSON.parse(saved)
        if (data.inventory) {
          state.inventory = data.inventory
        }
        if (data.selectedWeeklyGroups) {
          state.selectedWeeklyGroups = data.selectedWeeklyGroups
        }
        if (data.wizardState) {
          Object.assign(wizardState, {
            ...data.wizardState,
            completedSteps: new Set(data.wizardState.completedSteps || [])
          })
        }
      }
    } catch (error) {
      console.error('加载数据失败:', error)
    }
  }

  // 启动向导
  const startWizard = () => {
    const requirements = getCurrentWeekRequirements.value
    const steps: WizardStep[] = []
    
    // 收集所有主要材料需求
    requirements.forEach((req: MaterialRequirement) => {
      const material = getMaterial(req.materialId)
      if (material) {
        steps.push({
          type: WizardStepType.PRIMARY_MATERIAL,
          materialId: req.materialId,
          requiredQuantity: req.quantity,
          currentQuantity: getInventoryQuantity(req.materialId),
          isPrimaryMaterial: true,
          profession: material.profession
        })
      }
    })
    
    wizardState.steps = steps
    wizardState.currentStepIndex = 0
    wizardState.isActive = true
    wizardState.completedSteps.clear()
    wizardState.showBulkEdit = false
  }

  // 下一步
  const nextStep = () => {
    if (wizardState.currentStepIndex < wizardState.steps.length - 1) {
      wizardState.currentStepIndex++
    }
  }

  // 上一步
  const previousStep = () => {
    if (wizardState.currentStepIndex > 0) {
      wizardState.currentStepIndex--
    }
  }

  // 跳过当前步骤
  const skipStep = () => {
    wizardState.completedSteps.add(wizardState.currentStepIndex)
    nextStep()
  }

  // 完成向导并进入依赖材料阶段
  const completeWizard = () => {
    // 收集所有需要的依赖材料
    const dependencySteps: WizardStep[] = []
    const processedMaterials = new Set<string>()
    
    wizardState.steps.forEach(step => {
      const material = getMaterial(step.materialId)
      if (material?.requiredMaterials) {
        material.requiredMaterials.forEach((dep: MaterialRequirement) => {
          if (!processedMaterials.has(dep.materialId)) {
            const currentQty = getInventoryQuantity(dep.materialId)
            const neededQty = dep.quantity * step.requiredQuantity
            
            if (currentQty < neededQty) {
              dependencySteps.push({
                type: WizardStepType.DEPENDENCY_MATERIAL,
                materialId: dep.materialId,
                requiredQuantity: neededQty,
                currentQuantity: currentQty,
                isPrimaryMaterial: false,
                dependsOn: [step.materialId]
              })
              processedMaterials.add(dep.materialId)
            }
          }
        })
      }
    })
    
    if (dependencySteps.length > 0) {
      wizardState.steps = dependencySteps
      wizardState.currentStepIndex = 0
      wizardState.completedSteps.clear()
    } else {
      wizardState.isActive = false
    }
  }

  // 切换批量编辑模式
  const toggleBulkEdit = () => {
    wizardState.showBulkEdit = !wizardState.showBulkEdit
  }

  // 监听数据变化并自动保存
  watch(
    () => [state.inventory, state.selectedWeeklyGroups, wizardState],
    () => saveToLocalStorage(),
    { deep: true }
  )

  return {
    state,
    initializeData,
    getMaterial,
    getInventoryQuantity,
    updateInventory,
    selectWeeklyGroup,
    getCurrentWeekRequirements,
    getRequirementCalculations,
    getProfessionStatus,
    wizardState,
    startWizard,
    nextStep,
    previousStep,
    skipStep,
    completeWizard,
    toggleBulkEdit,
    saveToLocalStorage,
    loadFromLocalStorage
  }
}
