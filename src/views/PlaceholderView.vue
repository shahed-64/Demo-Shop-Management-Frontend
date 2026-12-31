<template>
  <div class="container-fluid p-4">
    <div class="card border-0 shadow-sm p-4">
      <h3 class="mb-2">{{ route.meta.title || 'Page' }}</h3>
      <p class="text-muted mb-3">This page is under development.</p>
      <RouterLink to="/" class="btn btn-primary align-self-start">
        <i class="bi bi-house me-2"></i>Back to Dashboard
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>
