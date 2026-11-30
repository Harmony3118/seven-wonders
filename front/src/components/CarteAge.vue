<script setup lang="ts">
import type { FrontCard } from '../../../shared/typesCard';

defineProps<{ card: FrontCard }>()
</script>

<template>
  <div class="carte" :style="{ backgroundColor: card.color }">
    {{ card.name }}
  </div>
</template>

<style scoped>
.carte {
  padding: 1rem;
  border: 2px solid rgba(0, 0, 0, 0.4);
  border-radius: 8px;
  color: white;
  width: 10rem;
  text-align: center;
}
</style>
