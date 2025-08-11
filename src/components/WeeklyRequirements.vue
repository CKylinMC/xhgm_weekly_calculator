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
  margin-bottom: 3rem;
}

.weekly-requirements h2 {
  font-size: 1.75rem;
  margin-bottom: 1.5rem;
  color: #2c3e50;
  border-bottom: 3px solid #667eea;
  padding-bottom: 0.5rem;
}

.professions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 1.5rem;
}

.profession {
  border: 1px solid #e1e8ed;
  border-radius: 12px;
  padding: 1.5rem;
  background: linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.profession::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #667eea, #764ba2);
}

.profession:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.profession h3 {
  margin: 0 0 1.25rem 0;
  color: #2c3e50;
  font-size: 1.25rem;
  font-weight: 600;
}

.materials-list, .selected-group-materials {
  margin-top: 1rem;
}

.material-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  margin-bottom: 0.5rem;
  border-radius: 8px;
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  transition: background-color 0.2s ease;
}

.material-item:hover {
  background: #e9ecef;
}

.material-name {
  font-weight: 500;
  color: #495057;
}

.quantity {
  color: #667eea;
  font-weight: bold;
  background: #e7f1ff;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.875rem;
}

.group-selector {
  margin-bottom: 1.25rem;
}

.group-selector label {
  display: block;
  margin-bottom: 0.75rem;
  font-weight: 600;
  color: #495057;
}

.group-selector select {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e9ecef;
  border-radius: 8px;
  font-size: 1rem;
  background: white;
  transition: border-color 0.3s ease;
}

.group-selector select:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.status {
  margin-top: 1.5rem;
  text-align: center;
}

.status-indicator {
  padding: 0.5rem 1.25rem;
  border-radius: 25px;
  font-weight: 600;
  font-size: 0.875rem;
  display: inline-block;
  transition: all 0.3s ease;
}

.status-indicator:not(.completed) {
  background: linear-gradient(135deg, #fee2e2, #fca5a5);
  color: #dc2626;
  border: 1px solid #fca5a5;
}

.status-indicator.completed {
  background: linear-gradient(135deg, #d1fae5, #86efac);
  color: #059669;
  border: 1px solid #86efac;
}

/* PC优化 */
@media (min-width: 1200px) {
  .professions {
    grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
    gap: 2rem;
  }
  
  .profession {
    padding: 2rem;
  }
  
  .weekly-requirements h2 {
    font-size: 2rem;
  }
}

/* 平板优化 */
@media (max-width: 1024px) and (min-width: 769px) {
  .professions {
    grid-template-columns: repeat(2, 1fr);
    gap: 1.25rem;
  }
}

/* 移动端优化 */
@media (max-width: 768px) {
  .professions {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .profession {
    padding: 1rem;
  }
  
  .weekly-requirements h2 {
    font-size: 1.5rem;
  }
  
  .material-item {
    padding: 0.5rem;
    flex-direction: column;
    align-items: stretch;
    text-align: center;
    gap: 0.5rem;
  }
  
  .quantity {
    align-self: center;
  }
}
</style>
