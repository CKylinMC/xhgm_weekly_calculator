<template>
  <div v-if="wizardState.isActive" class="wizard-overlay">
    <div class="wizard-container">
      <!-- 向导头部 -->
      <div class="wizard-header">
        <h2>📋 材料需求向导</h2>
        <div class="wizard-progress">
          <span class="step-info">
            {{ wizardState.currentStepIndex + 1 }} / {{ wizardState.steps.length }}
          </span>
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: `${((wizardState.currentStepIndex + 1) / wizardState.steps.length) * 100}%` }"
            ></div>
          </div>
        </div>
        <button class="close-btn" @click="closeWizard">✕</button>
      </div>

      <!-- 当前步骤内容 -->
      <div v-if="currentStep" class="wizard-content">
        <div class="step-header">
          <div class="material-info">
            <h3>{{ currentMaterial?.name }}</h3>
            <span class="material-type" :class="currentStep.isPrimaryMaterial ? 'primary' : 'dependency'">
              {{ currentStep.isPrimaryMaterial ? '主要材料' : '依赖材料' }}
            </span>
            <span v-if="currentStep.profession" class="profession-badge">
              {{ getProfessionName(currentStep.profession) }}
            </span>
          </div>
          
          <div class="requirement-info">
            <div class="required">
              <span class="label">需要：</span>
              <span class="value">{{ currentStep.requiredQuantity }}</span>
            </div>
            <div class="current" :class="{ shortage: currentStep.currentQuantity < currentStep.requiredQuantity }">
              <span class="label">当前：</span>
              <span class="value">{{ currentStep.currentQuantity }}</span>
            </div>
            <div class="shortage" v-if="currentStep.currentQuantity < currentStep.requiredQuantity">
              <span class="label">缺少：</span>
              <span class="value">{{ currentStep.requiredQuantity - currentStep.currentQuantity }}</span>
            </div>
          </div>
        </div>

        <!-- 数量调整器 -->
        <div class="quantity-adjuster">
          <h4>调整库存数量</h4>
          <div class="adjuster-controls">
            <button class="adjust-btn minus" @click="adjustQuantity(-10)" :disabled="currentStep.currentQuantity <= 0">
              -10
            </button>
            <button class="adjust-btn minus" @click="adjustQuantity(-1)" :disabled="currentStep.currentQuantity <= 0">
              -1
            </button>
            <input 
              v-model.number="currentStep.currentQuantity"
              @input="updateInventoryQuantity"
              type="number" 
              min="0" 
              class="quantity-input"
            />
            <button class="adjust-btn plus" @click="adjustQuantity(1)">
              +1
            </button>
            <button class="adjust-btn plus" @click="adjustQuantity(10)">
              +10
            </button>
            <button class="auto-fill-btn" @click="autoFillToRequired">
              补至需求量
            </button>
          </div>
        </div>

        <!-- 材料详情 -->
        <div v-if="currentMaterial" class="material-details">
          <div class="detail-row">
            <span class="label">商店价格：</span>
            <span class="value">{{ currentMaterial.shopPrice }} 金币</span>
          </div>
          <div class="detail-row" v-if="currentMaterial.focusPointCost > 0">
            <span class="label">专注点消耗：</span>
            <span class="value">{{ currentMaterial.focusPointCost }}</span>
          </div>
          <div class="detail-row" v-if="currentMaterial.requiredMaterials?.length">
            <span class="label">制作材料：</span>
            <div class="required-materials">
              <span 
                v-for="req in currentMaterial.requiredMaterials" 
                :key="req.materialId"
                class="required-material"
              >
                {{ getMaterial(req.materialId)?.name }} ×{{ req.quantity }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 导航按钮 -->
      <div class="wizard-footer">
        <div class="navigation-buttons">
          <button 
            class="nav-btn prev" 
            @click="previousStep" 
            :disabled="wizardState.currentStepIndex === 0"
          >
            ← 上一个
          </button>
          
          <button class="nav-btn skip" @click="skipStep">
            跳过
          </button>
          
          <button 
            class="nav-btn next" 
            @click="nextStep"
            :disabled="wizardState.currentStepIndex >= wizardState.steps.length - 1"
          >
            下一个 →
          </button>
        </div>
        
        <div class="action-buttons">
          <button class="action-btn bulk-edit" @click="toggleBulkEdit">
            📝 批量编辑
          </button>
          
          <button 
            v-if="wizardState.currentStepIndex >= wizardState.steps.length - 1"
            class="action-btn complete"
            @click="completeCurrentPhase"
          >
            {{ currentStep?.isPrimaryMaterial ? '🧪 补全依赖材料' : '✅ 完成向导' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 批量编辑模式 -->
    <MaterialBulkEditor v-if="wizardState.showBulkEdit" @close="toggleBulkEdit" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useGameData } from '@/composables/useGameData'
import MaterialBulkEditor from '@comps/MaterialBulkEditor.vue'

const { 
  wizardState, 
  getMaterial, 
  updateInventory,
  nextStep,
  previousStep,
  skipStep,
  completeWizard,
  toggleBulkEdit,
  state
} = useGameData()

// 当前步骤
const currentStep = computed(() => {
  if (wizardState.currentStepIndex < wizardState.steps.length) {
    return wizardState.steps[wizardState.currentStepIndex]
  }
  return null
})

// 当前材料
const currentMaterial = computed(() => {
  if (currentStep.value) {
    return getMaterial(currentStep.value.materialId)
  }
  return null
})

// 获取职业名称
const getProfessionName = (professionId: string) => {
  const profession = state.professions.find(p => p.id === professionId)
  return profession?.name || professionId
}

// 调整数量
const adjustQuantity = (delta: number) => {
  if (currentStep.value) {
    const newQuantity = Math.max(0, currentStep.value.currentQuantity + delta)
    currentStep.value.currentQuantity = newQuantity
    updateInventoryQuantity()
  }
}

// 更新库存数量
const updateInventoryQuantity = () => {
  if (currentStep.value) {
    updateInventory(currentStep.value.materialId, currentStep.value.currentQuantity)
  }
}

// 自动补全到需求量
const autoFillToRequired = () => {
  if (currentStep.value) {
    currentStep.value.currentQuantity = currentStep.value.requiredQuantity
    updateInventoryQuantity()
  }
}

// 完成当前阶段
const completeCurrentPhase = () => {
  if (currentStep.value?.isPrimaryMaterial) {
    completeWizard()
  } else {
    wizardState.isActive = false
  }
}

// 关闭向导
const closeWizard = () => {
  wizardState.isActive = false
}
</script>

<style scoped>
.wizard-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 1rem;
}

.wizard-container {
  background: white;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  width: 100%;
  max-width: 800px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.wizard-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  border-bottom: 1px solid #e9ecef;
  background: #f8f9fa;
}

.wizard-header h2 {
  margin: 0;
  color: #495057;
  font-size: 1.5rem;
}

.wizard-progress {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.step-info {
  font-weight: 600;
  color: #6c757d;
  min-width: 80px;
  text-align: center;
}

.progress-bar {
  width: 200px;
  height: 8px;
  background: #e9ecef;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #007bff, #28a745);
  border-radius: 4px;
  transition: width 0.3s ease;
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

.wizard-content {
  flex: 1;
  padding: 2rem;
  overflow-y: auto;
}

.step-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
  gap: 2rem;
}

.material-info h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1.5rem;
  color: #495057;
}

.material-type {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.875rem;
  font-weight: 600;
  margin-right: 0.5rem;
}

.material-type.primary {
  background: #e3f2fd;
  color: #1976d2;
}

.material-type.dependency {
  background: #fff3e0;
  color: #f57c00;
}

.profession-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  background: #e8f5e8;
  color: #388e3c;
  border-radius: 12px;
  font-size: 0.875rem;
  font-weight: 600;
}

.requirement-info {
  text-align: right;
}

.requirement-info > div {
  margin-bottom: 0.5rem;
}

.requirement-info .label {
  color: #6c757d;
  margin-right: 0.5rem;
}

.requirement-info .value {
  font-weight: 600;
  font-size: 1.1rem;
}

.current.shortage .value {
  color: #dc3545;
}

.shortage .value {
  color: #dc3545;
  font-weight: bold;
}

.quantity-adjuster {
  margin-bottom: 2rem;
}

.quantity-adjuster h4 {
  margin: 0 0 1rem 0;
  color: #495057;
}

.adjuster-controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.adjust-btn {
  width: 3rem;
  height: 2.5rem;
  border: 1px solid #ced4da;
  background: white;
  border-radius: 6px;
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
  width: 100px;
  padding: 0.5rem;
  border: 2px solid #007bff;
  border-radius: 6px;
  text-align: center;
  font-weight: 600;
  font-size: 1.1rem;
}

.auto-fill-btn {
  padding: 0.5rem 1rem;
  background: #28a745;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: background 0.2s ease;
}

.auto-fill-btn:hover {
  background: #218838;
}

.material-details {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.detail-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.75rem;
}

.detail-row:last-child {
  margin-bottom: 0;
}

.detail-row .label {
  color: #6c757d;
  font-weight: 500;
}

.detail-row .value {
  font-weight: 600;
  color: #495057;
}

.required-materials {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.required-material {
  background: white;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.875rem;
}

.wizard-footer {
  padding: 1.5rem;
  border-top: 1px solid #e9ecef;
  background: #f8f9fa;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.navigation-buttons {
  display: flex;
  gap: 0.5rem;
}

.nav-btn {
  padding: 0.75rem 1.5rem;
  border: 1px solid #ced4da;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.2s ease;
}

.nav-btn:hover:not(:disabled) {
  background: #e9ecef;
}

.nav-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.nav-btn.prev {
  color: #6c757d;
}

.nav-btn.skip {
  color: #ffc107;
  border-color: #ffc107;
}

.nav-btn.skip:hover:not(:disabled) {
  background: #fff3cd;
}

.nav-btn.next {
  color: #007bff;
  border-color: #007bff;
}

.nav-btn.next:hover:not(:disabled) {
  background: #e3f2fd;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.2s ease;
}

.action-btn.bulk-edit {
  background: #6f42c1;
  color: white;
}

.action-btn.bulk-edit:hover {
  background: #5a32a3;
}

.action-btn.complete {
  background: #28a745;
  color: white;
}

.action-btn.complete:hover {
  background: #218838;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .wizard-overlay {
    padding: 0.5rem;
  }
  
  .wizard-container {
    max-width: 100%;
  }
  
  .wizard-header {
    padding: 1rem;
    flex-direction: column;
    gap: 1rem;
  }
  
  .wizard-progress {
    width: 100%;
    justify-content: center;
  }
  
  .step-header {
    flex-direction: column;
    gap: 1rem;
  }
  
  .requirement-info {
    text-align: left;
  }
  
  .wizard-footer {
    flex-direction: column;
    gap: 1rem;
  }
  
  .navigation-buttons {
    width: 100%;
    justify-content: space-between;
  }
  
  .action-buttons {
    width: 100%;
    justify-content: center;
  }
}
</style>
