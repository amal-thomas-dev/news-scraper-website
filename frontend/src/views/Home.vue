<template>
  <div class="min-h-screen bg-gray-100">
    <Header />

    <main class="container mx-auto p-6">
      <!-- Page Heading -->
      <h1 class="text-4xl font-extrabold text-gray-900 mb-8 text-center">
        Latest Articles
      </h1>

      <!-- Loading State -->
      <div v-if="loading" class="text-gray-500 text-center text-lg py-10">
        Loading articles...
      </div>

      <!-- Articles Grid -->
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        <ArticleCard
          v-for="(article, index) in articles"
          :key="index"
          :article="article"
        />
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import ArticleCard from "../components/ArticleCard.vue";
import Header from "../components/Header.vue";

const articles = ref([]);
const loading = ref(true);

const fetchArticles = async () => {
  try {
    const res = await fetch("http://localhost:5001/api/articles");
    const data = await res.json();
    articles.value = data;
  } catch (err) {
    console.error("Error fetching articles:", err);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchArticles();
});
</script>
