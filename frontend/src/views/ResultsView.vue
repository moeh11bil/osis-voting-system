<template>
  <div class="max-w-6xl mx-auto px-4 py-8">
    <h1 class="text-4xl font-bold text-center mb-10 text-gray-900">Hasil Pemilihan</h1>

    <!-- Stats Overview -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
      <div class="bg-white p-6 rounded-xl shadow-lg text-center">
        <h3 class="text-lg font-medium text-gray-700 mb-2">Total Siswa</h3>
        <p class="text-4xl font-bold text-blue-600">{{ results.total_students || 0 }}</p>
      </div>
      <div class="bg-white p-6 rounded-xl shadow-lg text-center">
        <h3 class="text-lg font-medium text-gray-700 mb-2">Siswa Telah Memilih</h3>
        <p class="text-4xl font-bold text-green-600">{{ results.voted_students || 0 }}</p>
      </div>
      <div class="bg-white p-6 rounded-xl shadow-lg text-center">
        <h3 class="text-lg font-medium text-gray-700 mb-2">Tingkat Partisipasi</h3>
        <p class="text-4xl font-bold text-purple-600">{{ results.participation_rate || 0 }}%</p>
      </div>
    </div>

    <!-- Chart Container -->
    <div class="bg-white p-6 rounded-xl shadow-lg mb-10">
      <h3 class="text-2xl font-semibold mb-6 text-center">Distribusi Suara</h3>
      <div class="h-96">
        <canvas ref="chartCanvas"></canvas>
      </div>
    </div>

    <!-- Candidates Results -->
    <div class="bg-white rounded-xl shadow-lg p-6">
      <h3 class="text-2xl font-semibold mb-6">Peringkat Kandidat</h3>

      <div class="space-y-6">
        <div
          v-for="(candidate, index) in results.candidates"
          :key="candidate.id"
          class="border border-gray-200 rounded-xl p-6 transition-shadow hover:shadow-md"
        >
          <div class="flex flex-col md:flex-row items-center">
            <div class="flex-shrink-0 text-center mb-4 md:mb-0 md:mr-6">
              <div class="text-2xl font-bold text-gray-400 mb-2">#{{ index + 1 }}</div>
              <div v-if="candidate.photo_url" class="w-20 h-20 bg-gray-200 rounded-full overflow-hidden shadow-md mx-auto">
                <img :src="candidate.photo_url" :alt="candidate.name" class="w-full h-full object-cover" />
              </div>
              <div v-else class="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center shadow-md mx-auto">
                <span class="text-3xl">👤</span>
              </div>
            </div>
            <div class="flex-1 w-full text-center md:text-left">
              <div class="flex flex-col md:flex-row md:items-start md:justify-between md:items-center">
                <div class="mb-4 md:mb-0 md:mr-4">
                  <h4 class="text-xl font-bold text-gray-900">{{ candidate.name }} & {{ candidate.vice_name }}</h4>
                  <div class="mt-3">
                    <p class="font-semibold text-gray-800">Visi:</p>
                    <p class="text-gray-600">{{ candidate.vision }}</p>
                  </div>
                  <div class="mt-3">
                    <p class="font-semibold text-gray-800">Misi:</p>
                    <p class="text-gray-600">{{ candidate.mission }}</p>
                  </div>
                </div>
                <div class="text-center md:text-right">
                  <div class="text-4xl font-extrabold text-blue-600">{{ candidate.vote_count || 0 }}</div>
                  <div class="text-gray-600 font-medium">suara</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

export default {
  name: 'ResultsView',
  data() {
    return {
      results: {
        total_students: 0,
        voted_students: 0,
        participation_rate: 0,
        candidates: []
      },
      chart: null
    }
  },
  async mounted() {
    await this.loadResults();
    this.$nextTick(() => {
      this.createChart();
    });

    // Set up auto-refresh every 30 seconds
    this.refreshInterval = setInterval(async () => {
      await this.loadResults();
      this.updateChart();
    }, 30000);
    
    // Listen for vote submission events to update results immediately
    window.addEventListener('voteSubmitted', this.handleVoteSubmitted);
  },
  beforeUnmount() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
    if (this.chart) {
      this.chart.destroy();
    }
    // Remove event listener when component is destroyed
    window.removeEventListener('voteSubmitted', this.handleVoteSubmitted);
  },
  methods: {
    handleVoteSubmitted() {
      // Update results immediately after a vote is cast
      this.loadResults();
      this.$nextTick(() => {
        this.updateChart();
      });
    },
    
    async loadResults() {
      try {
        const response = await axios.get('/api/results/results');
        this.results = response.data;
      } catch (error) {
        console.error('Error loading results:', error);
      }
    },

    createChart() {
      const ctx = this.$refs.chartCanvas.getContext('2d');

      // Prepare data for the chart
      const labels = this.results.candidates.map(candidate =>
        `${candidate.name} & ${candidate.vice_name}`
      );
      const data = this.results.candidates.map(candidate => candidate.vote_count || 0);

      // Define colors for the chart
      const backgroundColors = [
        'rgba(54, 162, 235, 0.6)',   // Blue
        'rgba(255, 99, 132, 0.6)',   // Red
        'rgba(255, 206, 86, 0.6)',   // Yellow
        'rgba(75, 192, 192, 0.6)',   // Teal
        'rgba(153, 102, 255, 0.6)',  // Purple
        'rgba(255, 159, 64, 0.6)'    // Orange
      ];

      // Destroy existing chart if it exists
      if (this.chart) {
        this.chart.destroy();
      }

      this.chart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [{
            label: 'Number of Votes',
            data: data,
            backgroundColor: backgroundColors,
            borderColor: backgroundColors.map(color => color.replace('0.6', '1')),
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                precision: 0
              }
            }
          },
          plugins: {
            legend: {
              display: false
            }
          }
        }
      });
    },

    updateChart() {
      if (this.chart) {
        // Update chart data
        const labels = this.results.candidates.map(candidate =>
          `${candidate.name} & ${candidate.vice_name}`
        );
        const data = this.results.candidates.map(candidate => candidate.vote_count || 0);

        this.chart.data.labels = labels;
        this.chart.data.datasets[0].data = data;
        this.chart.update();
      }
    }
  }
}
</script>