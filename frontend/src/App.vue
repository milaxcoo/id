<template>
  <div class="container">
    <h1>🚀 Load Testing Dashboard</h1>
    
    <div class="api-info">
      <strong>API Endpoint:</strong> <code>{{ apiUrl }}</code>
    </div>

    <div class="form-group">
      <label for="apiUrl">API URL:</label>
      <input
        id="apiUrl"
        v-model="apiUrl"
        type="text"
        placeholder="http://localhost:3000"
        :disabled="isRunning"
      />
    </div>

    <div class="form-group">
      <label for="requestsCount">Number of Requests:</label>
      <input
        id="requestsCount"
        v-model.number="requestsCount"
        type="number"
        min="1"
        max="10000"
        :disabled="isRunning"
      />
    </div>

    <div class="form-group">
      <label for="delayMs">Delay Between Requests (ms):</label>
      <input
        id="delayMs"
        v-model.number="delayMs"
        type="number"
        min="0"
        max="5000"
        :disabled="isRunning"
      />
    </div>

    <div class="form-group">
      <label for="limit">Items Per Request (limit):</label>
      <input
        id="limit"
        v-model.number="limit"
        type="number"
        min="1"
        max="1000"
        :disabled="isRunning"
      />
    </div>

    <div class="button-group">
      <button
        class="btn-start"
        @click="startTest"
        :disabled="isRunning"
      >
        {{ isRunning ? 'Running...' : 'Start Load Test' }}
      </button>
      <button
        class="btn-stop"
        @click="stopTest"
        :disabled="!isRunning"
      >
        Stop Test
      </button>
    </div>

    <div v-if="stats.total > 0" class="stats">
      <h2>Test Statistics</h2>
      
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progressPercentage + '%' }">
          {{ progressPercentage }}%
        </div>
      </div>

      <div class="stat-item">
        <span class="stat-label">Total Requests:</span>
        <span class="stat-value">{{ stats.total }}</span>
      </div>

      <div class="stat-item">
        <span class="stat-label">Sent:</span>
        <span class="stat-value">{{ stats.sent }}</span>
      </div>

      <div class="stat-item">
        <span class="stat-label">Successful:</span>
        <span class="stat-value success">{{ stats.success }}</span>
      </div>

      <div class="stat-item">
        <span class="stat-label">Failed:</span>
        <span class="stat-value error">{{ stats.error }}</span>
      </div>

      <div class="stat-item">
        <span class="stat-label">Elapsed Time:</span>
        <span class="stat-value">{{ elapsedTime }} ms</span>
      </div>

      <div class="stat-item">
        <span class="stat-label">Average Response Time:</span>
        <span class="stat-value">{{ averageResponseTime }} ms</span>
      </div>

      <div class="stat-item">
        <span class="stat-label">Requests per Second:</span>
        <span class="stat-value">{{ requestsPerSecond }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue'
import axios from 'axios'

const apiUrl = ref('http://localhost:3000')
const requestsCount = ref(100)
const delayMs = ref(10)
const limit = ref(100)
const isRunning = ref(false)
const shouldStop = ref(false)

const stats = ref({
  total: 0,
  sent: 0,
  success: 0,
  error: 0,
})

const startTime = ref(0)
const elapsedTime = ref(0)
const responseTimes = ref([])
let timerInterval = null

const progressPercentage = computed(() => {
  if (stats.value.total === 0) return 0
  return Math.round(((stats.value.success + stats.value.error) / stats.value.total) * 100)
})

const averageResponseTime = computed(() => {
  if (responseTimes.value.length === 0) return 0
  const sum = responseTimes.value.reduce((a, b) => a + b, 0)
  return Math.round(sum / responseTimes.value.length)
})

const requestsPerSecond = computed(() => {
  if (elapsedTime.value === 0) return 0
  return ((stats.value.success + stats.value.error) / (elapsedTime.value / 1000)).toFixed(2)
})

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))

const makeRequest = async () => {
  const requestStart = Date.now()
  try {
    await axios.get(`${apiUrl.value}/items`, {
      params: {
        limit: limit.value,
        offset: Math.floor(Math.random() * 10000)
      },
      timeout: 30000
    })
    const requestTime = Date.now() - requestStart
    responseTimes.value.push(requestTime)
    stats.value.success++
  } catch (error) {
    stats.value.error++
    console.error('Request failed:', error.message)
  }
}

const startTest = async () => {
  isRunning.value = true
  shouldStop.value = false
  
  // Reset stats
  stats.value = {
    total: requestsCount.value,
    sent: 0,
    success: 0,
    error: 0,
  }
  responseTimes.value = []
  elapsedTime.value = 0
  startTime.value = Date.now()

  // Start timer
  timerInterval = setInterval(() => {
    elapsedTime.value = Date.now() - startTime.value
  }, 100)

  // Send requests
  for (let i = 0; i < requestsCount.value && !shouldStop.value; i++) {
    stats.value.sent++
    makeRequest() // Fire and forget for parallel execution
    
    if (delayMs.value > 0 && i < requestsCount.value - 1) {
      await sleep(delayMs.value)
    }
  }

  // Wait for all requests to complete
  const checkCompletion = setInterval(() => {
    if (stats.value.success + stats.value.error >= stats.value.sent || shouldStop.value) {
      clearInterval(checkCompletion)
      clearInterval(timerInterval)
      isRunning.value = false
      elapsedTime.value = Date.now() - startTime.value
    }
  }, 100)
}

const stopTest = () => {
  shouldStop.value = true
  if (timerInterval) {
    clearInterval(timerInterval)
  }
  isRunning.value = false
  elapsedTime.value = Date.now() - startTime.value
}

onUnmounted(() => {
  if (timerInterval) {
    clearInterval(timerInterval)
  }
})
</script>
