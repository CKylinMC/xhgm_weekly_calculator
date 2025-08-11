// 材料类型枚举
export enum MaterialType {
  GATHERING = 'gathering', // 采集职业材料
  CRAFTING = 'crafting'    // 制造职业材料
}

// 职业类型
export interface Profession {
  id: string
  name: string
  iconPath?: string
  level?: number // 职业等级
  weeklyRequirements: WeeklyRequirement[]
}

// 每周需求
export interface WeeklyRequirement {
  isFixed: boolean // 是否固定需求
  groups?: MaterialGroup[] // 如果不固定，包含A/B组
  materials?: MaterialRequirement[] // 如果固定，直接包含材料需求
}

// 材料组（A/B分类）
export interface MaterialGroup {
  id: string
  name: string // A周、B周
  materials: MaterialRequirement[]
}

// 材料需求
export interface MaterialRequirement {
  materialId: string
  quantity: number
}

// 材料定义
export interface Material {
  id: string
  name: string
  iconPath?: string
  profession: string // 所属职业
  level: number // 所需职业等级
  shopPrice: number // 商店购买价格
  focusPointCost: number // 制作所需专注点
  type: MaterialType // 采集或制造
  requiredMaterials?: MaterialRequirement[] // 制作所需其他材料
  outputQuantity?: number // 一次制作产出数量（默认为1）
  gatheringSources?: string[] // 采集来源描述
  specialNotes?: string // 特殊说明
}

// 库存状态
export interface InventoryItem {
  materialId: string
  currentQuantity: number
}

// 需求计算结果
export interface RequirementCalculation {
  materialId: string
  required: number
  available: number
  shortage: number
  totalCost: number // 购买全部缺少材料的总价
  totalFocusPoints: number // 制作全部缺少材料的总专注点
}

// 职业完成状态
export interface ProfessionStatus {
  professionId: string
  isCompleted: boolean
  completedGroups?: string[] // 对于有分组的职业，记录完成的组
}

// 应用状态
export interface AppState {
  professions: Profession[]
  materials: Material[]
  inventory: InventoryItem[]
  selectedWeeklyGroups: Record<string, string> // 职业ID -> 选中的组ID
  maxFocusPoints: number // 每日最大专注点
}

// 向导步骤类型
export enum WizardStepType {
  PRIMARY_MATERIAL = 'primary',
  DEPENDENCY_MATERIAL = 'dependency',
  COMPLETED = 'completed'
}

// 向导步骤
export interface WizardStep {
  type: WizardStepType
  materialId: string
  requiredQuantity: number
  currentQuantity: number
  isPrimaryMaterial: boolean
  dependsOn?: string[] // 依赖的材料ID列表
  profession?: string // 相关职业
}

// 向导状态
export interface WizardState {
  isActive: boolean
  currentStepIndex: number
  steps: WizardStep[]
  completedSteps: Set<number>
  showBulkEdit: boolean
}
