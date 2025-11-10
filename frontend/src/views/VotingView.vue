<template>
  <div class="max-w-4xl mx-auto px-4 py-8">
    <h1 class="text-4xl font-bold text-center mb-10 text-gray-900">Pemilihan Ketua OSIS</h1>

    <!-- Verification Section -->
    <div v-if="!verifiedStudent" class="bg-white p-8 rounded-xl shadow-lg mb-8">
      <h3 class="text-2xl font-semibold mb-3">Verifikasi Identitas Anda</h3>
      <p class="text-gray-600 mb-6">Silakan masukkan NISN Anda untuk memverifikasi bahwa Anda berhak memilih.</p>

      <form @submit.prevent="verifyStudent" class="space-y-4">
        <div>
          <label for="nisn" class="block text-sm font-medium text-gray-700 mb-1">NISN</label>
          <input
            v-model="nisn"
            type="text"
            id="nisn"
            placeholder="Masukkan NISN Anda"
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition"
            required
          />
        </div>

        <button
          type="submit"
          :disabled="verifying"
          class="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {{ verifying ? 'Memverifikasi...' : 'Verifikasi' }}
        </button>
      </form>

      <div v-if="verificationError" class="mt-4 p-3 bg-red-100 text-red-700 rounded-lg">
        {{ verificationError }}
      </div>
    </div>

    <!-- Candidate Selection -->
    <div v-if="verifiedStudent && !hasVoted" class="bg-white p-8 rounded-xl shadow-lg">
      <div class="mb-8 text-center">
        <h3 class="text-2xl font-semibold mb-2">Selamat Datang, {{ verifiedStudent.name }}!</h3>
        <p class="text-gray-600">Kelas: {{ verifiedStudent.class }}</p>
      </div>

      <h4 class="text-xl font-medium mb-6 text-center">Silakan pilih kandidat pilihan Anda:</h4>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          v-for="candidate in candidates"
          :key="candidate.id"
          class="border-2 rounded-xl p-6 transition-all duration-300 cursor-pointer hover:shadow-md"
          :class="{ 'border-blue-500 bg-blue-50': selectedCandidateId === candidate.id, 'border-gray-200': selectedCandidateId !== candidate.id }"
          @click="selectedCandidateId = candidate.id"
        >
          <div class="flex flex-col items-center text-center">
            <div class="flex-shrink-0 mb-4">
              <div v-if="candidate.photo_url" class="w-24 h-24 bg-gray-200 rounded-lg overflow-hidden ring-4 ring-white shadow-md">
                <img :src="candidate.photo_url" :alt="candidate.name" class="w-full h-full object-cover" />
              </div>
              <div v-else class="w-24 h-24 bg-gray-200 rounded-lg flex items-center justify-center ring-4 ring-white shadow-md">
                <span class="text-4xl">👤</span>
              </div>
            </div>
            <div class="flex-1">
              <h5 class="text-xl font-bold text-gray-900">{{ candidate.name }} & {{ candidate.vice_name }}</h5>
              <div class="mt-4">
                <p class="font-semibold text-gray-800">Visi:</p>
                <p class="text-gray-600 text-sm">{{ candidate.vision }}</p>
              </div>
              <div class="mt-3">
                <p class="font-semibold text-gray-800">Misi:</p>
                <p class="text-gray-600 text-sm">{{ candidate.mission }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="mt-10 flex justify-center">
        <button
          @click="showConfirmation = true"
          :disabled="!selectedCandidateId"
          class="bg-green-600 text-white py-3 px-8 rounded-full font-bold text-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg hover:shadow-xl transform hover:-translate-y-1"
        >
          Kirim Suara
        </button>
      </div>
    </div>

    <!-- Success Message -->
    <div v-if="hasVoted" class="bg-white p-10 rounded-xl shadow-lg text-center">
      <div class="text-6xl text-green-500 mb-5">✅</div>
      <h3 class="text-3xl font-bold mb-3">Terima Kasih Telah Memilih!</h3>
      <p class="text-gray-600 mb-8">Suara Anda telah berhasil direkam.</p>
      <router-link
        to="/"
        class="inline-block bg-blue-600 text-white px-8 py-3 rounded-full font-semibold hover:bg-blue-700 transition-colors"
      >
        Kembali ke Beranda
      </router-link>
    </div>

    <!-- Confirmation Modal -->
    <div v-if="showConfirmation" class="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 px-4">
      <div class="bg-white p-8 rounded-xl shadow-2xl max-w-md w-full text-center">
        <h4 class="text-2xl font-bold mb-4">Konfirmasi Pilihan Anda</h4>
        <p class="mb-6 text-gray-700">Apakah Anda yakin ingin memilih <strong>{{ selectedCandidateName }}</strong>?<br>Pilihan tidak dapat diubah kembali.</p>

        <div class="flex space-x-4 justify-center">
          <button
            @click="showConfirmation = false"
            class="bg-gray-300 text-gray-800 px-6 py-2 rounded-lg font-semibold hover:bg-gray-400 transition-colors"
          >
            Batal
          </button>
          <button
            @click="submitVote"
            :disabled="submitting"
            class="bg-green-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors"
          >
            {{ submitting ? 'Mengirim...' : 'Ya, Konfirmasi' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'VotingView',
  data() {
    return {
      nisn: '',
      verifying: false,
      verificationError: '',
      verifiedStudent: null,
      candidates: [],
      selectedCandidateId: null,
      hasVoted: false,
      showConfirmation: false,
      submitting: false
    }
  },
  computed: {
    selectedCandidateName() {
      const candidate = this.candidates.find(c => c.id === this.selectedCandidateId);
      return candidate ? `${candidate.name} & ${candidate.vice_name}` : '';
    }
  },
  methods: {
    async verifyStudent() {
      this.verifying = true;
      this.verificationError = '';

      try {
        const response = await axios.post('/api/voting/verify', { nisn: this.nisn });

        if (response.data.success) {
          this.verifiedStudent = response.data.student;
          await this.loadCandidates();
        } else {
          this.verificationError = response.data.message || 'Verification failed';
        }
      } catch (error) {
        this.verificationError = error.response?.data?.message || 'An error occurred during verification';
      } finally {
        this.verifying = false;
      }
    },

    async loadCandidates() {
      try {
        const response = await axios.get('/api/results/results');
        this.candidates = response.data.candidates;
      } catch (error) {
        console.error('Error loading candidates:', error);
      }
    },

    async submitVote() {
      this.submitting = true;

      try {
        await axios.post('/api/voting/vote', {
          nisn: this.nisn,
          candidateId: this.selectedCandidateId
        });

        this.hasVoted = true;
        this.showConfirmation = false;
        
        // Notify other components that a vote has been submitted
        if (typeof window !== 'undefined' && window.dispatchEvent) {
          window.dispatchEvent(new CustomEvent('voteSubmitted', { detail: { candidateId: this.selectedCandidateId } }));
        }
      } catch (error) {
        console.error('Error submitting vote:', error);
        alert(error.response?.data?.message || 'An error occurred while submitting your vote');
      } finally {
        this.submitting = false;
      }
    }
  }
}
</script>