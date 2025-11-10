<template>
  <div class="bg-white rounded-lg shadow-md p-4 border border-gray-200 print:w-[90mm] print:h-[50mm] print:flex-shrink-0 print:break-inside-avoid">
    <div class="flex flex-col justify-between h-full">
      <div>
        <h3 class="text-lg font-bold text-gray-800">Kartu Login E-Voting</h3>
        <p class="text-sm text-gray-500">Pemilihan Ketua OSIS</p>
      </div>
      <div class="text-left">
        <p class="text-base font-semibold text-gray-900">{{ student.name }}</p>
        <p class="text-sm text-gray-600">NISN: <span class="font-mono">{{ student.nisn }}</span></p>
      </div>
      <div class="text-xs text-gray-400 text-right">
        Simpan kartu ini untuk memilih.
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'StudentLoginCard',
  props: {
    student: {
      type: Object,
      required: true
    }
  }
}
</script>
