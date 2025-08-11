<template>
  <div class="requirement-summary">
    <h2>需求总结</h2>
    
    <div class="summary-stats">
      <div class="stat-card">
        <h3>总计费用</h3>
        <span class="stat-value">{{ totalCost }} 金币</span>
      </div>
      <div class="stat-card">
        <h3>总计专注点</h3>
        <span class="stat-value">{{ totalFocusPoints }}</span>
      </div>
      <div class="stat-card">
        <h3>剩余专注点</h3>
        <span class="stat-value">{{ remainingFocusPoints }}</span>
      </div>
    </div>
    
    <div class="requirements-table">
      <table>
        <thead>
          <tr>
            <th>材料名称</th>
            <th>需要数量</th>
            <th>现有数量</th>
            <th>缺少数量</th>
            <th>购买费用</th>
            <th>制作专注点</th>
          </tr>
        </thead>
        <tbody>
          <tr 
            v-for="calc in calculations"
            :key="calc.materialId"
            :class="{ 'completed': calc.shortage === 0 }"
          >
            <td class="material-name">{{ getMaterialName(calc.materialId) }}</td>
            <td class="required">{{ calc.required }}</td>
            <td class="available">{{ calc.available }}</td>
            <td class="shortage">
              <span v-if="calc.shortage > 0" class="shortage-value">
                {{ calc.shortage }}
              </span>
              <span v-else class="completed-mark">✓</span>
            </td>
            <td class="cost">{{ calc.totalCost }} 金币</td>
            <td class="focus-points">{{ calc.totalFocusPoints }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <div v-if="hasShortage" class="shortage-summary">
      <h3>缺少材料清单</h3>
      <div class="shortage-list">
        <div 
          v-for="calc in shortageItems"
          :key="calc.materialId"
          class="shortage-item"
        >
          <span class="material-name">{{ getMaterialName(calc.materialId) }}</span>
          <span class="shortage-amount">缺少 {{ calc.shortage }} 个</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { RequirementCalculation, Material } from '../types'

interface Props {
  calculations: RequirementCalculation[]
  materials: Material[]
  maxFocusPoints: number
}

const props = defineProps<Props>()

const getMaterialName = (materialId: string) => {
  const material = props.materials.find(m => m.id === materialId)
  return material?.name || materialId
}

const totalCost = computed(() => {
  return props.calculations.reduce((sum, calc) => sum + calc.totalCost, 0)
})

const totalFocusPoints = computed(() => {
  return props.calculations.reduce((sum, calc) => sum + calc.totalFocusPoints, 0)
})

const remainingFocusPoints = computed(() => {
  return Math.max(0, props.maxFocusPoints - totalFocusPoints.value)
})

const hasShortage = computed(() => {
  return props.calculations.some(calc => calc.shortage > 0)
})

const shortageItems = computed(() => {
  return props.calculations.filter(calc => calc.shortage > 0)
})
</script>

<style scoped>
.requirement-summary {
  margin-bottom: 2rem;
}

.summary-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 8px;
  padding: 1rem;
  text-align: center;
}

.stat-card h3 {
  margin: 0 0 0.5rem 0;
  color: #495057;
  font-size: 0.875rem;
  font-weight: 500;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: bold;
  color: #212529;
}

.requirements-table {
  overflow-x: auto;
  margin-bottom: 2rem;
}

table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

th, td {
  padding: 0.75rem;
  text-align: left;
  border-bottom: 1px solid #dee2e6;
}

th {
  background: #f8f9fa;
  font-weight: 600;
  color: #495057;
}

tr.completed {
  background: #f8fff8;
}

.material-name {
  font-weight: 500;
}

.required, .available, .shortage, .cost, .focus-points {
  text-align: right;
}

.shortage-value {
  color: #dc3545;
  font-weight: bold;
}

.completed-mark {
  color: #28a745;
  font-weight: bold;
  font-size: 1.2rem;
}

.shortage-summary {
  background: #fff3cd;
  border: 1px solid #ffeaa7;
  border-radius: 8px;
  padding: 1rem;
}

.shortage-summary h3 {
  margin: 0 0 1rem 0;
  color: #856404;
}

.shortage-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 0.5rem;
}

.shortage-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem;
  background: white;
  border-radius: 4px;
  border: 1px solid #ffeaa7;
}

.shortage-amount {
  color: #dc3545;
  font-weight: bold;
}
</style>
