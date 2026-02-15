<template>
  <header class="bg-red-600 text-white shadow-md sticky top-0 z-50">
    <div class="container mx-auto flex justify-between items-center p-4">
      <h1 class="text-2xl font-bold whitespace-nowrap">Crewe News Scraper</h1>

      <!-- Animated Carousel -->
      <div class="overflow-hidden w-96 relative">
        <div
          class="flex animate-scroll whitespace-nowrap space-x-12"
          :style="{ transform: `translateX(-${scroll}px)` }"
        >
          <span v-for="(item, index) in carouselItems" :key="index" class="text-sm font-medium">
            {{ item }}
          </span>
        </div>
      </div>

      <nav>
        <a href="/" class="hover:underline">Home</a>
      </nav>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted } from "vue";

const carouselItems = [
  "Latest Crewe news updates",
  "Jobs and career opportunities",
  "Police alerts and reports",
  "Community events this week",
  "Motors and automotive news"
];

const scroll = ref(0);

onMounted(() => {
  const totalWidth = 1000; // adjust based on content width
  setInterval(() => {
    scroll.value = (scroll.value + 1) % totalWidth;
  }, 20); // adjust speed
});
</script>

<style scoped>
@keyframes scroll {
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(-100%);
  }
}

.animate-scroll {
  display: flex;
  gap: 3rem;
}
</style>
