<template>
  <div class="inventory-manager">
    <h2>库存管理</h2>
    <p class="description">输入你当前拥有的各种材料数量</p>
    
    <div class="search-filter">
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
    </div>

    <div class="materials-grid">
      <div 
        v-for="material in filteredMaterials"
        :key="material.id"
        class="material-card"
        :class="{ 'has-shortage': hasShortage(material.id) }"
      >
        <div class="material-header">
          <h3 class="material-name">{{ material.name }}</h3>
          <span class="material-profession">{{ getProfessionDisplayName(material.profession) }}</span>
        </div>
        
        <div class="material-details">
          <div v-if="material.gatheringSources" class="gathering-sources">
            <strong>采集来源：</strong>
            <ul>
              <li v-for="source in material.gatheringSources" :key="source">
                {{ source }}
              </li>
            </ul>
          </div>
          
          <div v-if="material.requiredMaterials" class="required-materials">
            <strong>制作需求：</strong>
            <ul>
              <li v-for="req in material.requiredMaterials" :key="req.materialId">
                {{ getMaterialName(req.materialId) }} x{{ req.quantity }}
              </li>
            </ul>
          </div>
          
          <div v-if="material.outputQuantity && material.outputQuantity > 1" class="output-info">
            <strong>产出：</strong>一次制作产出 {{ material.outputQuantity }} 个
          </div>
          
          <div v-if="material.specialNotes" class="special-notes">
            <strong>备注：</strong>{{ material.specialNotes }}
          </div>
        </div>

        <div class="inventory-input">
          <label :for="`qty-${material.id}`">当前数量：</label>
          <input
            :id="`qty-${material.id}`"
            type="number"
            min="0"
            :value="getInventoryQuantity(material.id)"
            @input="(e) => updateQuantity(material.id, parseInt((e.target as HTMLInputElement).value) || 0)"
            class="quantity-input"
          />
        </div>

        <div v-if="getRequiredQuantity(material.id) > 0" class="requirement-info">
          <div class="required">需要：{{ getRequiredQuantity(material.id) }}</div>
          <div class="shortage" v-if="getShortage(material.id) > 0">
            缺少：{{ getShortage(material.id) }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Material, InventoryItem, RequirementCalculation } from '../types'

interface Props {
  materials: Material[]
  inventory: InventoryItem[]
  requirements?: RequirementCalculation[]
}

interface Emits {
  (event: 'updateInventory', materialId: string, quantity: number): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const searchTerm = ref('')
const filterProfession = ref('')

const uniqueProfessions = computed(() => {
  return [...new Set(props.materials.map(m => m.profession))]
})

const filteredMaterials = computed(() => {
  return props.materials.filter(material => {
    const matchesSearch = material.name.toLowerCase().includes(searchTerm.value.toLowerCase())
    const matchesProfession = !filterProfession.value || material.profession === filterProfession.value
    return matchesSearch && matchesProfession
  })
})

const getInventoryQuantity = (materialId: string) => {
  return props.inventory.find(item => item.materialId === materialId)?.currentQuantity || 0
}

const updateQuantity = (materialId: string, quantity: number) => {
  emit('updateInventory', materialId, quantity)
}

const getMaterialName = (materialId: string) => {
  const material = props.materials.find(m => m.id === materialId)
  return material?.name || materialId
}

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

const getRequiredQuantity = (materialId: string) => {
  if (!props.requirements) return 0
  const req = props.requirements.find(r => r.materialId === materialId)
  return req?.required || 0
}

const getShortage = (materialId: string) => {
  if (!props.requirements) return 0
  const req = props.requirements.find(r => r.materialId === materialId)
  return req?.shortage || 0
}

const hasShortage = (materialId: string) => {
  return getShortage(materialId) > 0
}
</script>

<style scoped>
.inventory-manager {
  margin-bottom: 3rem;
}

.inventory-manager h2 {
  font-size: 1.75rem;
  margin-bottom: 1rem;
  color: #2c3e50;
  border-bottom: 3px solid #667eea;
  padding-bottom: 0.5rem;
}

.description {
  color: #6c757d;
  margin-bottom: 2rem;
  font-size: 1.1rem;
  line-height: 1.6;
}

.search-filter {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 1.5rem;
  margin-bottom: 2rem;
  padding: 1.5rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border: 1px solid #e1e8ed;
}

.search-input, .profession-filter {
  padding: 0.75rem 1rem;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.3s ease;
  background: white;
}

.search-input:focus, .profession-filter:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.search-input {
  min-width: 250px;
}

.profession-filter {
  min-width: 180px;
}

.materials-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(380px, 1fr));
  gap: 1.5rem;
}

.material-card {
  border: 1px solid #e1e8ed;
  border-radius: 16px;
  padding: 1.5rem;
  background: linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.material-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #28a745, #20c997);
}

.material-card.has-shortage {
  border-color: #ff6b6b;
  box-shadow: 0 4px 16px rgba(255, 107, 107, 0.2);
}

.material-card.has-shortage::before {
  background: linear-gradient(90deg, #ff6b6b, #dc3545);
}

.material-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
}

.material-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
  gap: 1rem;
}

.material-name {
  margin: 0;
  font-size: 1.2rem;
  color: #2c3e50;
  font-weight: 700;
  line-height: 1.3;
}

.material-profession {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.material-details {
  margin-bottom: 1.5rem;
  font-size: 0.9rem;
  line-height: 1.5;
}

.gathering-sources, .required-materials, .output-info, .special-notes {
  margin-bottom: 1rem;
  padding: 0.75rem;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 3px solid #667eea;
}

.gathering-sources strong, .required-materials strong, .output-info strong, .special-notes strong {
  color: #495057;
  font-weight: 600;
}

.gathering-sources ul, .required-materials ul {
  margin: 0.5rem 0 0 0;
  padding-left: 1.5rem;
}

.gathering-sources li, .required-materials li {
  margin-bottom: 0.25rem;
  color: #6c757d;
}

.inventory-input {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
  border: 2px solid #e9ecef;
}

.inventory-input label {
  font-weight: 600;
  min-width: 90px;
  color: #495057;
}

.quantity-input {
  flex: 1;
  padding: 0.75rem;
  border: 2px solid #dee2e6;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: 600;
  text-align: center;
  transition: all 0.3s ease;
  background: white;
}

.quantity-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.requirement-info {
  display: flex;
  gap: 1.5rem;
  font-size: 0.9rem;
  font-weight: 600;
  padding: 0.75rem;
  background: #e3f2fd;
  border-radius: 8px;
  border-left: 3px solid #2196f3;
}

.required {
  color: #1976d2;
}

.shortage {
  color: #d32f2f;
  background: #ffebee;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  border: 1px solid #ffcdd2;
}

/* PC优化 */
@media (min-width: 1200px) {
  .materials-grid {
    grid-template-columns: repeat(auto-fit, minmax(420px, 1fr));
    gap: 2rem;
  }
  
  .material-card {
    padding: 2rem;
  }
  
  .inventory-manager h2 {
    font-size: 2rem;
  }
  
  .description {
    font-size: 1.2rem;
  }
  
  .search-filter {
    padding: 2rem;
    grid-template-columns: 2fr 1fr;
  }
}

/* 平板优化 */
@media (max-width: 1024px) and (min-width: 769px) {
  .materials-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 1.25rem;
  }
  
  .search-filter {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
}

/* 移动端优化 */
@media (max-width: 768px) {
  .materials-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .material-card {
    padding: 1rem;
  }
  
  .inventory-manager h2 {
    font-size: 1.5rem;
  }
  
  .description {
    font-size: 1rem;
  }
  
  .search-filter {
    grid-template-columns: 1fr;
    gap: 1rem;
    padding: 1rem;
  }
  
  .search-input, .profession-filter {
    width: 100%;
    min-width: unset;
  }
  
  .material-header {
    flex-direction: column;
    align-items: stretch;
    gap: 0.75rem;
  }
  
  .material-profession {
    align-self: flex-start;
  }
  
  .inventory-input {
    flex-direction: column;
    align-items: stretch;
    gap: 0.75rem;
  }
  
  .inventory-input label {
    min-width: unset;
    text-align: center;
  }
  
  .requirement-info {
    flex-direction: column;
    gap: 0.75rem;
    text-align: center;
  }
}

/* 大屏优化 */
@media (min-width: 1400px) {
  .materials-grid {
    grid-template-columns: repeat(auto-fit, minmax(450px, 1fr));
    gap: 2.5rem;
  }
}
</style>
