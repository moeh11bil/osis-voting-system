<template>
  <div id="app" class="min-h-screen bg-gray-50">
    <header class="bg-white shadow-md sticky top-0 z-40">
      <div class="container mx-auto px-4">
        <div class="flex justify-between items-center py-4">
          <router-link to="/" class="text-2xl font-bold text-blue-600">E-Voting OSIS</router-link>
          <div class="sm:hidden">
            <button @click="isMobileMenuOpen = !isMobileMenuOpen" class="text-gray-500 hover:text-gray-700 focus:outline-none focus:text-gray-700">
              <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path v-if="!isMobileMenuOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
                <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
          <nav :key="forceUpdateKey" class="hidden sm:block">
            <ul class="flex items-center space-x-6">
              <template v-if="!isAdminLoggedIn">
                <li><router-link to="/" class="text-gray-700 hover:bg-gray-100 rounded-md px-3 py-2 font-medium transition-colors">Beranda</router-link></li>
                <li><router-link to="/voting" class="text-gray-700 hover:bg-gray-100 rounded-md px-3 py-2 font-medium transition-colors">Voting</router-link></li>
                <li><router-link to="/results" class="text-gray-700 hover:bg-gray-100 rounded-md px-3 py-2 font-medium transition-colors">Hasil</router-link></li>
                <li><router-link to="/admin/login" class="bg-blue-500 text-white px-4 py-2 rounded-md font-semibold hover:bg-blue-600 transition-colors">Admin</router-link></li>
              </template>
              <template v-if="isAdminLoggedIn && !isOnAdminLoginPage">
                <li><router-link to="/admin/dashboard" class="text-gray-700 hover:bg-gray-100 rounded-md px-3 py-2 font-medium transition-colors">Dasbor</router-link></li>
                <li>
                  <button @click="logout()" class="flex items-center text-red-500 hover:bg-gray-100 rounded-md px-3 py-2 font-medium transition-colors bg-transparent border-none cursor-pointer">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                    Logout
                  </button>
                </li>
              </template>
            </ul>
          </nav>
        </div>
      </div>
      <!-- Mobile Menu -->
      <div v-if="isMobileMenuOpen" class="sm:hidden bg-white shadow-md py-2">
        <nav :key="forceUpdateKey">
          <ul class="flex flex-col items-center space-y-2">
            <template v-if="!isAdminLoggedIn">
              <li class="mb-1"><router-link to="/" @click="isMobileMenuOpen = false" class="block w-full text-center py-3 text-gray-700 hover:bg-gray-100 rounded-md font-medium transition-colors">Beranda</router-link></li>
              <li class="mb-1"><router-link to="/voting" @click="isMobileMenuOpen = false" class="block w-full text-center py-3 text-gray-700 hover:bg-gray-100 rounded-md font-medium transition-colors">Voting</router-link></li>
              <li class="mb-1"><router-link to="/results" @click="isMobileMenuOpen = false" class="block w-full text-center py-3 text-gray-700 hover:bg-gray-100 rounded-md font-medium transition-colors">Hasil</router-link></li>
              <li class="mb-1"><router-link to="/admin/login" @click="isMobileMenuOpen = false" class="block w-full text-center px-4 py-3 bg-blue-500 text-white rounded-md font-semibold hover:bg-blue-600 transition-colors">Admin</router-link></li>
            </template>
            <template v-if="isAdminLoggedIn && !isOnAdminLoginPage">
              <li class="mb-1"><router-link to="/admin/dashboard" @click="isMobileMenuOpen = false" class="block w-full text-center py-3 text-gray-700 hover:bg-gray-100 rounded-md font-medium transition-colors">Dasbor</router-link></li>
              <li class="mb-1">
                <button @click="logout" class="block w-full text-center py-3 flex items-center justify-center text-red-500 hover:bg-gray-100 rounded-md font-medium transition-colors bg-transparent border-none cursor-pointer w-full">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                  Logout
                </button>
              </li>
            </template>
          </ul>
        </nav>
      </div>
    </header>

    <main class="py-10">
      <div class="container mx-auto px-4">
        <router-view />
      </div>
    </main>

    <footer class="py-6 text-center text-gray-500 text-sm border-t border-gray-200 mt-8">
      <p>&copy; {{ new Date().getFullYear() }} Sistem E-Voting OSIS By Moeh. Hak Cipta Dilindungi.</p>
    </footer>
    
    <div v-if="showLogoutModal" class="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 px-4">
      <div class="bg-white rounded-lg p-6 max-w-md w-full mx-4 text-center">
        <h3 class="text-xl font-semibold text-gray-800 mb-4">Konfirmasi Logout</h3>
        <p class="text-gray-600 mb-6">Apakah Anda yakin ingin keluar? Anda harus login kembali untuk mengakses panel admin.</p>
        <div class="flex justify-center space-x-4">
          <button @click="showLogoutModal = false" class="px-5 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 font-medium">Batal</button>
          <button @click="confirmLogout" class="px-5 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 font-medium">Logout</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      showLogoutModal: false,
      forceUpdateKey: 0,
      isMobileMenuOpen: false // New data property for mobile menu
    }
  },
  computed: {
    isAdminLoggedIn() {
      return !!localStorage.getItem('adminToken');
    },
    isOnAdminLoginPage() {
      return this.$route.name === 'AdminLogin';
    }
  },
  watch: {
    $route() {
      this.forceUpdateKey += 1;
    }
  },
  mounted() {
    window.addEventListener('storage', this.handleStorageChange);
  },
  beforeUnmount() {
    window.removeEventListener('storage', this.handleStorageChange);
  },
  methods: {
    handleStorageChange(event) {
      if (event.key === 'adminToken') {
        this.forceUpdateKey += 1;
      }
    },
    logout() {
      this.showLogoutModal = true;
    },
    confirmLogout() {
      this.showLogoutModal = false;
      localStorage.removeItem('adminToken');
      this.isMobileMenuOpen = false; // Close mobile menu after logout
      window.location.href = '/admin/login';
    }
  }
}
</script>