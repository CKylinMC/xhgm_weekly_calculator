<template>
  <div class="bulk-editor-overlay">
    <div class="bulk-editor-container">
      <div class="bulk-editor-header">
        <h3>📝 批量编辑材料库存</h3>
        <button class="close-btn" @click="$emit('close')">✕</button>
      </div>
      
      <div class="bulk-editor-content">
        <!-- 搜索和筛选 -->
        <div class="filter-section">
          <div class="search-box">
            <input 
              v-model="searchQuery"
              type="text" 
              placeholder="搜索材料..."
              class="search-input"
            />
          </div>
          <div class="filter-buttons">
            <button 
              class="filter-btn"
              :class="{ active: showFilter === 'all' }"
              @click="showFilter = 'all'"
            >
              全部
            </button>
            <button 
              class="filter-btn"
              :class="{ active: showFilter === 'shortage' }"
              @click="showFilter = 'shortage'"
            >
              缺少
            </button>
            <button 
              class="filter-btn"
              :class="{ active: showFilter === 'sufficient' }"
              @click="showFilter = 'sufficient'"
            >
              充足
            </button>
          </div>
        </div>

        <!-- 材料列表 -->
        <div class="materials-list">
          <div 
            v-for="material in filteredMaterials" 
            :key="material.id"
            class="material-row"
            :class="{ shortage: getShortage(material.id) > 0 }"
          >
            <div class="material-info">
              <span class="material-name">{{ material.name }}</span>
              <span class="profession-tag">{{ getProfessionName(material.profession) }}</span>
            </div>
            
            <div class="requirement-info">
              <span class="required">需要: {{ getRequiredQuantity(material.id) }}</span>
              <span class="current">当前: {{ getInventoryQuantity(material.id) }}</span>
              <span v-if="getShortage(material.id) > 0" class="shortage-text">
                缺少: {{ getShortage(material.id) }}
              </span>
            </div>
            
            <div class="quantity-controls">
              <button 
                class="adjust-btn minus" 
                @click="adjustQuantity(material.id, -10)"
                :disabled="getInventoryQuantity(material.id) <= 0"
              >
                -10
              </button>
              <button 
                class="adjust-btn minus" 
                @click="adjustQuantity(material.id, -1)"
                :disabled="getInventoryQuantity(material.id) <= 0"
              >
                -1
              </button>
              <input 
                :value="getInventoryQuantity(material.id)"
                @input="setQuantity(material.id, $event)"
                type="number" 
                min="0" 
                class="quantity-input"
              />
              <button 
                class="adjust-btn plus" 
                @click="adjustQuantity(material.id, 1)"
              >
                +1
              </button>
              <button 
                class="adjust-btn plus" 
                @click="adjustQuantity(material.id, 10)"
              >
                +10
              </button>
              <button 
                class="auto-fill-btn" 
                @click="autoFillToRequired(material.id)"
                :disabled="getShortage(material.id) <= 0"
              >
                补全
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <div class="bulk-editor-footer">
        <div class="summary">
          <span>总材料: {{ filteredMaterials.length }}</span>
          <span>缺少材料: {{ shortageCount }}</span>
        </div>
        <div class="action-buttons">
          <button class="action-btn auto-fill-all" @click="autoFillAll">
            🎯 补全全部缺少材料
          </button>
          <button class="action-btn clear-all" @click="clearAll">
            🗑️ 清空全部
          </button>
          <button class="action-btn done" @click="$emit('close')">
            ✅ 完成
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGameData } from '@/composables/useGameData'

defineEmits<{
  close: []
}>()

const { 
  state, 
  wizardState,
  getMaterial,
  getInventoryQuantity, 
  updateInventory
} = useGameData()

const searchQuery = ref('')
const showFilter = ref<'all' | 'shortage' | 'sufficient'>('all')

// 获取所有相关材料
const allRelevantMaterials = computed(() => {
  const materialIds = new Set<string>()
  
  // 收集向导步骤中的材料
  wizardState.steps.forEach(step => {
    materialIds.add(step.materialId)
    
    // 收集依赖材料
    const material = getMaterial(step.materialId)
    if (material?.requiredMaterials) {
      material.requiredMaterials.forEach(req => {
        materialIds.add(req.materialId)
      })
    }
  })
  
  return Array.from(materialIds)
    .map(id => getMaterial(id))
    .filter((material): material is NonNullable<typeof material> => material !== null)
})

// 获取需求数量
const getRequiredQuantity = (materialId: string) => {
  const step = wizardState.steps.find(s => s.materialId === materialId)
  return step?.requiredQuantity || 0
}

// 获取缺少数量
const getShortage = (materialId: string) => {
  const required = getRequiredQuantity(materialId)
  const current = getInventoryQuantity(materialId)
  return Math.max(0, required - current)
}

// 获取职业名称
const getProfessionName = (professionId: string) => {
  const profession = state.professions.find(p => p.id === professionId)
  return profession?.name || professionId
}

// 筛选后的材料列表
const filteredMaterials = computed(() => {
  let materials = allRelevantMaterials.value

  // 搜索筛选
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    materials = materials.filter(material => 
      material.name.toLowerCase().includes(query) ||
      getProfessionName(material.profession).toLowerCase().includes(query)
    )
  }

  // 状态筛选
  if (showFilter.value === 'shortage') {
    materials = materials.filter(material => getShortage(material.id) > 0)
  } else if (showFilter.value === 'sufficient') {
    materials = materials.filter(material => getShortage(material.id) === 0)
  }

  return materials
})

// 缺少材料数量统计
const shortageCount = computed(() => {
  return allRelevantMaterials.value.filter(material => getShortage(material.id) > 0).length
})

// 调整数量
const adjustQuantity = (materialId: string, delta: number) => {
  const current = getInventoryQuantity(materialId)
  const newQuantity = Math.max(0, current + delta)
  updateInventory(materialId, newQuantity)
  
  // 更新向导步骤中的当前数量
  const step = wizardState.steps.find(s => s.materialId === materialId)
  if (step) {
    step.currentQuantity = newQuantity
  }
}

// 设置数量
const setQuantity = (materialId: string, event: Event) => {
  const target = event.target as HTMLInputElement
  const quantity = Math.max(0, parseInt(target.value) || 0)
  updateInventory(materialId, quantity)
  
  // 更新向导步骤中的当前数量
  const step = wizardState.steps.find(s => s.materialId === materialId)
  if (step) {
    step.currentQuantity = quantity
  }
}

// 自动补全到需求量
const autoFillToRequired = (materialId: string) => {
  const required = getRequiredQuantity(materialId)
  if (required > 0) {
    updateInventory(materialId, required)
    
    // 更新向导步骤中的当前数量
    const step = wizardState.steps.find(s => s.materialId === materialId)
    if (step) {
      step.currentQuantity = required
    }
  }
}

// 补全全部缺少材料
const autoFillAll = () => {
  allRelevantMaterials.value.forEach(material => {
    const shortage = getShortage(material.id)
    if (shortage > 0) {
      autoFillToRequired(material.id)
    }
  })
}

// 清空全部
const clearAll = () => {
  if (confirm('确定要清空全部材料库存吗？')) {
    allRelevantMaterials.value.forEach(material => {
      updateInventory(material.id, 0)
      
      // 更新向导步骤中的当前数量
      const step = wizardState.steps.find(s => s.materialId === material.id)
      if (step) {
        step.currentQuantity = 0
      }
    })
  }
}
</script>

<style scoped>
.bulk-editor-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2100;
  padding: 1rem;
}

.bulk-editor-container {
  background: white;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  width: 100%;
  max-width: 1200px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.bulk-editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #e9ecef;
  background: #f8f9fa;
}

.bulk-editor-header h3 {
  margin: 0;
  color: #495057;
  font-size: 1.3rem;
}

.close-btn {
  width: 2.5rem;
  height: 2.5rem;
  border: none;
  background: #dc3545;
  color: white;
  border-radius: 50%;
  cursor: pointer;
  font-size: 1.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  background: #c82333;
}

.bulk-editor-content {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.filter-section {
  padding: 1.5rem;
  border-bottom: 1px solid #e9ecef;
  background: #f8f9fa;
}

.search-box {
  margin-bottom: 1rem;
}

.search-input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ced4da;
  border-radius: 6px;
  font-size: 1rem;
}

.filter-buttons {
  display: flex;
  gap: 0.5rem;
}

.filter-btn {
  padding: 0.5rem 1rem;
  border: 1px solid #ced4da;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s ease;
}

.filter-btn:hover {
  background: #e9ecef;
}

.filter-btn.active {
  background: #007bff;
  color: white;
  border-color: #007bff;
}

.materials-list {
  flex: 1;
  overflow-y: auto;
  padding: 0;
}

.material-row {
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 1rem;
  align-items: center;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e9ecef;
  transition: background 0.2s ease;
}

.material-row:hover {
  background: #f8f9fa;
}

.material-row.shortage {
  background: #fff5f5;
  border-left: 4px solid #dc3545;
}

.material-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.material-name {
  font-weight: 600;
  color: #495057;
  font-size: 1rem;
}

.profession-tag {
  display: inline-block;
  padding: 0.125rem 0.5rem;
  background: #e8f5e8;
  color: #388e3c;
  border-radius: 8px;
  font-size: 0.75rem;
  font-weight: 500;
  width: fit-content;
}

.requirement-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  text-align: right;
  font-size: 0.875rem;
}

.required {
  color: #6c757d;
}

.current {
  color: #495057;
  font-weight: 600;
}

.shortage-text {
  color: #dc3545;
  font-weight: bold;
}

.quantity-controls {
  display: flex;
  gap: 0.25rem;
  align-items: center;
}

.adjust-btn {
  width: 2.5rem;
  height: 2rem;
  border: 1px solid #ced4da;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
  font-size: 0.75rem;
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
  font-size: 0.875rem;
}

.auto-fill-btn {
  padding: 0.375rem 0.75rem;
  background: #28a745;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.75rem;
  transition: background 0.2s ease;
}

.auto-fill-btn:hover:not(:disabled) {
  background: #218838;
}

.auto-fill-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.bulk-editor-footer {
  padding: 1.5rem;
  border-top: 1px solid #e9ecef;
  background: #f8f9fa;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.summary {
  display: flex;
  gap: 1rem;
  color: #6c757d;
  font-weight: 500;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  font-size: 0.875rem;
  transition: all 0.2s ease;
}

.action-btn.auto-fill-all {
  background: #28a745;
  color: white;
}

.action-btn.auto-fill-all:hover {
  background: #218838;
}

.action-btn.clear-all {
  background: #dc3545;
  color: white;
}

.action-btn.clear-all:hover {
  background: #c82333;
}

.action-btn.done {
  background: #007bff;
  color: white;
}

.action-btn.done:hover {
  background: #0056b3;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .bulk-editor-overlay {
    padding: 0.5rem;
  }
  
  .material-row {
    grid-template-columns: 1fr;
    gap: 0.75rem;
    text-align: left;
  }
  
  .requirement-info {
    text-align: left;
  }
  
  .quantity-controls {
    justify-content: flex-start;
  }
  
  .bulk-editor-footer {
    flex-direction: column;
    gap: 1rem;
  }
  
  .action-buttons {
    width: 100%;
    justify-content: space-between;
  }
}
</style>
