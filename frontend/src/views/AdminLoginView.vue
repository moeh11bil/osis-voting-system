<template>
  <div class="flex items-center justify-center min-h-screen bg-gray-100">
    <div class="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg">
      <div class="text-center">
        <h1 class="text-3xl font-bold text-gray-900">Login Admin</h1>
        <p class="mt-2 text-gray-600">Masuk untuk mengelola sistem E-Voting.</p>
      </div>
      
      <form @submit.prevent="login" class="space-y-6">
        <div>
          <label for="username" class="block text-sm font-medium text-gray-700">Username</label>
          <div class="mt-1">
            <input
              v-model="username"
              type="text"
              id="username"
              placeholder="Masukkan username admin"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 transition"
              required
            />
          </div>
        </div>
        
        <div>
          <label for="password" class="block text-sm font-medium text-gray-700">Password</label>
          <div class="mt-1">
            <input
              v-model="password"
              type="password"
              id="password"
              placeholder="Masukkan password"
              class="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 transition"
              required
            />
          </div>
        </div>
        
        <button
          type="submit"
          :disabled="loggingIn"
          class="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-lg font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all"
        >
          {{ loggingIn ? 'Sedang masuk...' : 'Login' }}
        </button>
      </form>
      
      <div v-if="loginError" class="mt-4 p-4 bg-red-100 text-red-800 rounded-lg text-center">
        {{ loginError }}
      </div>
      
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'AdminLoginView',
  data() {
    return {
      username: '',
      password: '',
      loggingIn: false,
      loginError: ''
    }
  },
  methods: {
    async login() {
      this.loggingIn = true;
      this.loginError = '';
      
      try {
        const response = await axios.post('/api/admin/login', {
          username: this.username,
          password: this.password
        });
        
        if (response.data.token) {
          localStorage.setItem('adminToken', response.data.token);
          // Refresh the page to ensure all state and UI is reset properly
          window.location.reload();
        }
      } catch (error) {
        this.loginError = error.response?.data?.message || 'Login failed';
      } finally {
        this.loggingIn = false;
      }
    }
  }
}
</script>