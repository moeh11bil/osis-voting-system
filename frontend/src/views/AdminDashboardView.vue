<template>
  <div class="max-w-7xl mx-auto px-4 py-8">
    <div class="flex justify-between items-center mb-8">
      <h1 class="text-2xl sm:text-4xl font-bold text-gray-900">Dasbor Admin</h1>
    </div>

    <!-- Stats Overview -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
      <div class="bg-white p-6 rounded-xl shadow-lg">
        <h3 class="text-lg font-medium text-gray-700 mb-2">Total Siswa</h3>
        <p class="text-4xl font-bold text-blue-600">{{ stats.total_students || 0 }}</p>
      </div>
      <div class="bg-white p-6 rounded-xl shadow-lg">
        <h3 class="text-lg font-medium text-gray-700 mb-2">Siswa Telah Memilih</h3>
        <p class="text-4xl font-bold text-green-600">{{ stats.voted_students || 0 }}</p>
      </div>
      <div class="bg-white p-6 rounded-xl shadow-lg">
        <h3 class="text-lg font-medium text-gray-700 mb-2">Tingkat Partisipasi</h3>
        <p class="text-4xl font-bold text-purple-600">{{ stats.participation_rate || 0 }}%</p>
      </div>
    </div>

    <!-- Tabs -->
    <div class="border-b border-gray-200 mb-8">
      <nav class="-mb-px flex flex-wrap space-x-8">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          @click="activeTab = tab.id"
          :class="[
            'py-4 px-2 border-b-2 font-semibold text-base',
            activeTab === tab.id
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          ]"
        >
          {{ tab.name }}
        </button>
      </nav>
    </div>

    <!-- Candidates Management -->
    <div v-if="activeTab === 'candidates'" class="bg-white rounded-xl shadow-lg p-6">
      <div class="flex justify-between items-center mb-6">
        <h3 class="text-2xl font-semibold">Kelola Kandidat</h3>
        <button
          @click="showAddCandidateForm = true; resetCandidateForm()"
          class="bg-blue-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center"
        >
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
          </svg>
          Tambah Kandidat
        </button>
      </div>

      <!-- Candidates List -->
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Foto</th>
              <th class="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nama</th>
              <th class="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="candidate in paginatedCandidates" :key="candidate.id">
              <td class="px-6 py-4 whitespace-nowrap">
                <div v-if="candidate.photo_url" class="w-12 h-12 bg-gray-200 rounded-lg overflow-hidden">
                  <img :src="candidate.photo_url" :alt="candidate.name" class="w-full h-full object-cover" />
                </div>
                <div v-else class="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                  <span>👤</span>
                </div>
              </td>
              <td class="px-6 py-4">
                <div class="font-semibold text-lg">{{ candidate.name }}</div>
                <div class="text-gray-500">{{ candidate.vice_name }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button
                  @click="editCandidate(candidate)"
                  class="text-blue-600 hover:text-blue-900 mr-4"
                  title="Edit"
                >
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
                </button>
                <button
                  @click="deleteCandidate(candidate.id)"
                  class="text-red-600 hover:text-red-900"
                  title="Hapus"
                >
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Candidates Pagination -->
      <div v-if="candidates.length > candidatesPerPage" class="flex flex-col items-center mt-6 gap-4">
        <div class="text-sm text-gray-700 text-center w-full">
          Menampilkan {{ Math.min((candidatesCurrentPage - 1) * candidatesPerPage + 1, candidates.length) }} sampai {{ Math.min(candidatesCurrentPage * candidatesPerPage, candidates.length) }} dari {{ candidates.length }} kandidat
        </div>
        <div class="flex flex-wrap justify-center gap-2 w-full">
          <button @click="candidatesCurrentPage = 1" :disabled="candidatesCurrentPage === 1" class="px-3 py-1 rounded-md border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Awal</button>
          <button @click="candidatesCurrentPage = candidatesCurrentPage - 1" :disabled="candidatesCurrentPage === 1" class="px-3 py-1 rounded-md border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Sebelumnya</button>
          <span class="px-3 py-1 text-sm text-gray-700 bg-gray-100 rounded">{{ candidatesCurrentPage }} dari {{ candidatesTotalPages }}</span>
          <button @click="candidatesCurrentPage = candidatesCurrentPage + 1" :disabled="candidatesCurrentPage === candidatesTotalPages" class="px-3 py-1 rounded-md border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Berikutnya</button>
          <button @click="candidatesCurrentPage = candidatesTotalPages" :disabled="candidatesCurrentPage === candidatesTotalPages" class="px-3 py-1 rounded-md border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Akhir</button>
        </div>
      </div>
    </div>

    <!-- Students Management -->
    <div v-if="activeTab === 'students'" class="bg-white rounded-xl shadow-lg p-6">
      <div class="flex justify-between items-center mb-6">
        <h3 class="text-2xl font-semibold">Kelola Siswa</h3>
      </div>

      <div class="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div class="relative rounded-md shadow-sm flex-grow max-w-md">
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><svg class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg></div>
          <input v-model="studentSearch" type="text" class="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 py-2 sm:text-sm border-gray-300 rounded-md" placeholder="Cari siswa..." />
          <div v-if="studentSearch" class="absolute inset-y-0 right-0 pr-3 flex items-center"><button @click="clearStudentSearch" class="text-gray-400 hover:text-gray-500 focus:outline-none"><svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg></button></div>
        </div>

        <div class="flex flex-wrap gap-2 justify-end">
          <div class="flex items-center space-x-2">
            <label for="studentsPerPage" class="text-sm text-gray-700">Tampilkan:</label>
            <select v-model="studentsPerPage" id="studentsPerPage" class="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md">
              <option v-for="option in studentsPerPageOptions" :key="option" :value="option">{{ option }}</option>
            </select>
          </div>
          <button v-if="selectedStudents.length > 0 || selectAllMode" @click="showBulkDeleteConfirm" class="bg-red-600 text-white px-3 py-2 rounded-md hover:bg-red-700 transition-colors flex items-center"><svg class="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg><span>Hapus ({{ selectedStudents.length }})</span></button>
          <button @click="printLoginCards" class="bg-gray-600 text-white px-3 py-2 rounded-md hover:bg-gray-700 transition-colors flex items-center">
            <svg class="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm7-14a2 2 0 100-4 2 2 0 000 4z"></path>
            </svg>
            Cetak Kartu
          </button>
          <button @click="showImportModal = true" class="bg-green-600 text-white px-3 py-2 rounded-md hover:bg-green-700 transition-colors flex items-center"><svg class="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>Impor</button>
          <button @click="showAddStudentForm = true; resetStudentForm()" class="bg-blue-600 text-white px-3 py-2 rounded-md hover:bg-blue-700 transition-colors flex items-center"><svg class="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>Tambah Siswa</button>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12"><input type="checkbox" @change="handleSelectAllOnPage" :checked="isPageFullySelected" :indeterminate.prop="isPagePartiallySelected" class="rounded border-gray-300 text-blue-600 focus:ring-blue-500" /></th>
              <th class="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" @click="sortStudents('nisn')"><div class="flex items-center">NISN<span v-if="studentSort.field === 'nisn'" class="ml-1">{{ studentSort.direction === 'asc' ? '↑' : '↓' }}</span></div></th>
              <th class="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" @click="sortStudents('name')"><div class="flex items-center">Nama<span v-if="studentSort.field === 'name'" class="ml-1">{{ studentSort.direction === 'asc' ? '↑' : '↓' }}</span></div></th>
              <th class="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" @click="sortStudents('class')"><div class="flex items-center">Kelas<span v-if="studentSort.field === 'class'" class="ml-1">{{ studentSort.direction === 'asc' ? '↑' : '↓' }}</span></div></th>
              <th class="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" @click="sortStudents('has_voted')"><div class="flex items-center">Telah Memilih<span v-if="studentSort.field === 'has_voted'" class="ml-1">{{ studentSort.direction === 'asc' ? '↑' : '↓' }}</span></div></th>
              <th class="px-3 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Aksi</th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-if="paginatedStudents.length === 0">
              <td :colspan="6" class="px-6 py-12 text-center">
                <div class="flex flex-col items-center"><svg class="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg><h3 class="mt-4 text-lg font-medium text-gray-900">Siswa tidak ditemukan</h3><p class="mt-2 text-sm text-gray-500">{{ studentSearch ? 'Tidak ada siswa yang cocok dengan pencarian Anda.' : 'Mulai dengan menambahkan siswa baru.' }}</p><div class="mt-4"><button @click="showAddStudentForm = true; resetStudentForm()" class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors">Tambah Siswa</button></div></div>
              </td>
            </tr>
            <tr v-else v-for="student in paginatedStudents" :key="student.id">
              <td class="px-6 py-4 whitespace-nowrap"><input type="checkbox" v-model="selectedStudents" :value="student.id" :disabled="selectAllMode" class="rounded border-gray-300 text-blue-600 focus:ring-blue-500" /></td>
              <td class="px-6 py-4 whitespace-nowrap">{{ student.nisn }}</td>
              <td class="px-6 py-4 whitespace-nowrap font-medium">{{ student.name }}</td>
              <td class="px-6 py-4 whitespace-nowrap">{{ student.class }}</td>
              <td class="px-6 py-4 whitespace-nowrap"><span :class="['px-2 inline-flex text-xs leading-5 font-semibold rounded-full', student.has_voted ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800']">{{ student.has_voted ? 'Ya' : 'Tidak' }}</span></td>
              <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                <button @click="editStudent(student)" class="text-blue-600 hover:text-blue-900 mr-3" title="Edit"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg></button>
                <button @click="deleteStudent(student.id)" class="text-red-600 hover:text-red-900" title="Hapus"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg></button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="students.length > studentsPerPage" class="flex flex-col items-center mt-6 gap-4">
        <div class="text-sm text-gray-700 text-center w-full">Menampilkan {{ Math.min((studentsCurrentPage - 1) * studentsPerPage + 1, students.length) }} sampai {{ Math.min(studentsCurrentPage * studentsPerPage, students.length) }} dari {{ students.length }} siswa</div>
        <div class="flex flex-wrap justify-center gap-2 w-full">
          <button @click="studentsCurrentPage = 1" :disabled="studentsCurrentPage === 1" class="px-3 py-1 rounded-md border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Awal</button>
          <button @click="studentsCurrentPage = studentsCurrentPage - 1" :disabled="studentsCurrentPage === 1" class="px-3 py-1 rounded-md border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Sebelumnya</button>
          <span class="px-3 py-1 text-sm text-gray-700 bg-gray-100 rounded">{{ studentsCurrentPage }} dari {{ studentsTotalPages }}</span>
          <button @click="studentsCurrentPage = studentsCurrentPage + 1" :disabled="studentsCurrentPage === studentsTotalPages" class="px-3 py-1 rounded-md border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Berikutnya</button>
          <button @click="studentsCurrentPage = studentsTotalPages" :disabled="studentsCurrentPage === studentsTotalPages" class="px-3 py-1 rounded-md border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Akhir</button>
        </div>
      </div>

      <div class="mt-6">
        <button @click="resetAllVotes" class="bg-yellow-600 text-white px-4 py-2 rounded-md hover:bg-yellow-700 transition-colors">Reset Semua Status Voting</button>
      </div>
    </div>

    <!-- Results Management -->
    <div v-if="activeTab === 'results'" class="bg-white rounded-xl shadow-lg p-6">
      <div class="flex justify-between items-center mb-6">
        <h3 class="text-2xl font-semibold">Hasil Voting</h3>
        <button @click="downloadResultsPDF" class="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"><svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" /></svg>Unduh PDF</button>
      </div>

      <div class="space-y-6">
        <div class="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-1 shadow-md">
          <div class="bg-white rounded-xl p-6">
            <h4 class="font-semibold text-lg text-gray-800 mb-4">Hasil Voting per Kandidat</h4>
            <div class="space-y-5">
              <div v-for="(candidate, index) in rankedCandidates" :key="candidate.id" class="pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                <div class="flex flex-col items-center text-center mb-1 lg:flex-row lg:justify-between lg:items-center lg:text-left">
                  <!-- Rank -->
                  <div class="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center mb-2 lg:mr-3 lg:mb-0"><span class="text-sm font-bold text-gray-700">#{{ index + 1 }}</span></div>
                  <!-- Name and Vice Name -->
                  <div class="mb-2 lg:mb-0 lg:flex-grow">
                    <h5 class="font-medium text-gray-800">{{ candidate.name }}</h5>
                    <p class="text-sm text-gray-600">{{ candidate.vice_name }}</p>
                  </div>
                  <!-- Vote Count and Percentage -->
                  <div>
                    <span class="text-lg font-bold text-indigo-600">{{ candidate.vote_count || 0 }} suara</span>
                    <p class="text-xs text-gray-500">{{ calculatePercentage(candidate.vote_count) }}%</p>
                  </div>
                </div>
                <!-- Progress Bar -->
                <div class="w-full bg-gray-200 rounded-full h-3 mt-2"><div class="bg-gradient-to-r from-blue-500 to-indigo-600 h-3 rounded-full" :style="{ width: calculatePercentage(candidate.vote_count) + '%' }"></div></div>
              </div>
            </div>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">No</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kandidat</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Suara</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="(candidate, index) in paginatedResults" :key="candidate.id">
                <td class="px-6 py-4 whitespace-nowrap">{{ (resultsCurrentPage - 1) * resultsPerPage + index + 1 }}</td>
                <td class="px-6 py-4 whitespace-nowrap"><div class="font-medium">{{ candidate.name }}</div><div class="text-gray-500">{{ candidate.vice_name }}</div></td>
                <td class="px-6 py-4 whitespace-nowrap font-bold text-lg">{{ candidate.vote_count }} suara</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="stats.candidate_votes && stats.candidate_votes.length > resultsPerPage" class="flex flex-col items-center mt-6 gap-4">
          <div class="text-sm text-gray-700 text-center w-full">Menampilkan {{ Math.min((resultsCurrentPage - 1) * resultsPerPage + 1, stats.candidate_votes.length) }} sampai {{ Math.min(resultsCurrentPage * resultsPerPage, stats.candidate_votes.length) }} dari {{ stats.candidate_votes.length }} hasil</div>
          <div class="flex flex-wrap justify-center gap-2 w-full">
            <button @click="resultsCurrentPage = 1" :disabled="resultsCurrentPage === 1" class="px-3 py-1 rounded-md border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Awal</button>
            <button @click="resultsCurrentPage = resultsCurrentPage - 1" :disabled="resultsCurrentPage === 1" class="px-3 py-1 rounded-md border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Sebelumnya</button>
            <span class="px-3 py-1 text-sm text-gray-700 bg-gray-100 rounded">{{ resultsCurrentPage }} dari {{ resultsTotalPages }}</span>
            <button @click="resultsCurrentPage = resultsCurrentPage + 1" :disabled="resultsCurrentPage === resultsTotalPages" class="px-3 py-1 rounded-md border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Berikutnya</button>
            <button @click="resultsCurrentPage = resultsTotalPages" :disabled="resultsCurrentPage === resultsTotalPages" class="px-3 py-1 rounded-md border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50">Akhir</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Change Password -->
    <div v-if="activeTab === 'password'" class="bg-white rounded-xl shadow-lg p-6">
      <div class="max-w-md mx-auto">
        <h3 class="text-xl font-semibold mb-6">Ubah Password</h3>
        
        <form @submit.prevent="changePassword" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Password Lama</label>
            <input 
              v-model="passwordForm.currentPassword" 
              type="password" 
              class="w-full px-3 py-2 border border-gray-300 rounded-md" 
              required 
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Password Baru</label>
            <input 
              v-model="passwordForm.newPassword" 
              type="password" 
              class="w-full px-3 py-2 border border-gray-300 rounded-md" 
              required 
              minlength="6"
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Konfirmasi Password Baru</label>
            <input 
              v-model="passwordForm.confirmNewPassword" 
              type="password" 
              class="w-full px-3 py-2 border border-gray-300 rounded-md" 
              required 
              minlength="6"
            />
          </div>
          
          <div class="pt-4">
            <button 
              type="submit" 
              :disabled="changingPassword" 
              class="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <span v-if="changingPassword">Memproses...</span>
              <span v-else>Ubah Password</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Candidate Modal -->
    <div v-if="showAddCandidateForm" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div class="flex justify-between items-center border-b px-6 py-4">
          <h3 class="text-lg font-semibold">{{ editingCandidate ? 'Edit' : 'Tambah' }} Kandidat</h3>
          <button @click="showAddCandidateForm = false" class="text-gray-500 hover:text-gray-700"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
        </div>
        <form @submit.prevent="saveCandidate" class="p-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label class="block text-sm font-medium text-gray-700 mb-1">Nama (Ketua)</label><input v-model="candidateForm.name" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md" required /></div>
            <div><label class="block text-sm font-medium text-gray-700 mb-1">Nama (Wakil)</label><input v-model="candidateForm.vice_name" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md" required /></div>
          </div>
          <div class="mt-4"><label class="block text-sm font-medium text-gray-700 mb-1">Visi</label><textarea v-model="candidateForm.vision" rows="3" class="w-full px-3 py-2 border border-gray-300 rounded-md" required></textarea></div>
          <div class="mt-4"><label class="block text-sm font-medium text-gray-700 mb-1">Misi</label><textarea v-model="candidateForm.mission" rows="3" class="w-full px-3 py-2 border border-gray-300 rounded-md" required></textarea></div>
          <div class="mt-4"><label class="block text-sm font-medium text-gray-700 mb-1">Foto (opsional)</label><input ref="photoInput" type="file" accept="image/*" class="w-full px-3 py-2 border border-gray-300 rounded-md" @change="onFileChange" /><div v-if="candidateForm.photoPreview" class="mt-2"><img :src="candidateForm.photoPreview" alt="Preview" class="w-24 h-24 object-cover rounded-md" /></div></div>
          <div class="mt-6 flex justify-end space-x-3">
            <button type="button" @click="showAddCandidateForm = false" class="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">Batal</button>
            <button type="submit" :disabled="savingCandidate" class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50">{{ savingCandidate ? 'Menyimpan...' : (editingCandidate ? 'Perbarui' : 'Simpan') }}</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Student Modal -->
    <div v-if="showAddStudentForm" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div class="flex justify-between items-center border-b px-6 py-4">
          <h3 class="text-lg font-semibold">Tambah Siswa</h3>
          <button @click="showAddStudentForm = false" class="text-gray-500 hover:text-gray-700"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
        </div>
        <form @submit.prevent="saveStudent" class="p-6">
          <div class="grid grid-cols-1 gap-4">
            <div><label class="block text-sm font-medium text-gray-700 mb-1">NISN</label><input v-model="studentForm.nisn" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md" required :disabled="!!editingStudent" /></div>
            <div><label class="block text-sm font-medium text-gray-700 mb-1">Nama</label><input v-model="studentForm.name" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md" required /></div>
            <div><label class="block text-sm font-medium text-gray-700 mb-1">Kelas</label><input v-model="studentForm.class" type="text" class="w-full px-3 py-2 border border-gray-300 rounded-md" required /></div>
          </div>
          <div class="mt-6 flex justify-end space-x-3">
            <button type="button" @click="showAddStudentForm = false" class="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">Batal</button>
            <button type="submit" :disabled="savingStudent" class="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50">{{ savingStudent ? 'Menyimpan...' : (editingStudent ? 'Perbarui Siswa' : 'Tambah Siswa') }}</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Confirmation Modal -->
    <div v-if="showConfirmModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div class="flex justify-between items-center border-b px-6 py-4">
          <h3 class="text-lg font-semibold">{{ confirmTitle }}</h3>
          <button @click="closeConfirmModal" class="text-gray-500 hover:text-gray-700"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
        </div>
        <div class="p-6">
          <p class="text-gray-700">{{ confirmMessage }}</p>
          <div class="mt-6 flex justify-end space-x-3">
            <button @click="closeConfirmModal" class="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">Batal</button>
            <button @click="executeConfirmCallback" class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">Konfirmasi</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Toast Container -->
    <div class="fixed top-4 right-4 z-50 space-y-2 w-full sm:w-80">
      <div v-for="toast in toasts" :key="toast.id" :class="['relative rounded-md shadow-lg text-white p-4 transition-all duration-300', { 'bg-green-500': toast.type === 'success', 'bg-red-500': toast.type === 'error', 'bg-yellow-500': toast.type === 'warning', 'bg-blue-500': toast.type === 'info' }]">
        <div class="flex items-start">
          <div class="mr-3 mt-0.5">
            <svg v-if="toast.type === 'success'" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
            <svg v-if="toast.type === 'error'" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            <svg v-if="toast.type === 'warning'" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            <svg v-if="toast.type === 'info'" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <div class="flex-1"><div class="font-medium">{{ toast.title }}</div><div class="text-sm opacity-90 mt-1">{{ toast.message }}</div></div>
          <button @click="removeToast(toast.id)" class="ml-2 text-white opacity-70 hover:opacity-100"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
        </div>
        <div class="mt-2 h-1 bg-white bg-opacity-30 rounded-full overflow-hidden"><div :class="['h-full', { 'bg-green-200': toast.type === 'success', 'bg-red-200': toast.type === 'error', 'bg-yellow-200': toast.type === 'warning', 'bg-blue-200': toast.type === 'info' }]" :style="{ width: toast.progress + '%' }"></div></div>
      </div>
    </div>

    <!-- Print Preview Modal -->
    <div v-if="showPrintPreview" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-4xl h-full max-h-[90vh] flex flex-col">
        <div class="flex justify-between items-center border-b px-6 py-4">
          <h3 class="text-lg font-semibold">Pratinjau Cetak Kartu Login</h3>
          <div>
            <button @click="handlePrint" class="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 mr-2">Cetak</button>
            <button @click="closePrintPreview" class="text-gray-500 hover:text-gray-700">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
        </div>
<div id="print-area" class="p-6 overflow-y-auto print:p-0 print:m-0 print:w-full print:h-full">
          <div v-if="!isPrinting" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <template v-for="(student, index) in studentsToPrint" :key="student.id">
              <StudentLoginCard :student="student" />
            </template>
          </div>

          <!-- For printing: use printReadyStudents which is already grouped -->
          <div v-else class="print-container">
            <div v-for="(set, setIndex) in printReadyStudents" :key="'print-set-' + setIndex" class="print-set">
              <div class="flex flex-wrap">
                <template v-for="student in set" :key="'print-student-' + student.id">
                  <StudentLoginCard :student="student" class="w-1/2 p-2" />
                </template>
              </div>
              <div v-if="setIndex < printReadyStudents.length - 1" class="page-break"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Import Excel Modal -->
    <div v-if="showImportModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div class="bg-white rounded-lg shadow-xl w-full max-w-md">
        <div class="flex justify-between items-center border-b px-6 py-4">
          <h3 class="text-lg font-semibold">Impor Siswa dari Excel</h3>
          <button @click="closeImportModal" class="text-gray-500 hover:text-gray-700"><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
        </div>
        <div class="p-6">
          <div class="mb-6">
            <h4 class="font-medium text-gray-700 mb-2">Unduh Template</h4>
            <p class="text-sm text-gray-600 mb-3">Unduh file template Excel untuk memformat data Anda dengan benar.</p>
            <button @click="downloadTemplate" class="inline-flex items-center text-blue-600 hover:text-blue-800"><svg class="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>Unduh Template Excel</button>
          </div>
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">Pilih File Excel</label>
            <div class="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
              <div class="space-y-1 text-center">
                <svg class="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" /></svg>
                <div class="flex text-sm text-gray-600"><label for="import-file" class="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500"><span>Unggah file</span><input id="import-file" name="import-file" type="file" accept=".xlsx, .xls" class="sr-only" @change="onImportFileChange" /></label><p class="pl-1">atau seret dan lepas</p></div>
                <p class="text-xs text-gray-500">Hanya file Excel (.xlsx, .xls)</p>
                <p v-if="selectedImportFile" class="text-sm text-green-600 mt-2">{{ selectedImportFile.name }} ({{ formatFileSize(selectedImportFile.size) }})</p>
              </div>
            </div>
          </div>
          <div class="text-sm text-gray-600 mb-4"><p class="mb-1"><strong>Format Template:</strong></p><p>Kolom A: NISN</p><p>Kolom B: Nama</p><p>Kolom C: Kelas</p></div>
          <div class="mt-6 flex justify-end space-x-3">
            <button type="button" @click="closeImportModal" class="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">Batal</button>
            <button type="button" @click="importStudents" :disabled="!selectedImportFile || importingStudents" :class="['px-4 py-2 rounded-md text-white', selectedImportFile && !importingStudents ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-400 cursor-not-allowed']"><span v-if="!importingStudents">Impor Siswa</span><span v-else class="flex items-center"><svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>Mengimpor...</span></button>
          </div>
        </div>
      </div>
    </div>
    <!-- Hidden Print Area for PDF Generation -->
    <div id="hidden-print-area" style="position: absolute; left: -9999px; top: -9999px; width: 210mm; height: 297mm; overflow: hidden;">
      <div class="flex flex-wrap" style="width: 100%;">
        <template v-for="student in currentPrintSet" :key="'hidden-print-' + student.id">
          <StudentLoginCard :student="student" class="w-1/2 p-2 fixed-print-card flex-grow-0 flex-shrink-0" />
        </template>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
import StudentLoginCard from '../components/StudentLoginCard.vue'

export default {
  name: 'AdminDashboardView',
  components: {
    StudentLoginCard
  },
  data() {
    return {
      activeTab: 'candidates',
      tabs: [
        { id: 'candidates', name: 'Kandidat' },
        { id: 'students', name: 'Siswa' },
        { id: 'results', name: 'Hasil' },
        { id: 'password', name: 'Ubah Password' }
      ],
      stats: {},
      candidates: [],
      candidatesPerPage: 5,
      candidatesCurrentPage: 1,
      students: [],
      selectedStudents: [],
      selectAllMode: false,
      studentSort: { field: '', direction: '' },
      studentSearch: '',
      showImportModal: false,
      selectedImportFile: null,
      importingStudents: false,
      studentsPerPage: 20, // Changed default to 20
      studentsPerPageOptions: [20, 50, 100], // New options for students per page
      studentsCurrentPage: 1,
      resultsPerPage: 5,
      resultsCurrentPage: 1,
      showAddCandidateForm: false,
      editingCandidate: null,
      candidateForm: { name: '', vice_name: '', vision: '', mission: '', photo: null, photoPreview: '' },
      savingCandidate: false,
      showAddStudentForm: false,
      editingStudent: null,
      studentForm: { nisn: '', name: '', class: '' },
      savingStudent: false,
      toasts: [],
      showConfirmModal: false,
      confirmCallback: null,
      confirmTitle: '',
      confirmMessage: '',
      isPrinting: false,
      printReadyStudents: [],
      showPrintPreview: false,
      studentsToPrint: [],
      currentPrintSet: [], // New data property for rendering one print set at a time
      refreshInterval: null, // Add interval for auto-refresh
      passwordForm: {
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: ''
      },
      changingPassword: false
    }
  },
  computed: {
    paginatedCandidates() {
      const start = (this.candidatesCurrentPage - 1) * this.candidatesPerPage;
      return this.candidates.slice(start, start + this.candidatesPerPage);
    },
    candidatesTotalPages() {
      return Math.ceil(this.candidates.length / this.candidatesPerPage);
    },
    paginatedStudents() {
      const start = (this.studentsCurrentPage - 1) * this.studentsPerPage;
      return this.searchedSortedStudents.slice(start, start + this.studentsPerPage);
    },
    studentsTotalPages() {
      return Math.ceil(this.searchedSortedStudents.length / this.studentsPerPage);
    },
    isPageFullySelected() {
      if (this.selectAllMode) return true;
      return this.paginatedStudents.length > 0 && this.paginatedStudents.every(student => this.selectedStudents.includes(student.id));
    },
    isPagePartiallySelected() {
      if (this.selectAllMode) return false;
      return !this.isPageFullySelected && this.paginatedStudents.some(student => this.selectedStudents.includes(student.id));
    },
    searchedSortedStudents() {
      let result = [...this.students];
      if (this.studentSearch) {
        const searchTerm = this.studentSearch.toLowerCase();
        result = result.filter(student =>
          student.nisn.toLowerCase().includes(searchTerm) ||
          student.name.toLowerCase().includes(searchTerm) ||
          student.class.toLowerCase().includes(searchTerm)
        );
      }
      if (this.studentSort.field && this.studentSort.direction) {
        result.sort((a, b) => {
          let valueA, valueB;
          switch (this.studentSort.field) {
            case 'nisn': valueA = a.nisn.toLowerCase(); valueB = b.nisn.toLowerCase(); break;
            case 'name': valueA = a.name.toLowerCase(); valueB = b.name.toLowerCase(); break;
            case 'class': valueA = a.class.toLowerCase(); valueB = b.class.toLowerCase(); break;
            case 'has_voted': valueA = a.has_voted; valueB = b.has_voted; break;
            default: return 0;
          }
          if (this.studentSort.direction === 'asc') return valueA < valueB ? -1 : valueA > valueB ? 1 : 0;
          else return valueA > valueB ? -1 : valueA < valueB ? 1 : 0;
        });
      }
      return result;
    },
    paginatedResults() {
      if (!this.stats.candidate_votes) return [];
      const start = (this.resultsCurrentPage - 1) * this.resultsPerPage;
      return this.stats.candidate_votes.slice(start, start + this.resultsPerPage);
    },
    resultsTotalPages() {
      if (!this.stats.candidate_votes) return 0;
      return Math.ceil(this.stats.candidate_votes.length / this.resultsPerPage);
    },
    rankedCandidates() {
      if (!this.stats.candidate_votes) return [];
      return [...this.stats.candidate_votes].sort((a, b) => (b.vote_count || 0) - (a.vote_count || 0));
    }
  },
  watch: {
    studentsPerPage() {
      this.studentsCurrentPage = 1;
    }
  },
  async mounted() {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      this.$router.push('/admin/login');
      return;
    }
    await this.loadDashboardData();
    
    // Set up auto-refresh every 30 seconds for real-time results
    this.refreshInterval = setInterval(async () => {
      await this.loadDashboardData();
    }, 30000);
    
    // Listen for vote submission events to update results immediately
    window.addEventListener('voteSubmitted', this.handleVoteSubmitted);
  },
  beforeUnmount() {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
    // Remove event listener when component is destroyed
    window.removeEventListener('voteSubmitted', this.handleVoteSubmitted);
  },
  methods: {
    handleVoteSubmitted() {
      // Update dashboard data immediately after a vote is cast
      this.loadDashboardData();
    },
    
    printLoginCards() {
      if (this.selectedStudents.length > 0) {
        this.studentsToPrint = JSON.parse(JSON.stringify(this.students.filter(s => this.selectedStudents.includes(s.id))));
      } else {
        this.studentsToPrint = JSON.parse(JSON.stringify(this.students));
      }
      this.showPrintPreview = true;
    },
    async handlePrint() {
      console.log('handlePrint entered');
      const setSize = 10; // 2 columns x 5 rows per page
      const groupedStudents = [];

      console.log('studentsToPrint before grouping:', this.studentsToPrint);

      for (let i = 0; i < this.studentsToPrint.length; i += setSize) {
        groupedStudents.push(this.studentsToPrint.slice(i, i + setSize));
      }

      this.printReadyStudents = groupedStudents;
      console.log('printReadyStudents before PDF generation:', this.printReadyStudents);

      try {
        const jsPDF = (await import('jspdf')).default;
        const html2canvas = (await import('html2canvas')).default;
        const doc = new jsPDF({
          orientation: 'portrait', // A4 portrait
          unit: 'mm',
          format: 'a4'
        });

        const hiddenPrintArea = document.getElementById('hidden-print-area');
        if (!hiddenPrintArea) {
          throw new Error('Hidden print area not found.');
        }

        for (let i = 0; i < this.printReadyStudents.length; i++) {
          this.currentPrintSet = this.printReadyStudents[i];
          await this.$nextTick(); // Wait for Vue to render the currentPrintSet into the hidden area

          const canvas = await html2canvas(hiddenPrintArea, { scale: 2 }); // Higher scale for better quality
          const imgData = canvas.toDataURL('image/jpeg', 1.0); // Full quality JPEG

          const imgWidth = doc.internal.pageSize.getWidth();
          const imgHeight = canvas.height * imgWidth / canvas.width;

          if (i > 0) {
            doc.addPage();
          }
          doc.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight);
        }

        doc.save('kartu-login-siswa.pdf');
        this.showToast('Sukses', 'PDF kartu login berhasil dibuat', 'success');
      } catch (error) {
        console.error('Error generating PDF:', error);
        this.showToast('Error', 'Terjadi kesalahan saat membuat PDF kartu login', 'error');
      } finally {
        this.currentPrintSet = []; // Clear the current print set
        this.printReadyStudents = []; // Clear grouped data
      }
    },
    closePrintPreview() {
      this.showPrintPreview = false;
      this.studentsToPrint = [];
    },
    calculatePercentage(voteCount) {
      if (!this.stats || !this.stats.total_students || this.stats.total_students === 0) return 0;
      return ((voteCount || 0) / this.stats.total_students * 100).toFixed(1);
    },
    async loadDashboardData() {
      try {
        const headers = { Authorization: `Bearer ${localStorage.getItem('adminToken')}` };
        const [statsRes, candidatesRes, studentsRes] = await Promise.all([
          axios.get('/api/admin/stats', { headers }),
          axios.get('/api/admin/candidates', { headers }),
          axios.get('/api/admin/students', { headers })
        ]);
        this.stats = statsRes.data;
        this.candidates = candidatesRes.data;
        this.students = studentsRes.data;
        this.candidatesCurrentPage = 1;
        this.studentsCurrentPage = 1;
      } catch (error) {
        console.error('Error loading dashboard data:', error);
        if (error.response?.status === 401) this.$router.push('/admin/login');
      }
    },
    resetCandidateForm() {
      this.candidateForm = { name: '', vice_name: '', vision: '', mission: '', photo: null, photoPreview: '' };
      this.editingCandidate = null;
    },
    resetStudentForm() {
      this.studentForm = { nisn: '', name: '', class: '' };
      this.editingStudent = null;
    },
    editStudent(student) {
      this.editingStudent = student;
      this.studentForm = { nisn: student.nisn, name: student.name, class: student.class };
      this.showAddStudentForm = true;
    },
    deleteStudent(id) {
      this.showConfirmModalFn('Hapus Siswa', 'Apakah Anda yakin ingin menghapus siswa ini? Tindakan ini tidak dapat dibatalkan.', async () => {
        try {
          await axios.delete(`/api/admin/students/${id}`, { headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` } });
          await this.loadDashboardData();
          const studentIndex = this.selectedStudents.indexOf(id);
          if (studentIndex > -1) this.selectedStudents.splice(studentIndex, 1);
          this.showToast('Sukses', 'Siswa berhasil dihapus', 'success');
        } catch (error) {
          console.error('Error deleting student:', error);
          this.showToast('Error', 'Terjadi kesalahan saat menghapus siswa', 'error');
        }
      });
    },
    handleSelectAllOnPage(event) {
      if (this.selectAllMode) return;
      if (event.target.checked) {
        this.paginatedStudents.forEach(student => { if (!this.selectedStudents.includes(student.id)) this.selectedStudents.push(student.id); });
      } else {
        this.paginatedStudents.forEach(student => {
          const index = this.selectedStudents.indexOf(student.id);
          if (index > -1) this.selectedStudents.splice(index, 1);
        });
      }
    },
    async bulkDeleteStudents() {
      if ((this.selectedStudents.length === 0 && !this.selectAllMode) || this.students.length === 0) return;
      try {
        const headers = { Authorization: `Bearer ${localStorage.getItem('adminToken')}` };
        const studentsToDelete = this.selectAllMode ? this.students.map(s => s.id) : [...this.selectedStudents];
        await Promise.all(studentsToDelete.map(id => axios.delete(`/api/admin/students/${id}`, { headers })));
        this.selectedStudents = [];
        this.selectAllMode = false;
        await this.loadDashboardData();
        this.showToast('Sukses', `${studentsToDelete.length} siswa berhasil dihapus`, 'success');
      } catch (error) {
        console.error('Error bulk deleting students:', error);
        this.showToast('Error', 'Terjadi kesalahan saat menghapus siswa', 'error');
      }
    },
    showBulkDeleteConfirm() {
      if (this.selectedStudents.length === 0) return;
      this.showConfirmModalFn('Hapus Siswa Massal', `Apakah Anda yakin ingin menghapus ${this.selectedStudents.length} siswa? Tindakan ini tidak dapat dibatalkan.`, this.bulkDeleteStudents);
    },
    sortStudents(field) {
      if (this.studentSort.field === field) {
        if (this.studentSort.direction === 'asc') this.studentSort.direction = 'desc';
        else { this.studentSort.direction = ''; this.studentSort.field = ''; }
      } else {
        this.studentSort.field = field;
        this.studentSort.direction = 'asc';
      }
      this.studentsCurrentPage = 1;
    },
    clearStudentSearch() {
      this.studentSearch = '';
      this.studentsCurrentPage = 1;
    },
    onImportFileChange(event) {
      const file = event.target.files[0];
      if (file) {
        const validTypes = ['application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
        if (!validTypes.includes(file.type) && !file.name.toLowerCase().endsWith('.xls') && !file.name.toLowerCase().endsWith('.xlsx')) {
          this.showToast('Error', 'Silakan pilih file Excel yang valid (.xlsx, .xls)', 'error');
          return;
        }
        this.selectedImportFile = file;
      }
    },
    closeImportModal() {
      this.showImportModal = false;
      this.selectedImportFile = null;
      this.importingStudents = false;
    },
    async importStudents() {
      if (!this.selectedImportFile) {
        this.showToast('Error', 'Silakan pilih file Excel untuk diimpor', 'error');
        return;
      }
      this.importingStudents = true;
      try {
        const formData = new FormData();
        formData.append('file', this.selectedImportFile);
        const response = await axios.post('/api/admin/import-students', formData, { headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}`, 'Content-Type': 'multipart/form-data' } });
        if (response.status >= 200 && response.status < 300) {
          this.showToast('Sukses', `${response.data.count || 'Siswa'} berhasil diimpor`, 'success');
          this.closeImportModal();
          await this.loadDashboardData();
        } else throw new Error(response.data?.message || 'Status respons tidak terduga');
      } catch (error) {
        console.error('Error importing students:', error);
        this.showToast('Error', error.response?.data?.message || 'Terjadi kesalahan saat mengimpor siswa', 'error');
      } finally {
        this.importingStudents = false;
      }
    },
    formatFileSize(bytes) {
      if (bytes === 0) return '0 Bytes';
      const i = Math.floor(Math.log(bytes) / Math.log(1024));
      return parseFloat((bytes / Math.pow(1024, i)).toFixed(2)) + ' ' + ['Bytes', 'KB', 'MB', 'GB'][i];
    },
    async saveStudent() {
      this.savingStudent = true;
      try {
        const headers = { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}`, 'Content-Type': 'application/json' };
        if (this.editingStudent) {
          const response = await axios.put(`/api/admin/students/${this.editingStudent.id}`, this.studentForm, { headers });
          if (response.status >= 200 && response.status < 300) {
            this.showAddStudentForm = false;
            this.resetStudentForm();
            await this.loadDashboardData();
            this.showToast('Sukses', 'Siswa berhasil diperbarui', 'success');
          } else throw new Error(response.data?.message || 'Status respons tidak terduga saat pembaruan');
        } else {
          const response = await axios.post('/api/admin/students', this.studentForm, { headers });
          if (response.status >= 200 && response.status < 300) {
            this.showAddStudentForm = false;
            this.resetStudentForm();
            await this.loadDashboardData();
            this.showToast('Sukses', 'Siswa berhasil ditambahkan', 'success');
          } else throw new Error(response.data?.message || 'Status respons tidak terduga saat pembuatan');
        }
      } catch (error) {
        console.error('Error saving student:', error);
        if (error.response) this.showToast('Error', error.response.data?.message || 'Terjadi kesalahan server saat menyimpan siswa', 'error');
        else if (error.request) this.showToast('Error', 'Terjadi kesalahan jaringan saat menyimpan siswa', 'error');
        else this.showToast('Error', error.message || 'Terjadi kesalahan saat menyimpan siswa', 'error');
      } finally {
        this.savingStudent = false;
      }
    },
    editCandidate(candidate) {
      this.editingCandidate = candidate;
      this.candidateForm = { name: candidate.name, vice_name: candidate.vice_name, vision: candidate.vision, mission: candidate.mission, photo: null, photoPreview: candidate.photo_url ? candidate.photo_url : '' };
      this.showAddCandidateForm = true;
    },
    onFileChange(event) {
      const file = event.target.files[0];
      if (file) {
        this.candidateForm.photo = file;
        this.candidateForm.photoPreview = URL.createObjectURL(file);
      }
    },
    showToast(title, message, type = 'info') {
      const id = Date.now() + Math.random();
      const toast = { id, title, message, type, progress: 100 };
      this.toasts.push(toast);
      const startTime = Date.now();
      const updateProgress = () => {
        const elapsed = Date.now() - startTime;
        const remaining = Math.max(0, 3000 - elapsed);
        const newProgress = Math.max(0, (remaining / 3000) * 100);
        const toastIndex = this.toasts.findIndex(t => t.id === id);
        if (toastIndex !== -1) this.toasts[toastIndex].progress = newProgress;
        if (remaining > 0) requestAnimationFrame(updateProgress);
        else this.removeToast(id);
      };
      requestAnimationFrame(updateProgress);
    },
    removeToast(id) {
      this.toasts = this.toasts.filter(toast => toast.id !== id);
    },
    showConfirmModalFn(title, message, callback) {
      this.confirmTitle = title;
      this.confirmMessage = message;
      this.confirmCallback = callback;
      this.showConfirmModal = true;
    },
    closeConfirmModal() {
      this.showConfirmModal = false;
      this.confirmCallback = null;
      this.confirmTitle = '';
      this.confirmMessage = '';
    },
    executeConfirmCallback() {
      if (this.confirmCallback) this.confirmCallback();
      this.closeConfirmModal();
    },
    async saveCandidate() {
      this.savingCandidate = true;
      try {
        const formData = new FormData();
        formData.append('name', this.candidateForm.name);
        formData.append('vice_name', this.candidateForm.vice_name);
        formData.append('vision', this.candidateForm.vision);
        formData.append('mission', this.candidateForm.mission);
        if (this.candidateForm.photo) formData.append('photo', this.candidateForm.photo);
        const headers = { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}`, 'Content-Type': 'multipart/form-data' };
        let response;
        if (this.editingCandidate) {
          response = await axios.put(`/api/admin/candidates/${this.editingCandidate.id}`, formData, { headers });
          if (response.status >= 200 && response.status < 300) this.showToast('Sukses', 'Kandidat berhasil diperbarui', 'success');
          else throw new Error(response.data?.message || 'Status respons tidak terduga saat pembaruan');
        } else {
          response = await axios.post('/api/admin/candidates', formData, { headers });
          if (response.status >= 200 && response.status < 300) this.showToast('Sukses', 'Kandidat berhasil ditambahkan', 'success');
          else throw new Error(response.data?.message || 'Status respons tidak terduga saat pembuatan');
        }
        this.showAddCandidateForm = false;
        if (!this.editingCandidate) this.resetCandidateForm();
        await this.loadDashboardData();
      } catch (error) {
        console.error('Error saving candidate:', error);
        this.showToast('Error', error.response?.data?.message || error.message || 'Terjadi kesalahan saat menyimpan kandidat', 'error');
      } finally {
        this.savingCandidate = false;
      }
    },
    deleteCandidate(id) {
      this.showConfirmModalFn('Hapus Kandidat', 'Apakah Anda yakin ingin menghapus kandidat ini? Tindakan ini tidak dapat dibatalkan.', async () => {
        try {
          await axios.delete(`/api/admin/candidates/${id}`, { headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` } });
          await this.loadDashboardData();
          this.showToast('Sukses', 'Kandidat berhasil dihapus', 'success');
        } catch (error) {
          console.error('Error deleting candidate:', error);
          this.showToast('Error', 'Terjadi kesalahan saat menghapus kandidat', 'error');
        }
      });
    },
    async downloadTemplate() {
      try {
        const token = localStorage.getItem('adminToken');
        if (!token) {
          this.showToast('Error', 'Token otentikasi tidak ditemukan', 'error');
          return;
        }
        const response = await fetch('/api/admin/download-students-template', { method: 'GET', headers: { 'Authorization': `Bearer ${token}` } });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'students-template.xlsx';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } catch (error) {
        console.error('Error downloading template:', error);
        this.showToast('Error', 'Terjadi kesalahan saat mengunduh template', 'error');
      }
    },
    resetAllVotes() {
      this.showConfirmModalFn('Reset Semua Status Voting', 'Apakah Anda yakin ingin mereset semua status voting? Tindakan ini tidak dapat dibatalkan.', async () => {
        try {
          await axios.put('/api/admin/reset-votes', {}, { headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` } });
          await this.loadDashboardData();
          this.showToast('Sukses', 'Semua status voting berhasil direset', 'success');
        } catch (error) {
          console.error('Error resetting votes:', error);
          this.showToast('Error', 'Terjadi kesalahan saat mereset status voting', 'error');
        }
      });
    },
    async changePassword() {
      // Validasi input
      if (this.passwordForm.newPassword !== this.passwordForm.confirmNewPassword) {
        this.showToast('Error', 'Password baru dan konfirmasi password tidak cocok', 'error');
        return;
      }

      if (this.passwordForm.newPassword.length < 6) {
        this.showToast('Error', 'Password baru harus memiliki minimal 6 karakter', 'error');
        return;
      }

      this.changingPassword = true;
      try {
        const response = await axios.put('/api/admin/change-password', {
          currentPassword: this.passwordForm.currentPassword,
          newPassword: this.passwordForm.newPassword
        }, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.status >= 200 && response.status < 300) {
          this.showToast('Sukses', 'Password berhasil diubah', 'success');
          // Reset form
          this.passwordForm.currentPassword = '';
          this.passwordForm.newPassword = '';
          this.passwordForm.confirmNewPassword = '';
        } else {
          throw new Error(response.data?.message || 'Status respons tidak terduga');
        }
      } catch (error) {
        console.error('Error changing password:', error);
        if (error.response) {
          this.showToast('Error', error.response.data?.message || 'Terjadi kesalahan server saat mengubah password', 'error');
        } else if (error.request) {
          this.showToast('Error', 'Terjadi kesalahan jaringan saat mengubah password', 'error');
        } else {
          this.showToast('Error', error.message || 'Terjadi kesalahan saat mengubah password', 'error');
        }
      } finally {
        this.changingPassword = false;
      }
    },
    async downloadResultsPDF() {
      try {
        const jsPDF = (await import('jspdf')).default;
        const doc = new jsPDF();
        doc.setFontSize(20);
        doc.text('Laporan Hasil Voting', 105, 20, null, null, 'center');
        doc.setFontSize(10);
        doc.text(`Dibuat pada: ${new Date().toLocaleString()}`, 14, 30);
        doc.setFontSize(14);
        doc.text('Statistik Ringkas', 14, 40);
        doc.setFontSize(12);
        doc.text(`Total Siswa: ${this.stats.total_students || 0}`, 14, 50);
        doc.text(`Siswa Telah Memilih: ${this.stats.voted_students || 0}`, 14, 58);
        doc.text(`Tingkat Partisipasi: ${this.stats.participation_rate || 0}%`, 14, 66);
        doc.setFontSize(14);
        doc.text('Hasil Kandidat', 14, 78);
        let currentY = 88;
        const sortedCandidates = [...(this.stats.candidate_votes || [])].sort((a, b) => (b.vote_count || 0) - (a.vote_count || 0));
        for (let i = 0; i < sortedCandidates.length; i++) {
          const candidate = sortedCandidates[i];
          const percentage = this.calculatePercentage(candidate.vote_count);
          doc.setFontSize(12);
          doc.text(`${i + 1}. ${candidate.name} & ${candidate.vice_name}`, 14, currentY);
          doc.text(`${candidate.vote_count || 0} suara (${percentage}%)`, 180, currentY, null, null, 'right');
          currentY += 12;
          if (currentY > 280) { doc.addPage(); currentY = 20; }
        }
        doc.save('hasil-voting.pdf');
      } catch (error) {
        console.error('Error generating PDF:', error);
        this.showToast('Error', 'Terjadi kesalahan saat membuat PDF', 'error');
      }
    }
  }
}
</script>
<style>
.fixed-print-card {
  width: 105mm; /* A4 width (210mm) / 2 columns */
  height: 59.4mm; /* A4 height (297mm) / 5 rows */
  box-sizing: border-box; /* Include padding in the dimensions */
}
</style>