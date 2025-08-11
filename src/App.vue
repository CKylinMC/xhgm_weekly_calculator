<template>
  <div id="app">
    <header class="app-header">
      <h1>星痕共鸣 - 材料追踪器</h1>
      <p>管理你的生活职业材料需求</p>
    </header>

    <main class="app-main">
      <WeeklyRequirements
        :professions="gameData.state.professions"
        :materials="gameData.state.materials"
        :selected-weekly-groups="gameData.state.selectedWeeklyGroups"
        :profession-statuses="gameData.getProfessionStatus.value"
        @select-group="gameData.selectWeeklyGroup"
      />

      <RequirementSummary
        :calculations="gameData.getRequirementCalculations.value"
        :materials="gameData.state.materials"
        :max-focus-points="gameData.state.maxFocusPoints"
      />

      <InventoryManager
        :materials="gameData.state.materials"
        :inventory="gameData.state.inventory"
        :requirements="gameData.getRequirementCalculations.value"
        @update-inventory="gameData.updateInventory"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useGameData } from './composables/useGameData'
import WeeklyRequirements from './components/WeeklyRequirements.vue'
import RequirementSummary from './components/RequirementSummary.vue'
import InventoryManager from './components/InventoryManager.vue'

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
}

#app {
  min-height: 100vh;
}

.app-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2rem;
  text-align: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.app-header h1 {
  margin: 0 0 0.5rem 0;
  font-size: 2.5rem;
  font-weight: 600;
}

.app-header p {
  margin: 0;
  font-size: 1.125rem;
  opacity: 0.9;
}

.app-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

@media (max-width: 768px) {
  .app-header {
    padding: 1.5rem 1rem;
  }
  
  .app-header h1 {
    font-size: 2rem;
  }
  
  .app-main {
    padding: 1rem;
  }
}
</style>
