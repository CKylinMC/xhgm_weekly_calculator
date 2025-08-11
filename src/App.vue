<template>
  <div id="app">
    <header class="app-header">
      <h1>星痕共鸣 - 材料追踪器</h1>
      <p>管理你的生活职业材料需求</p>
    </header>

    <main class="app-main">
      <MaterialsTableView
        :materials="gameData.state.materials"
        :inventory="gameData.state.inventory"
        :requirements="gameData.getRequirementCalculations.value"
        :professions="gameData.state.professions"
        :selected-weekly-groups="gameData.state.selectedWeeklyGroups"
        :profession-statuses="gameData.getProfessionStatus.value"
        :max-focus-points="gameData.state.maxFocusPoints"
        @update-inventory="gameData.updateInventory"
        @select-group="gameData.selectWeeklyGroup"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useGameData } from '@/composables/useGameData'
import MaterialsTableView from '@comps/MaterialsTableView.vue'

const gameData = useGameData()

onMounted(() => {
  gameData.initializeData()
})
</script>

<style>
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: #f5f5f5;
  color: #333;
  line-height: 1.6;
}

#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2rem;
  text-align: center;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.app-header h1 {
  margin: 0 0 0.5rem 0;
  font-size: 2.5rem;
  font-weight: 600;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.app-header p {
  margin: 0;
  font-size: 1.125rem;
  opacity: 0.9;
}

.app-main {
  flex: 1;
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
  width: 100%;
}

/* PC优化 - 更大屏幕的布局 */
@media (min-width: 1200px) {
  .app-main {
    padding: 2.5rem;
  }
  
  .app-header h1 {
    font-size: 3rem;
  }
  
  .app-header p {
    font-size: 1.25rem;
  }
}

/* 平板设备 */
@media (max-width: 1024px) and (min-width: 769px) {
  .app-main {
    padding: 1.5rem;
  }
  
  .app-header h1 {
    font-size: 2.25rem;
  }
}

/* 移动端 */
@media (max-width: 768px) {
  .app-header {
    padding: 1.5rem 1rem;
    position: relative;
  }
  
  .app-header h1 {
    font-size: 2rem;
  }
  
  .app-header p {
    font-size: 1rem;
  }
  
  .app-main {
    padding: 1rem;
  }
}

/* 滚动条美化 */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
