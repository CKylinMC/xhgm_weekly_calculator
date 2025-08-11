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
  margin-bottom: 2rem;
}

.description {
  color: #666;
  margin-bottom: 1.5rem;
}

.search-filter {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.search-input, .profession-filter {
  padding: 0.5rem;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 1rem;
}

.search-input {
  flex: 1;
  min-width: 200px;
}

.profession-filter {
  min-width: 150px;
}

.materials-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1rem;
}

.material-card {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 1rem;
  background: white;
  transition: border-color 0.2s;
}

.material-card.has-shortage {
  border-color: #ff6b6b;
  box-shadow: 0 0 0 1px rgba(255, 107, 107, 0.2);
}

.material-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.75rem;
}

.material-name {
  margin: 0;
  font-size: 1.1rem;
  color: #333;
}

.material-profession {
  background: #e9ecef;
  color: #495057;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
}

.material-details {
  margin-bottom: 1rem;
  font-size: 0.875rem;
}

.gathering-sources, .required-materials, .output-info, .special-notes {
  margin-bottom: 0.5rem;
}

.gathering-sources ul, .required-materials ul {
  margin: 0.25rem 0 0 0;
  padding-left: 1.5rem;
}

.gathering-sources li, .required-materials li {
  margin-bottom: 0.25rem;
}

.inventory-input {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.inventory-input label {
  font-weight: 500;
  min-width: 80px;
}

.quantity-input {
  flex: 1;
  padding: 0.5rem;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 1rem;
}

.requirement-info {
  display: flex;
  gap: 1rem;
  font-size: 0.875rem;
  font-weight: 500;
}

.required {
  color: #6c757d;
}

.shortage {
  color: #dc3545;
}

@media (max-width: 768px) {
  .materials-grid {
    grid-template-columns: 1fr;
  }
  
  .search-filter {
    flex-direction: column;
  }
  
  .search-input, .profession-filter {
    width: 100%;
  }
}
</style>
