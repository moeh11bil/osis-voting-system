<template>
  <div>
    <router-view v-if="isAuthenticated" />
    <div v-else class="max-w-md mx-auto mt-12">
      <div class="bg-white p-8 rounded-lg shadow-md text-center">
        <div class="text-5xl text-red-500 mb-4">🔒</div>
        <h3 class="text-xl font-semibold mb-2">Access Denied</h3>
        <p class="text-gray-600 mb-6">Please log in to access the admin dashboard.</p>
        <router-link 
          to="/admin/login" 
          class="inline-block bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          Go to Login
        </router-link>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ProtectedRoute',
  computed: {
    isAuthenticated() {
      return localStorage.getItem('adminToken') !== null;
    }
  },
  mounted() {
    if (!this.isAuthenticated) {
      this.$router.push('/admin/login');
    }
  }
}
</script>