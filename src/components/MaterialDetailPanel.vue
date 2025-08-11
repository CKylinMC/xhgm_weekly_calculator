<template>
  <div class="material-detail-panel">
    <div class="material-header">
      <div class="material-basic-info">
        <h4>{{ material.name }}</h4>
        <div class="material-tags">
          <span class="profession-tag">{{ getProfessionDisplayName(material.profession) }}</span>
          <span class="type-tag" :class="material.type">
            {{ material.type === 'gathering' ? '采集' : '制造' }}
          </span>
          <span v-if="material.level" class="level-tag">Lv.{{ material.level }}</span>
        </div>
      </div>
    </div>

    <div class="detail-sections">
      <!-- 基础信息 -->
      <div class="detail-section">
        <h5>基础信息</h5>
        <div class="info-grid">
          <div class="info-item">
            <span class="label">商店价格:</span>
            <span class="value">{{ material.shopPrice || 0 }} 金币</span>
          </div>
          <div class="info-item">
            <span class="label">专注点:</span>
            <span class="value">{{ material.focusPointCost || 0 }}</span>
          </div>
          <div v-if="material.outputQuantity && material.outputQuantity > 1" class="info-item">
            <span class="label">单次产出:</span>
            <span class="value">{{ material.outputQuantity }} 个</span>
          </div>
        </div>
      </div>

      <!-- 采集来源 -->
      <div v-if="material.gatheringSources && material.gatheringSources.length > 0" class="detail-section">
        <h5>采集来源</h5>
        <ul class="source-list">
          <li v-for="source in material.gatheringSources" :key="source" class="source-item">
            {{ source }}
          </li>
        </ul>
      </div>

      <!-- 制作需求 -->
      <div v-if="material.requiredMaterials && material.requiredMaterials.length > 0" class="detail-section">
        <h5>制作需求</h5>
        <div class="required-materials">
          <div 
            v-for="req in material.requiredMaterials"
            :key="req.materialId"
            class="required-item"
            @click="jumpToMaterial(req.materialId)"
          >
            <div class="required-info">
              <span class="material-name">{{ getMaterialName(req.materialId) }}</span>
              <span class="quantity">x{{ req.quantity }}</span>
            </div>
            <div class="availability">
              <span class="available">现有: {{ getAvailableQuantity(req.materialId) }}</span>
              <span v-if="getShortageForRequired(req.materialId, req.quantity) > 0" 
                    class="shortage">
                缺少: {{ getShortageForRequired(req.materialId, req.quantity) }}
              </span>
            </div>
            <button class="jump-btn" title="跳转到此材料">→</button>
          </div>
        </div>
      </div>

      <!-- 制作计算 -->
      <div v-if="material.requiredMaterials && material.requiredMaterials.length > 0" class="detail-section">
        <h5>制作计算器</h5>
        <div class="craft-calculator">
          <div class="calc-input">
            <label>制作数量:</label>
            <input 
              v-model.number="craftQuantity"
              type="number"
              min="1"
              class="quantity-input"
            />
          </div>
          <div class="calc-results">
            <h6>所需材料:</h6>
            <div 
              v-for="req in material.requiredMaterials"
              :key="req.materialId"
              class="calc-requirement"
            >
              <span class="material-name">{{ getMaterialName(req.materialId) }}</span>
              <span class="total-needed">{{ req.quantity * craftQuantity }}</span>
            </div>
            <div class="calc-summary">
              <div class="summary-item">
                <span>总专注点:</span>
                <span>{{ (material.focusPointCost || 0) * craftQuantity }}</span>
              </div>
              <div class="summary-item">
                <span>总成本:</span>
                <span>{{ calculateTotalCost() }} 金币</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 特殊说明 -->
      <div v-if="material.specialNotes" class="detail-section">
        <h5>特殊说明</h5>
        <p class="special-notes">{{ material.specialNotes }}</p>
      </div>

      <!-- 被依赖情况 -->
      <div v-if="usedByMaterials.length > 0" class="detail-section">
        <h5>被以下材料需要</h5>
        <div class="used-by-list">
          <div 
            v-for="usage in usedByMaterials"
            :key="usage.materialId"
            class="used-by-item"
            @click="jumpToMaterial(usage.materialId)"
          >
            <span class="material-name">{{ usage.materialName }}</span>
            <span class="usage-quantity">需要 {{ usage.quantity }} 个</span>
            <button class="jump-btn" title="跳转到此材料">→</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Material } from '@/types'

interface Props {
  material: Material
  materials: Material[]
}

interface Emits {
  (event: 'jumpToMaterial', materialId: string): void
  (event: 'close'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const craftQuantity = ref(1)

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

const getMaterialName = (materialId: string) => {
  const material = props.materials.find(m => m.id === materialId)
  return material?.name || materialId
}

const getAvailableQuantity = (_materialId: string) => {
  // 这里需要从父组件获取库存信息，暂时返回0
  return 0
}

const getShortageForRequired = (materialId: string, required: number) => {
  const available = getAvailableQuantity(materialId)
  return Math.max(0, required - available)
}

const usedByMaterials = computed(() => {
  return props.materials
    .filter(m => m.requiredMaterials?.some(req => req.materialId === props.material.id))
    .map(m => ({
      materialId: m.id,
      materialName: m.name,
      quantity: m.requiredMaterials?.find(req => req.materialId === props.material.id)?.quantity || 0
    }))
})

const calculateTotalCost = () => {
  if (!props.material.requiredMaterials) return 0
  
  return props.material.requiredMaterials.reduce((total, req) => {
    const reqMaterial = props.materials.find(m => m.id === req.materialId)
    return total + (reqMaterial?.shopPrice || 0) * req.quantity * craftQuantity.value
  }, 0)
}

const jumpToMaterial = (materialId: string) => {
  emit('jumpToMaterial', materialId)
}
</script>

<style scoped>
.material-detail-panel {
  height: 100%;
  overflow-y: auto;
  padding: 1rem;
}

.material-header {
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #e9ecef;
}

.material-basic-info h4 {
  margin: 0 0 0.75rem 0;
  color: #2c3e50;
  font-size: 1.25rem;
}

.material-tags {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.profession-tag, .type-tag, .level-tag {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

.profession-tag {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
}

.type-tag.gathering {
  background: #d4edda;
  color: #155724;
}

.type-tag.crafting {
  background: #fff3cd;
  color: #856404;
}

.level-tag {
  background: #e2e3e5;
  color: #495057;
}

.detail-sections {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.detail-section {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 1rem;
  border-left: 4px solid #667eea;
}

.detail-section h5 {
  margin: 0 0 1rem 0;
  color: #495057;
  font-size: 1rem;
  font-weight: 600;
}

.detail-section h6 {
  margin: 0 0 0.75rem 0;
  color: #6c757d;
  font-size: 0.875rem;
  font-weight: 600;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.5rem;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem;
  background: white;
  border-radius: 4px;
}

.label {
  color: #6c757d;
  font-weight: 500;
}

.value {
  color: #2c3e50;
  font-weight: 600;
}

.source-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.source-item {
  padding: 0.5rem;
  margin-bottom: 0.5rem;
  background: white;
  border-radius: 4px;
  border-left: 3px solid #28a745;
}

.required-materials, .used-by-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.required-item, .used-by-item {
  display: flex;
  align-items: center;
  padding: 0.75rem;
  background: white;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid #dee2e6;
}

.required-item:hover, .used-by-item:hover {
  background: #e9ecef;
  transform: translateX(4px);
}

.required-info, .usage-quantity {
  flex: 1;
}

.required-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.material-name {
  font-weight: 500;
  color: #495057;
}

.quantity {
  color: #667eea;
  font-weight: 600;
}

.availability {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  margin-right: 0.75rem;
}

.available {
  color: #28a745;
  font-size: 0.75rem;
}

.shortage {
  color: #dc3545;
  font-size: 0.75rem;
  font-weight: 600;
}

.jump-btn {
  background: #667eea;
  color: white;
  border: none;
  border-radius: 50%;
  width: 2rem;
  height: 2rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.jump-btn:hover {
  background: #5a67d8;
  transform: scale(1.1);
}

.craft-calculator {
  background: white;
  border-radius: 6px;
  padding: 1rem;
}

.calc-input {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.calc-input label {
  font-weight: 500;
  color: #495057;
}

.quantity-input {
  padding: 0.5rem;
  border: 1px solid #ced4da;
  border-radius: 4px;
  width: 80px;
  text-align: center;
}

.calc-requirement {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem;
  margin-bottom: 0.25rem;
  background: #f8f9fa;
  border-radius: 4px;
}

.total-needed {
  font-weight: 600;
  color: #667eea;
}

.calc-summary {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #dee2e6;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  padding: 0.25rem 0;
  font-weight: 500;
}

.special-notes {
  margin: 0;
  padding: 0.75rem;
  background: white;
  border-radius: 4px;
  color: #495057;
  line-height: 1.5;
}

@media (max-width: 768px) {
  .material-detail-panel {
    padding: 0.75rem;
  }
  
  .detail-section {
    padding: 0.75rem;
  }
  
  .required-item, .used-by-item {
    flex-direction: column;
    align-items: stretch;
    gap: 0.5rem;
  }
  
  .availability {
    align-items: flex-start;
  }
}
</style>
