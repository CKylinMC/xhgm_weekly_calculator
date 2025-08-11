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
  margin-bottom: 3rem;
}

.requirement-summary h2 {
  font-size: 1.75rem;
  margin-bottom: 1.5rem;
  color: #2c3e50;
  border-bottom: 3px solid #667eea;
  padding-bottom: 0.5rem;
}

.summary-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2.5rem;
}

.stat-card {
  background: linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%);
  border: 1px solid #e1e8ed;
  border-radius: 16px;
  padding: 1.5rem;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #667eea, #764ba2);
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.stat-card h3 {
  margin: 0 0 1rem 0;
  color: #6c757d;
  font-size: 0.875rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #2c3e50;
  display: block;
  background: linear-gradient(135deg, #667eea, #764ba2);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.requirements-table {
  overflow-x: auto;
  margin-bottom: 2.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

table {
  width: 100%;
  border-collapse: collapse;
  background: white;
  border-radius: 12px;
  overflow: hidden;
  min-width: 700px;
}

th, td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid #e9ecef;
}

th {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-weight: 600;
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

tbody tr {
  transition: background-color 0.2s ease;
}

tbody tr:hover {
  background: #f8f9fa;
}

tr.completed {
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
}

tr.completed:hover {
  background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%);
}

.material-name {
  font-weight: 600;
  color: #2c3e50;
}

.required, .available, .shortage, .cost, .focus-points {
  text-align: right;
  font-weight: 500;
}

.shortage-value {
  color: #dc3545;
  font-weight: 700;
  background: #fee2e2;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
}

.completed-mark {
  color: #059669;
  font-weight: bold;
  font-size: 1.25rem;
  background: #d1fae5;
  padding: 0.25rem 0.5rem;
  border-radius: 50%;
}

.shortage-summary {
  background: linear-gradient(135deg, #fff8e1 0%, #ffecb3 100%);
  border: 2px solid #ffcc02;
  border-radius: 16px;
  padding: 2rem;
  position: relative;
  overflow: hidden;
}

.shortage-summary::before {
  content: '⚠️';
  position: absolute;
  top: -10px;
  right: -10px;
  font-size: 3rem;
  opacity: 0.3;
}

.shortage-summary h3 {
  margin: 0 0 1.5rem 0;
  color: #b45309;
  font-size: 1.25rem;
  font-weight: 700;
}

.shortage-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1rem;
}

.shortage-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: white;
  border-radius: 8px;
  border: 1px solid #fde68a;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
}

.shortage-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.shortage-amount {
  color: #dc2626;
  font-weight: 700;
  background: #fee2e2;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.875rem;
}

/* PC优化 */
@media (min-width: 1200px) {
  .summary-stats {
    grid-template-columns: repeat(3, 1fr);
    gap: 2rem;
  }
  
  .stat-card {
    padding: 2rem;
  }
  
  .stat-value {
    font-size: 2.5rem;
  }
  
  .requirement-summary h2 {
    font-size: 2rem;
  }
  
  th, td {
    padding: 1.25rem;
  }
}

/* 平板优化 */
@media (max-width: 1024px) and (min-width: 769px) {
  .summary-stats {
    grid-template-columns: repeat(2, 1fr);
    gap: 1.25rem;
  }
  
  .requirements-table {
    overflow-x: scroll;
  }
}

/* 移动端优化 */
@media (max-width: 768px) {
  .summary-stats {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
  
  .stat-card {
    padding: 1.25rem;
  }
  
  .stat-value {
    font-size: 1.75rem;
  }
  
  .requirement-summary h2 {
    font-size: 1.5rem;
  }
  
  .requirements-table {
    margin-bottom: 2rem;
  }
  
  th, td {
    padding: 0.75rem 0.5rem;
    font-size: 0.875rem;
  }
  
  .shortage-list {
    grid-template-columns: 1fr;
  }
  
  .shortage-item {
    flex-direction: column;
    gap: 0.5rem;
    text-align: center;
  }
  
  .shortage-amount {
    align-self: center;
  }
}
</style>
