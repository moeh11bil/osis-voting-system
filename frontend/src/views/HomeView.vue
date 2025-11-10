<template>
  <div class="max-w-5xl mx-auto px-4 py-8">
    <div class="text-center mb-16">
      <h1 class="text-5xl font-extrabold text-gray-900 mb-4">Selamat Datang di E-Voting OSIS</h1>
      <p class="text-xl text-gray-600 max-w-2xl mx-auto">
        Sistem voting yang aman, transparan, dan mudah digunakan untuk pemilihan Ketua OSIS.
      </p>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-10 mb-16">
      <div class="bg-white p-8 rounded-xl shadow-lg text-center transform hover:scale-105 transition-transform duration-300">
        <div class="text-blue-500 text-5xl mb-5 inline-block">🗳️</div>
        <h3 class="text-2xl font-bold mb-3">Voting Mudah</h3>
        <p class="text-gray-600">
          Proses pemilihan yang simpel dan intuitif untuk seluruh siswa.
        </p>
      </div>

      <div class="bg-white p-8 rounded-xl shadow-lg text-center transform hover:scale-105 transition-transform duration-300">
        <div class="text-green-500 text-5xl mb-5 inline-block">🔒</div>
        <h3 class="text-2xl font-bold mb-3">Aman & Terjamin</h3>
        <p class="text-gray-600">
          Setiap siswa dijamin hanya dapat memberikan satu suara.
        </p>
      </div>

      <div class="bg-white p-8 rounded-xl shadow-lg text-center transform hover:scale-105 transition-transform duration-300">
        <div class="text-purple-500 text-5xl mb-5 inline-block">📊</div>
        <h3 class="text-2xl font-bold mb-3">Hasil Transparan</h3>
        <p class="text-gray-600">
          Hasil perhitungan suara dapat dilihat secara real-time oleh semua.
        </p>
      </div>
    </div>

    <div class="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6">
      <router-link
        to="/voting"
        class="bg-blue-600 text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 w-full sm:w-auto text-center"
      >
        Mulai Memilih
      </router-link>
      <router-link
        to="/results"
        class="bg-gray-800 text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-gray-900 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1 w-full sm:w-auto text-center"
      >
        Lihat Hasil
      </router-link>
    </div>
  </div>
</template>

<script>
export default {
  name: 'HomeView'
}
</script>