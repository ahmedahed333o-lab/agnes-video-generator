<script setup lang="ts">
import FilmStudioPanel from '@/components/FilmStudioPanel.vue'

const AGNES_STUDIO_URL = 'https://video.lichuanyang.top/en/studio'

function openGenerator() {
  // Called synchronously from the Film Studio button click. The shot prompt
  // has already been copied by FilmStudioPanel when clipboard access is allowed.
  window.open(AGNES_STUDIO_URL, '_blank', 'noopener,noreferrer')
}
</script>

<template>
  <main class="min-h-screen px-3 py-5 sm:px-6 sm:py-8">
    <div class="mx-auto max-w-6xl">
      <header class="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-rule/60 pb-4">
        <div class="min-w-0">
          <p class="eyebrow">INDEPENDENT FILM WORKSPACE</p>
          <h1 class="mt-1 text-xl font-semibold tracking-tight text-ink sm:text-2xl">استوديو الإنتاج السينمائي</h1>
          <p class="mt-1 text-xs text-muted">تخطيط محلي للقصة والشخصيات والمواقع واللقطات — دون خادم أو مفاتيح API.</p>
        </div>
        <a
          :href="AGNES_STUDIO_URL"
          target="_blank"
          rel="noopener noreferrer"
          class="rounded border border-rule px-3 py-2 text-xs text-ink-2 transition-colors hover:border-accent hover:text-ink"
        >
          فتح مولّد Agnes ↗
        </a>
      </header>

      <FilmStudioPanel @open-generator="openGenerator" />

      <footer class="mt-8 border-t border-rule/60 pt-4 text-[11px] leading-relaxed text-muted">
        بيانات المشاريع محفوظة في مساحة التخزين المحلية لهذا المتصفح فقط. استخدم تصدير JSON للاحتفاظ بنسخة احتياطية.
        عند فتح مولّد Agnes، يُنسخ برومبت اللقطة إلى الحافظة عند سماح المتصفح؛ راجع النص والإعدادات ثم ابدأ التوليد يدويًا.
      </footer>
    </div>
  </main>
</template>
