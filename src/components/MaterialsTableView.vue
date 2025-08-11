<template>
  <div class="materials-table-view">
    <!-- 顶部统计栏 -->
    <div class="summary-bar">
      <div class="summary-stats">
        <div class="stat-item">
          <span class="stat-label">总成本</span>
          <span class="stat-value">{{ totalCost }} 金币</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">总专注点</span>
          <span class="stat-value">{{ totalFocusPoints }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">剩余专注点</span>
          <span class="stat-value">{{ remainingFocusPoints }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">缺少材料</span>
          <span class="stat-value shortage">{{ shortageCount }}</span>
        </div>
      </div>
      
      <!-- 职业选择区 -->
      <div class="profession-selection">
        <h3>本周提交</h3>
        <div class="profession-toggles">
          <div 
            v-for="profession in professions"
            :key="profession.id"
            class="profession-toggle"
            :class="{ completed: isProfessionCompleted(profession.id) }"
          >
            <span class="profession-name">{{ profession.name }}</span>
            <select 
              v-if="!profession.weeklyRequirements[0].isFixed"
              :value="selectedWeeklyGroups[profession.id] || ''"
              @change="(e) => $emit('selectGroup', profession.id, (e.target as HTMLSelectElement).value)"
              class="group-select"
            >
              <option value="">选择组别</option>
              <option 
                v-for="group in profession.weeklyRequirements[0].groups"
                :key="group.id"
                :value="group.id"
              >
                {{ group.name }}
              </option>
            </select>
            <span v-else class="fixed-indicator">固定</span>
            <div class="completion-indicator">
              <span v-if="isProfessionCompleted(profession.id)" class="completed-mark">✓</span>
              <span v-else class="incomplete-mark">○</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 筛选和搜索 -->
    <div class="table-controls">
      <div class="search-section">
        <input 
          v-model="searchTerm"
          type="text"
          placeholder="搜索材料..."
          class="search-input"
        />
        <select v-model="filterProfession" class="profession-filter">
          <option value="">所有职业</option>
          <option v-for="profession in uniqueProfessions" :key="profession" :value="profession">
            {{ getProfessionDisplayName(profession) }}
          </option>
        </select>
        <select v-model="filterType" class="type-filter">
          <option value="">所有类型</option>
          <option value="gathering">采集</option>
          <option value="crafting">制造</option>
        </select>
        <label class="shortage-only">
          <input v-model="showShortageOnly" type="checkbox" />
          只显示缺少的
        </label>
      </div>
    </div>

    <!-- 主要数据表格 -->
    <div class="table-container">
      <table class="materials-table">
        <thead>
          <tr>
            <th class="material-col">材料</th>
            <th class="profession-col">职业</th>
            <th class="type-col">类型</th>
            <th class="required-col">需要</th>
            <th class="current-col">现有</th>
            <th class="shortage-col">缺少</th>
            <th class="inventory-col">库存调整</th>
            <th class="actions-col">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr 
            v-for="item in filteredTableData"
            :key="item.materialId"
            class="material-row"
            :class="{ 
              'has-shortage': item.shortage > 0,
              'completed': item.shortage === 0 && item.required > 0
            }"
          >
            <td class="material-col">
              <div class="material-info">
                <span class="material-name">{{ item.materialName }}</span>
                <div class="material-meta">
                  <span v-if="item.material.level" class="level">Lv.{{ item.material.level }}</span>
                  <span v-if="item.material.outputQuantity && item.material.outputQuantity > 1" 
                        class="output-info">产出{{ item.material.outputQuantity }}</span>
                </div>
              </div>
            </td>
            <td class="profession-col">
              <span class="profession-badge">
                {{ getProfessionDisplayName(item.material.profession) }}
              </span>
            </td>
            <td class="type-col">
              <span class="type-badge" :class="item.material.type">
                {{ item.material.type === 'gathering' ? '采集' : '制造' }}
              </span>
            </td>
            <td class="required-col">
              <span v-if="item.required > 0" class="required-value">{{ item.required }}</span>
              <span v-else class="no-requirement">-</span>
            </td>
            <td class="current-col">
              <span class="current-value">{{ item.available }}</span>
            </td>
            <td class="shortage-col">
              <span v-if="item.shortage > 0" class="shortage-value">{{ item.shortage }}</span>
              <span v-else-if="item.required > 0" class="sufficient">✓</span>
              <span v-else class="no-requirement">-</span>
            </td>
            <td class="inventory-col">
              <div class="inventory-controls">
                <button 
                  @click="adjustInventory(item.materialId, item.available - 1)"
                  :disabled="item.available <= 0"
                  class="adjust-btn minus"
                >-</button>
                <input 
                  :value="item.available"
                  @input="(e) => updateInventory(item.materialId, parseInt((e.target as HTMLInputElement).value) || 0)"
                  @focus="(e) => (e.target as HTMLInputElement).select()"
                  type="number"
                  min="0"
                  class="quantity-input"
                />
                <button 
                  @click="adjustInventory(item.materialId, item.available + 1)"
                  class="adjust-btn plus"
                >+</button>
              </div>
            </td>
            <td class="actions-col">
              <div class="action-buttons">
                <button 
                  @click="showMaterialDetails(item.material)"
                  class="action-btn details"
                  title="查看详情"
                >
                  📋
                </button>
                <button 
                  v-if="item.material.requiredMaterials && item.material.requiredMaterials.length > 0"
                  @click="showDependencies(item.material)"
                  class="action-btn dependencies"
                  title="查看依赖"
                >
                  🔗
                </button>
                <button 
                  v-if="item.shortage > 0"
                  @click="autoFillShortage(item.materialId, item.shortage)"
                  class="action-btn auto-fill"
                  title="自动填充缺少数量"
                >
                  ⚡
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 侧边栏（PC端） -->
    <div 
      v-if="selectedMaterial && !isMobile"
      class="sidebar"
      :class="{ active: showSidebar }"
    >
      <div class="sidebar-content">
        <div class="sidebar-header">
          <h3>{{ selectedMaterial.name }}</h3>
          <button @click="closeSidebar" class="close-btn">×</button>
        </div>
        <MaterialDetailPanel 
          :material="selectedMaterial"
          :materials="materials"
          @close="closeSidebar"
        />
      </div>
    </div>

    <!-- 底部Sheet（移动端） -->
    <div 
      v-if="selectedMaterial && isMobile"
      class="bottom-sheet"
      :class="{ active: showSidebar }"
    >
      <div class="sheet-backdrop" @click="closeSidebar"></div>
      <div class="sheet-content">
        <div class="sheet-handle"></div>
        <div class="sheet-header">
          <h3>{{ selectedMaterial.name }}</h3>
          <button @click="closeSidebar" class="close-btn">×</button>
        </div>
        <MaterialDetailPanel 
          :material="selectedMaterial"
          :materials="materials"
          @close="closeSidebar"
        />
      </div>
    </div>

    <!-- 遮罩层 -->
    <div 
      v-if="showSidebar"
      class="overlay"
      @click="closeSidebar"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import type { Material, InventoryItem, RequirementCalculation, Profession, ProfessionStatus } from '@/types'
import MaterialDetailPanel from '@comps/MaterialDetailPanel.vue'

interface Props {
  materials: Material[]
  inventory: InventoryItem[]
  requirements: RequirementCalculation[]
  professions: Profession[]
  selectedWeeklyGroups: Record<string, string>
  professionStatuses: ProfessionStatus[]
  maxFocusPoints: number
}

interface Emits {
  (event: 'updateInventory', materialId: string, quantity: number): void
  (event: 'selectGroup', professionId: string, groupId: string): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

// 响应式状态
const searchTerm = ref('')
const filterProfession = ref('')
const filterType = ref('')
const showShortageOnly = ref(false)
const selectedMaterial = ref<Material | null>(null)
const showSidebar = ref(false)
const isMobile = ref(false)

// 检查是否为移动设备
const checkMobile = () => {
  isMobile.value = window.innerWidth <= 768
}

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})

// 计算属性
const uniqueProfessions = computed(() => {
  return [...new Set(props.materials.map(m => m.profession))]
})

const totalCost = computed(() => {
  return props.requirements.reduce((sum, req) => sum + req.totalCost, 0)
})

const totalFocusPoints = computed(() => {
  return props.requirements.reduce((sum, req) => sum + req.totalFocusPoints, 0)
})

const remainingFocusPoints = computed(() => {
  return Math.max(0, props.maxFocusPoints - totalFocusPoints.value)
})

const shortageCount = computed(() => {
  return props.requirements.filter(req => req.shortage > 0).length
})

// 表格数据
const filteredTableData = computed(() => {
  const tableData = props.materials.map(material => {
    const requirement = props.requirements.find(req => req.materialId === material.id)
    const inventoryItem = props.inventory.find(inv => inv.materialId === material.id)
    
    return {
      materialId: material.id,
      materialName: material.name,
      material,
      required: requirement?.required || 0,
      available: inventoryItem?.currentQuantity || 0,
      shortage: requirement?.shortage || 0
    }
  })

  return tableData.filter(item => {
    const matchesSearch = item.materialName.toLowerCase().includes(searchTerm.value.toLowerCase())
    const matchesProfession = !filterProfession.value || item.material.profession === filterProfession.value
    const matchesType = !filterType.value || item.material.type === filterType.value
    const matchesShortage = !showShortageOnly.value || item.shortage > 0
    
    return matchesSearch && matchesProfession && matchesType && matchesShortage
  })
})

// 方法
const getProfessionDisplayName = (professionId: string) => {
  const professionNames: Record<string, string> = {
    'cooking': '烹饪',
    'weaving': '织造', 
    'botany': '植生学',
    'crafting': '工艺',
    'crystallogy': '晶石学',
    'casting': '铸造',
    'woodworking': '木作',
    'mineralogy': '矿物学',
    'alchemy': '炼金'
  }
  return professionNames[professionId] || professionId
}

const isProfessionCompleted = (professionId: string) => {
  const status = props.professionStatuses.find(s => s.professionId === professionId)
  return status?.isCompleted || false
}

const updateInventory = (materialId: string, quantity: number) => {
  emit('updateInventory', materialId, quantity)
}

const adjustInventory = (materialId: string, newQuantity: number) => {
  if (newQuantity >= 0) {
    emit('updateInventory', materialId, newQuantity)
  }
}

const autoFillShortage = (materialId: string, shortage: number) => {
  const current = props.inventory.find(inv => inv.materialId === materialId)?.currentQuantity || 0
  emit('updateInventory', materialId, current + shortage)
}

const showMaterialDetails = (material: Material) => {
  selectedMaterial.value = material
  showSidebar.value = true
}

const showDependencies = (material: Material) => {
  selectedMaterial.value = material
  showSidebar.value = true
}

const closeSidebar = () => {
  showSidebar.value = false
  setTimeout(() => {
    selectedMaterial.value = null
  }, 300)
}
</script>

<style scoped>
.materials-table-view {
  position: relative;
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 顶部统计栏 */
.summary-bar {
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
  border: 1px solid #e1e8ed;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.summary-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.stat-item {
  text-align: center;
  padding: 1rem;
  background: white;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.stat-label {
  display: block;
  font-size: 0.875rem;
  color: #6c757d;
  font-weight: 500;
  margin-bottom: 0.5rem;
}

.stat-value {
  display: block;
  font-size: 1.5rem;
  font-weight: 700;
  color: #2c3e50;
}

.stat-value.shortage {
  color: #dc3545;
}

.profession-selection h3 {
  margin: 0 0 1rem 0;
  color: #2c3e50;
  font-size: 1.1rem;
}

.profession-toggles {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 0.75rem;
}

.profession-toggle {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem;
  background: white;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.profession-toggle.completed {
  background: linear-gradient(135deg, #d1fae5, #a7f3d0);
  border-color: #10b981;
}

.profession-name {
  font-weight: 500;
  color: #495057;
  min-width: 50px;
}

.group-select {
  flex: 1;
  padding: 0.25rem 0.5rem;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 0.875rem;
}

.fixed-indicator {
  color: #6c757d;
  font-size: 0.875rem;
  font-style: italic;
}

.completion-indicator {
  margin-left: auto;
}

.completed-mark {
  color: #10b981;
  font-weight: bold;
  font-size: 1.1rem;
}

.incomplete-mark {
  color: #6c757d;
  font-size: 1.1rem;
}

/* 表格控制 */
.table-controls {
  background: white;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
}

.search-section {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr auto;
  gap: 1rem;
  align-items: center;
}

.search-input, .profession-filter, .type-filter {
  padding: 0.5rem;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 0.875rem;
}

.shortage-only {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 500;
  color: #495057;
  cursor: pointer;
}

/* 主要表格 */
.table-container {
  flex: 1;
  background: white;
  border: 1px solid #e1e8ed;
  border-radius: 8px;
  overflow: auto;
}

.materials-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 1000px;
}

.materials-table th {
  background: #f8f9fa;
  color: #495057;
  font-weight: 600;
  padding: 1rem 0.75rem;
  text-align: left;
  border-bottom: 2px solid #e9ecef;
  position: sticky;
  top: 0;
  z-index: 10;
}

.materials-table td {
  padding: 0.75rem;
  border-bottom: 1px solid #e9ecef;
  vertical-align: middle;
}

.material-row {
  transition: background-color 0.2s ease;
}

.material-row:hover {
  background: #f8f9fa;
}

.material-row.has-shortage {
  background: #fff5f5;
  border-left: 3px solid #e53e3e;
}

.material-row.completed {
  background: #f0fff4;
  border-left: 3px solid #38a169;
}

/* 列宽度 */
.material-col { width: 25%; }
.profession-col { width: 12%; }
.type-col { width: 8%; }
.required-col { width: 8%; }
.current-col { width: 8%; }
.shortage-col { width: 8%; }
.inventory-col { width: 15%; }
.actions-col { width: 16%; }

/* 材料信息 */
.material-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.material-name {
  font-weight: 600;
  color: #2c3e50;
}

.material-meta {
  display: flex;
  gap: 0.5rem;
}

.level, .output-info {
  font-size: 0.75rem;
  padding: 0.125rem 0.5rem;
  border-radius: 12px;
  background: #e9ecef;
  color: #6c757d;
}

/* 徽章 */
.profession-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
}

.type-badge {
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

.type-badge.gathering {
  background: #d4edda;
  color: #155724;
}

.type-badge.crafting {
  background: #fff3cd;
  color: #856404;
}

/* 数值显示 */
.required-value, .current-value, .shortage-value {
  font-weight: 600;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  text-align: center;
  min-width: 40px;
  display: inline-block;
}

.required-value {
  background: #e3f2fd;
  color: #1976d2;
}

.current-value {
  background: #f3e5f5;
  color: #7b1fa2;
}

.shortage-value {
  background: #ffebee;
  color: #d32f2f;
}

.sufficient {
  color: #388e3c;
  font-weight: bold;
  font-size: 1.1rem;
}

.no-requirement {
  color: #9e9e9e;
  text-align: center;
}

/* 库存控制 */
.inventory-controls {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.adjust-btn {
  width: 2rem;
  height: 2rem;
  border: 1px solid #ced4da;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.adjust-btn:hover:not(:disabled) {
  background: #e9ecef;
}

.adjust-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.adjust-btn.minus {
  color: #dc3545;
}

.adjust-btn.plus {
  color: #28a745;
}

.quantity-input {
  width: 60px;
  padding: 0.375rem;
  border: 1px solid #ced4da;
  border-radius: 4px;
  text-align: center;
  font-weight: 600;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  gap: 0.25rem;
}

.action-btn {
  width: 2rem;
  height: 2rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-btn.details {
  background: #e3f2fd;
  color: #1976d2;
}

.action-btn.dependencies {
  background: #fff3e0;
  color: #f57c00;
}

.action-btn.auto-fill {
  background: #e8f5e8;
  color: #388e3c;
}

.action-btn:hover {
  transform: scale(1.1);
}

/* 侧边栏（PC端） */
.sidebar {
  position: fixed;
  top: 0;
  right: -400px;
  width: 400px;
  height: 100vh;
  background: white;
  box-shadow: -2px 0 10px rgba(0, 0, 0, 0.1);
  transition: right 0.3s ease;
  z-index: 1000;
}

.sidebar.active {
  right: 0;
}

.sidebar-content {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #e9ecef;
  background: #f8f9fa;
}

.sidebar-header h3 {
  margin: 0;
  color: #2c3e50;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #6c757d;
  padding: 0.25rem;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: #e9ecef;
  color: #495057;
}

/* 底部Sheet（移动端） */
.bottom-sheet {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  pointer-events: none;
}

.bottom-sheet.active {
  pointer-events: all;
}

.sheet-backdrop {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.bottom-sheet.active .sheet-backdrop {
  opacity: 1;
}

.sheet-content {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  border-radius: 16px 16px 0 0;
  max-height: 80vh;
  transform: translateY(100%);
  transition: transform 0.3s ease;
  display: flex;
  flex-direction: column;
}

.bottom-sheet.active .sheet-content {
  transform: translateY(0);
}

.sheet-handle {
  width: 40px;
  height: 4px;
  background: #ced4da;
  border-radius: 2px;
  margin: 0.75rem auto 0;
}

.sheet-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-bottom: 1px solid #e9ecef;
}

.sheet-header h3 {
  margin: 0;
  color: #2c3e50;
}

/* 遮罩层 */
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  z-index: 999;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .summary-stats {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .profession-toggles {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .materials-table-view {
    height: 100vh;
  }
  
  .summary-bar {
    padding: 1rem;
    margin-bottom: 1rem;
  }
  
  .summary-stats {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
  }
  
  .stat-item {
    padding: 0.75rem;
  }
  
  .stat-value {
    font-size: 1.25rem;
  }
  
  .profession-toggles {
    grid-template-columns: 1fr;
  }
  
  .search-section {
    grid-template-columns: 1fr;
    gap: 0.75rem;
  }
  
  .table-container {
    border-radius: 8px 8px 0 0;
  }
  
  .materials-table {
    min-width: 800px;
  }
  
  .materials-table th,
  .materials-table td {
    padding: 0.5rem 0.375rem;
    font-size: 0.875rem;
  }
  
  .material-name {
    font-size: 0.875rem;
  }
  
  .inventory-controls {
    flex-direction: column;
    gap: 0.25rem;
  }
  
  .action-buttons {
    flex-direction: column;
    gap: 0.25rem;
  }
  
  .action-btn {
    width: 1.75rem;
    height: 1.75rem;
    font-size: 0.75rem;
  }
}

@media (max-width: 480px) {
  .summary-stats {
    grid-template-columns: 1fr;
  }
  
  .materials-table {
    min-width: 600px;
  }
}
</style>
