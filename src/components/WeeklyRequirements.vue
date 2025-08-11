<template>
  <div class="weekly-requirements">
    <h2>本周需求</h2>
    
    <div class="professions">
      <div 
        v-for="profession in professions" 
        :key="profession.id"
        class="profession"
      >
        <h3>{{ profession.name }}</h3>
        
        <!-- 固定需求 -->
        <div v-if="profession.weeklyRequirements[0].isFixed" class="fixed-requirements">
          <div class="materials-list">
            <div 
              v-for="req in profession.weeklyRequirements[0].materials"
              :key="req.materialId"
              class="material-item"
            >
              <span class="material-name">{{ getMaterialName(req.materialId) }}</span>
              <span class="quantity">{{ req.quantity }}</span>
            </div>
          </div>
        </div>
        
        <!-- 分组需求 -->
        <div v-else class="group-requirements">
          <div class="group-selector">
            <label>选择本周组别：</label>
            <select 
              :value="selectedWeeklyGroups[profession.id] || ''"
              @change="(e) => onGroupSelect(profession.id, (e.target as HTMLSelectElement).value)"
            >
              <option value="">请选择...</option>
              <option 
                v-for="group in profession.weeklyRequirements[0].groups"
                :key="group.id"
                :value="group.id"
              >
                {{ group.name }}
              </option>
            </select>
          </div>
          
          <div 
            v-if="selectedWeeklyGroups[profession.id]"
            class="selected-group-materials"
          >
            <div 
              v-for="req in getSelectedGroupMaterials(profession)"
              :key="req.materialId"
              class="material-item"
            >
              <span class="material-name">{{ getMaterialName(req.materialId) }}</span>
              <span class="quantity">{{ req.quantity }}</span>
            </div>
          </div>
        </div>
        
        <!-- 职业完成状态 -->
        <div class="status">
          <span 
            :class="['status-indicator', { completed: getProfessionCompleted(profession.id) }]"
          >
            {{ getProfessionCompleted(profession.id) ? '已完成' : '未完成' }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Profession, MaterialRequirement } from '../types'

interface Props {
  professions: Profession[]
  materials: any[]
  selectedWeeklyGroups: Record<string, string>
  professionStatuses: any[]
}

interface Emits {
  (event: 'selectGroup', professionId: string, groupId: string): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const getMaterialName = (materialId: string) => {
  const material = props.materials.find(m => m.id === materialId)
  return material?.name || materialId
}

const onGroupSelect = (professionId: string, groupId: string) => {
  emit('selectGroup', professionId, groupId)
}

const getSelectedGroupMaterials = (profession: Profession): MaterialRequirement[] => {
  const selectedGroupId = props.selectedWeeklyGroups[profession.id]
  if (!selectedGroupId || !profession.weeklyRequirements[0].groups) return []
  
  const selectedGroup = profession.weeklyRequirements[0].groups.find(g => g.id === selectedGroupId)
  return selectedGroup?.materials || []
}

const getProfessionCompleted = (professionId: string) => {
  const status = props.professionStatuses.find(s => s.professionId === professionId)
  return status?.isCompleted || false
}
</script>

<style scoped>
.weekly-requirements {
  margin-bottom: 2rem;
}

.professions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1rem;
}

.profession {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 1rem;
  background: #f9f9f9;
}

.profession h3 {
  margin: 0 0 1rem 0;
  color: #333;
}

.materials-list, .selected-group-materials {
  margin-top: 0.5rem;
}

.material-item {
  display: flex;
  justify-content: space-between;
  padding: 0.25rem 0;
  border-bottom: 1px solid #eee;
}

.material-name {
  font-weight: 500;
}

.quantity {
  color: #666;
  font-weight: bold;
}

.group-selector {
  margin-bottom: 1rem;
}

.group-selector label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
}

.group-selector select {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.status {
  margin-top: 1rem;
  text-align: center;
}

.status-indicator {
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  font-weight: bold;
  font-size: 0.875rem;
}

.status-indicator:not(.completed) {
  background: #fee;
  color: #c33;
}

.status-indicator.completed {
  background: #efe;
  color: #363;
}
</style>
