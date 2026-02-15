<template>
  <div
    class="group relative bg-white rounded-3xl shadow-lg overflow-hidden transform transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:-translate-y-2"
  >
    <!-- Image -->
    <div class="relative w-full h-48 overflow-hidden rounded-t-3xl">
      <img
        v-if="article.imageUrl"
        :src="article.imageUrl"
        alt="Article Image"
        class="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-110"
      />
      <div class="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
    </div>

    <!-- Card content -->
    <div class="p-6">
      <!-- Title -->
      <h2
        class="text-2xl font-extrabold text-gray-900 mb-3 transition-all duration-500 group-hover:text-3xl group-hover:text-red-600"
      >
        {{ article.title }}
      </h2>

      <!-- Author & Date -->
      <p class="text-gray-200 text-sm mb-4 flex items-center gap-2 bg-red-600/70 px-2 py-1 rounded inline-block">
        <span class="font-semibold">By {{ article.author }}</span> •
        <span>{{ article.date }}</span>
      </p>

      <!-- Body -->
      <p
        class="text-gray-700 text-center whitespace-pre-line max-h-32 overflow-hidden transition-all duration-500 group-hover:max-h-96 group-hover:overflow-auto"
      >
        {{ article.body }}
      </p>
    </div>

    <!-- Footer / link -->
    <div
      class="p-4 bg-gradient-to-r from-red-50 to-red-100 text-center transition-all duration-500 group-hover:bg-gradient-to-l"
    >
      <a
        :href="article.url"
        target="_blank"
        class="text-red-600 font-semibold hover:text-red-800 hover:underline"
      >
        Read Original Article
      </a>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  article: {
    type: Object,
    required: true
  }
});

const { article } = props;
</script>

<style scoped>
.group:hover {
  cursor: pointer;
}
</style>
