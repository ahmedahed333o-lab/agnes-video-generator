<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import {
  applyMetamorphosisShotPlan,
  buildShotPrompt,
  createEmptyProject,
  createMetamorphosisProject,
  inspectContinuity,
  makeId,
  normalizeProject,
  totalSceneDuration,
  totalShotDuration,
  type Character,
  type FilmProject,
  type Location,
  type Scene,
  type Shot,
} from '@/filmStudio'

const emit = defineEmits<{ openGenerator: [payload: { prompt: string; shotTitle: string; projectTitle: string }] }>()

type StudioState = { projects: FilmProject[]; activeProjectId: string }
type StudioTab = 'overview' | 'story' | 'characters' | 'locations' | 'scenes' | 'continuity'
const STORAGE_KEY = 'agnes_film_studio_v1'

function initialState(): StudioState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as { projects?: unknown; activeProjectId?: unknown }
      // Validate every saved project: one damaged entry must not break the whole studio.
      const projects = (Array.isArray(parsed.projects) ? parsed.projects : [])
        .map((item) => normalizeProject(item))
        .filter((item): item is FilmProject => item !== null)
      if (projects.length) {
        for (const project of projects) {
          if (project.title === 'التحوّل' && project.storyboardVersion !== 1) applyMetamorphosisShotPlan(project)
        }
        const savedId = typeof parsed.activeProjectId === 'string' ? parsed.activeProjectId : ''
        return { projects, activeProjectId: projects.some((item) => item.id === savedId) ? savedId : projects[0].id }
      }
    }
  } catch {
    // A corrupt or unavailable local draft must not prevent the studio from opening.
  }
  const first = createMetamorphosisProject()
  return { projects: [first], activeProjectId: first.id }
}

const state = reactive<StudioState>(initialState())
const activeProject = computed(() => state.projects.find((project) => project.id === state.activeProjectId) || state.projects[0])
const activeTab = ref<StudioTab>('overview')
const persistenceStatus = ref('تم الحفظ محليًا')
const selectedCharacterId = ref('')
const selectedLocationId = ref('')
const selectedSceneId = ref('')
const selectedShotId = ref('')
const importInput = ref<HTMLInputElement | null>(null)
const copyStatus = ref('')
let saveTimer: ReturnType<typeof setTimeout> | undefined

function persistNow() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    persistenceStatus.value = 'تم الحفظ محليًا'
  } catch {
    persistenceStatus.value = 'تعذّر الحفظ المحلي؛ صدّر نسخة احتياطية من المشروع'
  }
}

watch(
  state,
  () => {
    persistenceStatus.value = 'جارٍ حفظ التغييرات…'
    if (saveTimer) clearTimeout(saveTimer)
    saveTimer = setTimeout(persistNow, 350)
  },
  { deep: true },
)

// Flush pending edits when the tab is closed or hidden; the 350 ms debounce alone could lose them.
function flushPendingSave() {
  if (saveTimer) {
    clearTimeout(saveTimer)
    saveTimer = undefined
  }
  persistNow()
}

onMounted(() => window.addEventListener('pagehide', flushPendingSave))

onBeforeUnmount(() => {
  window.removeEventListener('pagehide', flushPendingSave)
  flushPendingSave()
})

watch(
  () => state.activeProjectId,
  () => {
    const project = activeProject.value
    selectedCharacterId.value = project?.characters[0]?.id || ''
    selectedLocationId.value = project?.locations[0]?.id || ''
    selectedSceneId.value = project?.scenes[0]?.id || ''
    selectedShotId.value = project?.scenes[0]?.shots[0]?.id || ''
    activeTab.value = 'overview'
  },
)

const selectedCharacter = computed(() => activeProject.value?.characters.find((item) => item.id === selectedCharacterId.value))
const selectedLocation = computed(() => activeProject.value?.locations.find((item) => item.id === selectedLocationId.value))
const selectedScene = computed(() => activeProject.value?.scenes.find((item) => item.id === selectedSceneId.value))
const selectedShot = computed(() => selectedScene.value?.shots.find((item) => item.id === selectedShotId.value))
const issues = computed(() => activeProject.value ? inspectContinuity(activeProject.value) : [])
const errorCount = computed(() => issues.value.filter((item) => item.severity === 'error').length)
const warningCount = computed(() => issues.value.filter((item) => item.severity === 'warning').length)
const infoCount = computed(() => issues.value.filter((item) => item.severity === 'info').length)
const shotCount = computed(() => activeProject.value?.scenes.reduce((sum, scene) => sum + scene.shots.length, 0) || 0)
const approvedCount = computed(() => activeProject.value?.scenes.reduce((sum, scene) => sum + scene.shots.filter((shot) => shot.status === 'approved' || shot.status === 'generated').length, 0) || 0)

const tabs: { id: StudioTab; label: string; icon: string }[] = [
  { id: 'overview', label: 'نظرة عامة', icon: '▦' },
  { id: 'story', label: 'ملف القصة', icon: '✎' },
  { id: 'characters', label: 'الشخصيات', icon: '♙' },
  { id: 'locations', label: 'المواقع', icon: '⌂' },
  { id: 'scenes', label: 'المشاهد واللقطات', icon: '▤' },
  { id: 'continuity', label: 'الاستمرارية', icon: '✓' },
]

function switchProject(projectId: string) {
  state.activeProjectId = projectId
}

function createProject() {
  const project = createEmptyProject('مشروع سينمائي جديد')
  state.projects.push(project)
  state.activeProjectId = project.id
  persistenceStatus.value = 'مشروع جديد'
}

function deleteProject() {
  if (state.projects.length < 2 || !activeProject.value) return
  if (!window.confirm('هل تريد حذف هذا المشروع من مساحة العمل المحلية؟')) return
  state.projects = state.projects.filter((project) => project.id !== state.activeProjectId)
  state.activeProjectId = state.projects[0].id
}

function exportProject() {
  if (!activeProject.value) return
  const data = JSON.stringify({ format: 'agnes-film-project', version: 1, project: activeProject.value }, null, 2)
  const blob = new Blob([data], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  const safeName = (activeProject.value.title || '').replace(/[^\p{L}\p{N}-]+/gu, '-').replace(/^-+|-+$/g, '')
  anchor.download = (safeName || 'film-project') + '.json'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  // Some browsers cancel the download if the object URL is revoked immediately.
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  copyStatus.value = 'تم تصدير نسخة JSON من المشروع.'
}

async function importProject(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  try {
    const raw = JSON.parse(await file.text())
    const project = normalizeProject(raw?.project || raw)
    if (!project) throw new Error('invalid project')
    // Importing the same file twice must not create two projects with one id.
    if (state.projects.some((item) => item.id === project.id)) project.id = makeId('project')
    if (project.title === 'التحوّل' && project.storyboardVersion !== 1) applyMetamorphosisShotPlan(project)
    state.projects.push(project)
    state.activeProjectId = project.id
    copyStatus.value = 'تم استيراد المشروع بنجاح.'
  } catch {
    copyStatus.value = 'ملف غير صالح. اختر ملف مشروع Agnes بصيغة JSON.'
  } finally {
    input.value = ''
  }
}

function addCharacter() {
  if (!activeProject.value) return
  const character: Character = {
    id: makeId('character'), name: 'شخصية جديدة', role: '', age: '',
    appearance: '', wardrobe: '', performance: '', voice: '', visualPrompt: '', referenceUrl: '',
  }
  activeProject.value.characters.push(character)
  selectedCharacterId.value = character.id
  activeTab.value = 'characters'
}

function removeCharacter(characterId: string) {
  if (!activeProject.value) return
  activeProject.value.characters = activeProject.value.characters.filter((item) => item.id !== characterId)
  activeProject.value.scenes.forEach((scene) => {
    scene.characterIds = scene.characterIds.filter((id) => id !== characterId)
    scene.shots.forEach((shot) => { shot.characterIds = shot.characterIds.filter((id) => id !== characterId) })
  })
  selectedCharacterId.value = activeProject.value.characters[0]?.id || ''
}

function addLocation() {
  if (!activeProject.value) return
  const location: Location = {
    id: makeId('location'), name: 'موقع جديد', description: '', geography: '', lighting: '', palette: '', props: '', referenceUrl: '',
  }
  activeProject.value.locations.push(location)
  selectedLocationId.value = location.id
  activeTab.value = 'locations'
}

function removeLocation(locationId: string) {
  if (!activeProject.value) return
  activeProject.value.locations = activeProject.value.locations.filter((item) => item.id !== locationId)
  selectedLocationId.value = activeProject.value.locations[0]?.id || ''
}

function addScene() {
  if (!activeProject.value) return
  const scene: Scene = {
    id: makeId('scene'), order: activeProject.value.scenes.length + 1, title: 'مشهد جديد',
    summary: '', emotionalBeat: '', durationSec: 60, locationId: activeProject.value.locations[0]?.id || '',
    characterIds: [], continuityNotes: '', shots: [],
  }
  activeProject.value.scenes.push(scene)
  selectedSceneId.value = scene.id
  selectedShotId.value = ''
  activeTab.value = 'scenes'
}

function removeScene(sceneId: string) {
  if (!activeProject.value) return
  activeProject.value.scenes = activeProject.value.scenes.filter((item) => item.id !== sceneId)
  activeProject.value.scenes.forEach((scene, index) => { scene.order = index + 1 })
  const first = activeProject.value.scenes[0]
  selectedSceneId.value = first?.id || ''
  selectedShotId.value = first?.shots[0]?.id || ''
}

function selectScene(scene: Scene) {
  selectedSceneId.value = scene.id
  selectedShotId.value = scene.shots[0]?.id || ''
}

function addShot() {
  if (!selectedScene.value) return
  const shot: Shot = {
    id: makeId('shot'), title: 'لقطة جديدة', durationSec: 8, shotType: 'لقطة متوسطة',
    camera: 'حركة بطيئة وثابتة', action: '', dialogue: '', sound: '', imagePrompt: '', videoPrompt: '',
    characterIds: [...selectedScene.value.characterIds], status: 'draft', reviewNotes: '',
  }
  selectedScene.value.shots.push(shot)
  selectedShotId.value = shot.id
}

function removeShot(shotId: string) {
  if (!selectedScene.value) return
  selectedScene.value.shots = selectedScene.value.shots.filter((item) => item.id !== shotId)
  selectedShotId.value = selectedScene.value.shots[0]?.id || ''
}

function moveScene(sceneId: string, direction: -1 | 1) {
  if (!activeProject.value) return
  const scenes = activeProject.value.scenes
  const index = scenes.findIndex((scene) => scene.id === sceneId)
  const target = index + direction
  if (index < 0 || target < 0 || target >= scenes.length) return
  const [scene] = scenes.splice(index, 1)
  scenes.splice(target, 0, scene)
  scenes.forEach((item, i) => { item.order = i + 1 })
}

async function copyText(value: string, success: string) {
  try {
    await navigator.clipboard.writeText(value)
    copyStatus.value = success
  } catch {
    copyStatus.value = 'تعذّر النسخ تلقائيًا. يمكنك تحديد النص ونسخه يدويًا.'
  }
}

function copyShotPrompt() {
  if (!activeProject.value || !selectedScene.value || !selectedShot.value) return
  copyText(buildShotPrompt(activeProject.value, selectedScene.value, selectedShot.value), 'تم نسخ برومبت اللقطة مع قواعد الاستمرارية.')
}

async function copyAndOpenGenerator() {
  if (!activeProject.value || !selectedScene.value || !selectedShot.value) return
  const prompt = buildShotPrompt(activeProject.value, selectedScene.value, selectedShot.value)
  // Emit synchronously from the click gesture so standalone hosts may open a new tab.
  emit('openGenerator', {
    prompt,
    shotTitle: selectedShot.value.title,
    projectTitle: activeProject.value.title,
  })
  try {
    await navigator.clipboard.writeText(prompt)
    copyStatus.value = 'تم نقل البرومبت إلى مولّد Agnes. راجعه قبل بدء التوليد.'
  } catch {
    // App-state handoff still fills the form when clipboard access is unavailable.
    copyStatus.value = 'تم نقل البرومبت إلى حقل المولّد. يمكنك نسخه يدويًا أيضًا عند الحاجة.'
  }
}

function approveShot(shot: Shot) {
  shot.status = shot.status === 'approved' ? 'draft' : 'approved'
}

function shotStatusLabel(status: Shot['status']) {
  return status === 'approved' ? 'معتمدة' : status === 'generated' ? 'تم توليدها' : 'مسودة'
}

function hideBrokenImage(event: Event) {
  const image = event.target as HTMLImageElement | null
  if (image) image.style.display = 'none'
}

function severityLabel(severity: 'error' | 'warning' | 'info') {
  return severity === 'error' ? 'خطأ' : severity === 'warning' ? 'تنبيه' : 'معلومة'
}

function formatDuration(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds || 0))
  const minutes = Math.floor(safe / 60)
  const remaining = safe % 60
  return minutes ? minutes + ' د ' + remaining + ' ث' : remaining + ' ث'
}
</script>

<template>
  <section class="film-studio" dir="rtl">
    <header class="fs-hero">
      <div class="min-w-0">
        <div class="fs-eyebrow">AGNES / PRODUCTION WORKSPACE</div>
        <h2>استوديو الإنتاج السينمائي</h2>
        <p>مساحة واحدة لتثبيت القصة والشخصيات والعوالم والمشاهد قبل توليد أي لقطة.</p>
      </div>
      <div class="fs-save"><span class="fs-save-dot"></span>{{ persistenceStatus }}</div>
    </header>

    <div class="fs-toolbar">
      <div class="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        <label class="sr-only" for="fs-project">المشروع الحالي</label>
        <select id="fs-project" v-model="state.activeProjectId" class="fs-select min-w-[190px] max-w-full">
          <option v-for="project in state.projects" :key="project.id" :value="project.id">{{ project.title }}</option>
        </select>
        <button class="fs-button fs-button-primary" type="button" @click="createProject">＋ مشروع جديد</button>
        <button class="fs-button" type="button" @click="exportProject">تصدير المشروع</button>
        <button class="fs-button" type="button" @click="importInput?.click()">استيراد JSON</button>
        <input ref="importInput" class="hidden" type="file" accept="application/json,.json" @change="importProject" />
      </div>
      <button v-if="state.projects.length > 1" class="fs-button fs-danger" type="button" @click="deleteProject">حذف المشروع</button>
    </div>

    <div v-if="copyStatus" class="fs-feedback" role="status">
      <span>{{ copyStatus }}</span>
      <button type="button" aria-label="إغلاق" @click="copyStatus = ''">×</button>
    </div>

    <nav class="fs-tabs" aria-label="أقسام استوديو الأفلام">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        type="button"
        :class="['fs-tab', activeTab === tab.id ? 'is-active' : '']"
        @click="activeTab = tab.id"
      >
        <span class="fs-tab-icon">{{ tab.icon }}</span>{{ tab.label }}
      </button>
    </nav>

    <template v-if="activeProject">
      <div v-if="activeTab === 'overview'" class="space-y-5">
        <div class="fs-project-heading">
          <div class="min-w-0">
            <span class="fs-kicker">المشروع النشط</span>
            <h3>{{ activeProject.title }}</h3>
            <p>{{ activeProject.logline || 'أضف جملة تعريفية قصيرة من ملف القصة.' }}</p>
          </div>
          <div class="fs-duration">
            <strong>{{ formatDuration(totalSceneDuration(activeProject)) }}</strong>
            <span>من {{ formatDuration(activeProject.targetDurationSec) }}</span>
          </div>
        </div>
        <div class="fs-metrics">
          <article class="fs-metric"><span>الشخصيات</span><strong>{{ activeProject.characters.length }}</strong><small>بملفات مرجعية مستقلة</small></article>
          <article class="fs-metric"><span>المواقع</span><strong>{{ activeProject.locations.length }}</strong><small>مع قواعد الإضاءة والمكان</small></article>
          <article class="fs-metric"><span>المشاهد</span><strong>{{ activeProject.scenes.length }}</strong><small>مرتبة دراميًا</small></article>
          <article class="fs-metric"><span>اللقطات</span><strong>{{ shotCount }}</strong><small>{{ approvedCount }} معتمدة أو مولّدة</small></article>
        </div>
        <div class="fs-grid-two">
          <article class="fs-card">
            <div class="fs-card-head"><h4>البوصلة الدرامية</h4><button type="button" class="fs-text-button" @click="activeTab = 'story'">تحرير القصة ←</button></div>
            <p class="fs-theme">{{ activeProject.theme || 'لم يتم تحديد السؤال الدرامي بعد.' }}</p>
            <p class="fs-muted">{{ activeProject.synopsis || 'الملخص السينمائي سيظهر هنا.' }}</p>
          </article>
          <article class="fs-card">
            <div class="fs-card-head"><h4>فحص الإنتاج</h4><button type="button" class="fs-text-button" @click="activeTab = 'continuity'">فتح الفاحص ←</button></div>
            <div class="fs-issue-summary">
              <span class="fs-count fs-count-error">{{ errorCount }} أخطاء</span>
              <span class="fs-count fs-count-warning">{{ warningCount }} تنبيهات</span>
              <span class="fs-count fs-count-info">{{ infoCount }} معلومات</span>
            </div>
            <p class="fs-muted">يتم فحص ارتباطات الشخصيات والمواقع ومدد المشاهد واللقطات قبل التوليد.</p>
          </article>
        </div>
        <article class="fs-card">
          <div class="fs-card-head"><h4>خطة الفصول</h4><span class="fs-muted">بنية أولية قابلة للتعديل</span></div>
          <div class="fs-act-grid">
            <div><b>الفصل الأول · الاستيقاظ</b><p>الروتين الطبيعي يتصدع، والتحول يبقى غامضًا.</p></div>
            <div><b>الفصل الثاني · العزلة</b><p>تتغير علاقة الأسرة بغريغور ويزداد الكشف الجسدي تدريجيًا.</p></div>
            <div><b>الفصل الثالث · الاختفاء</b><p>تصل العلاقات إلى نقطة الانكسار، وتبقى النهاية مفتوحة دلاليًا.</p></div>
          </div>
        </article>
        <div class="fs-note">البيانات تُحفظ تلقائيًا على هذا الجهاز. استخدم «تصدير المشروع» لإنشاء نسخة احتياطية قابلة للنقل. لا يتم إرسال بيانات القصة إلى أي خادم من هذا القسم.</div>
      </div>

      <div v-else-if="activeTab === 'story'" class="fs-card">
        <div class="fs-section-title"><div><span class="fs-kicker">STORY BIBLE</span><h3>ملف القصة</h3><p>ثبّت الفكرة والنبرة واللغة والمدة قبل تفصيل المشاهد.</p></div></div>
        <div class="fs-form-grid">
          <label class="fs-field fs-span-2"><span>عنوان المشروع</span><input v-model="activeProject.title" class="fs-input" /></label>
          <label class="fs-field fs-span-2"><span>الجملة التعريفية (Logline)</span><textarea v-model="activeProject.logline" class="fs-textarea" rows="2"></textarea></label>
          <label class="fs-field"><span>اللغة</span><input v-model="activeProject.language" class="fs-input" /></label>
          <label class="fs-field"><span>النوع السينمائي</span><input v-model="activeProject.genre" class="fs-input" /></label>
          <label class="fs-field"><span>المدة المستهدفة بالثواني</span><input v-model.number="activeProject.targetDurationSec" min="1" type="number" class="fs-input" /></label>
          <label class="fs-field"><span>نسبة الأبعاد</span><select v-model="activeProject.aspectRatio" class="fs-select"><option>16:9</option><option>9:16</option><option>1:1</option><option>4:3</option><option>2.39:1</option></select></label>
          <label class="fs-field fs-span-2"><span>السؤال أو الفكرة المركزية</span><textarea v-model="activeProject.theme" class="fs-textarea" rows="2"></textarea></label>
          <label class="fs-field fs-span-2"><span>الملخص السينمائي</span><textarea v-model="activeProject.synopsis" class="fs-textarea" rows="5"></textarea></label>
          <label class="fs-field fs-span-2"><span>النبرة الدرامية</span><textarea v-model="activeProject.tone" class="fs-textarea" rows="2"></textarea></label>
          <label class="fs-field fs-span-2"><span>الهوية البصرية العامة (تُضاف تلقائيًا إلى برومبت كل لقطة)</span><textarea v-model="activeProject.visualStyle" class="fs-textarea" rows="4"></textarea></label>
        </div>
      </div>

      <div v-else-if="activeTab === 'characters'" class="fs-editor-layout">
        <aside class="fs-card fs-list-panel">
          <div class="fs-card-head"><h4>دليل الشخصيات</h4><button type="button" class="fs-button fs-button-primary" @click="addCharacter">＋ إضافة</button></div>
          <button v-for="character in activeProject.characters" :key="character.id" type="button" :class="['fs-list-item', selectedCharacterId === character.id ? 'is-selected' : '']" @click="selectedCharacterId = character.id">
            <span class="fs-avatar">{{ character.name.slice(0, 1) }}</span><span class="min-w-0 flex-1 text-right"><b>{{ character.name }}</b><small>{{ character.role || 'دور غير محدد' }}</small></span>
          </button>
          <p v-if="!activeProject.characters.length" class="fs-empty">أضف الشخصيات الأساسية أولًا.</p>
        </aside>
        <article v-if="selectedCharacter" class="fs-card">
          <div class="fs-card-head"><div><span class="fs-kicker">CHARACTER PROFILE</span><h4>{{ selectedCharacter.name }}</h4></div><button class="fs-button fs-danger" type="button" @click="removeCharacter(selectedCharacter.id)">حذف الشخصية</button></div>
          <div class="fs-form-grid">
            <label class="fs-field"><span>الاسم</span><input v-model="selectedCharacter.name" class="fs-input" /></label>
            <label class="fs-field"><span>الدور في القصة</span><input v-model="selectedCharacter.role" class="fs-input" /></label>
            <label class="fs-field"><span>العمر الظاهري</span><input v-model="selectedCharacter.age" class="fs-input" /></label>
            <label class="fs-field"><span>رابط الصورة المرجعية</span><input v-model="selectedCharacter.referenceUrl" type="url" placeholder="https://…" class="fs-input" /></label>
            <label class="fs-field fs-span-2"><span>المظهر الجسدي الثابت</span><textarea v-model="selectedCharacter.appearance" rows="3" class="fs-textarea"></textarea></label>
            <label class="fs-field fs-span-2"><span>الملابس وقواعدها</span><textarea v-model="selectedCharacter.wardrobe" rows="3" class="fs-textarea"></textarea></label>
            <label class="fs-field fs-span-2"><span>الأداء والتطور الانفعالي</span><textarea v-model="selectedCharacter.performance" rows="3" class="fs-textarea"></textarea></label>
            <label class="fs-field fs-span-2"><span>الصوت وطريقة الكلام</span><textarea v-model="selectedCharacter.voice" rows="2" class="fs-textarea"></textarea></label>
            <label class="fs-field fs-span-2"><span>وصف مرجعي للتوليد (Visual Lock)</span><textarea v-model="selectedCharacter.visualPrompt" rows="4" class="fs-textarea"></textarea></label>
          </div>
          <div v-if="selectedCharacter.referenceUrl" class="fs-reference-preview"><img :src="selectedCharacter.referenceUrl" alt="الصورة المرجعية للشخصية" @error="hideBrokenImage" /><span>الصورة المرجعية المحفوظة</span></div>
        </article>
        <article v-else class="fs-card fs-empty">اختر شخصية من القائمة أو أضف شخصية جديدة.</article>
      </div>

      <div v-else-if="activeTab === 'locations'" class="fs-editor-layout">
        <aside class="fs-card fs-list-panel">
          <div class="fs-card-head"><h4>دليل المواقع</h4><button type="button" class="fs-button fs-button-primary" @click="addLocation">＋ إضافة</button></div>
          <button v-for="location in activeProject.locations" :key="location.id" type="button" :class="['fs-list-item', selectedLocationId === location.id ? 'is-selected' : '']" @click="selectedLocationId = location.id">
            <span class="fs-avatar">⌂</span><span class="min-w-0 flex-1 text-right"><b>{{ location.name }}</b><small>{{ location.description || 'وصف الموقع' }}</small></span>
          </button>
          <p v-if="!activeProject.locations.length" class="fs-empty">أضف المواقع الأساسية.</p>
        </aside>
        <article v-if="selectedLocation" class="fs-card">
          <div class="fs-card-head"><div><span class="fs-kicker">WORLD BIBLE</span><h4>{{ selectedLocation.name }}</h4></div><button class="fs-button fs-danger" type="button" @click="removeLocation(selectedLocation.id)">حذف الموقع</button></div>
          <div class="fs-form-grid">
            <label class="fs-field"><span>اسم الموقع</span><input v-model="selectedLocation.name" class="fs-input" /></label>
            <label class="fs-field"><span>رابط مرجع بصري للموقع</span><input v-model="selectedLocation.referenceUrl" type="url" placeholder="https://…" class="fs-input" /></label>
            <label class="fs-field fs-span-2"><span>وصف الموقع ووظيفته الدرامية</span><textarea v-model="selectedLocation.description" rows="3" class="fs-textarea"></textarea></label>
            <label class="fs-field fs-span-2"><span>الجغرافيا المكانية (مواضع الأبواب والنوافذ والأثاث)</span><textarea v-model="selectedLocation.geography" rows="3" class="fs-textarea"></textarea></label>
            <label class="fs-field"><span>قواعد الإضاءة</span><textarea v-model="selectedLocation.lighting" rows="3" class="fs-textarea"></textarea></label>
            <label class="fs-field"><span>لوحة الألوان</span><textarea v-model="selectedLocation.palette" rows="3" class="fs-textarea"></textarea></label>
            <label class="fs-field fs-span-2"><span>الأثاث والإكسسوارات المتكررة</span><textarea v-model="selectedLocation.props" rows="3" class="fs-textarea"></textarea></label>
          </div>
          <div v-if="selectedLocation.referenceUrl" class="fs-reference-preview"><img :src="selectedLocation.referenceUrl" alt="مرجع الموقع" @error="hideBrokenImage" /><span>المرجع البصري للموقع</span></div>
        </article>
        <article v-else class="fs-card fs-empty">اختر موقعًا من القائمة أو أضف موقعًا جديدًا.</article>
      </div>

      <div v-else-if="activeTab === 'scenes'" class="space-y-4">
        <div class="fs-scenes-toolbar"><div><span class="fs-kicker">SCENE & SHOT MANAGER</span><h3>ترتيب المشاهد واللقطات</h3><p>مدة المشهد تحدد إيقاعه؛ ومدة كل لقطة يجب أن تناسب حد نموذج الفيديو.</p></div><button class="fs-button fs-button-primary" type="button" @click="addScene">＋ مشهد جديد</button></div>
        <div class="fs-scenes-layout">
          <aside class="fs-card fs-scene-list">
            <div class="fs-card-head"><h4>المشاهد ({{ activeProject.scenes.length }})</h4><span class="fs-muted">{{ formatDuration(totalSceneDuration(activeProject)) }}</span></div>
            <div v-for="scene in activeProject.scenes" :key="scene.id" :class="['fs-scene-row', selectedSceneId === scene.id ? 'is-selected' : '']">
              <button type="button" class="min-w-0 flex-1 text-right" @click="selectScene(scene)"><small>مشهد {{ scene.order }} · {{ formatDuration(scene.durationSec) }}</small><b>{{ scene.title }}</b><span>{{ scene.shots.length }} لقطات</span></button>
              <div class="flex flex-col gap-1"><button class="fs-mini-button" title="تحريك لأعلى" @click="moveScene(scene.id, -1)">↑</button><button class="fs-mini-button" title="تحريك لأسفل" @click="moveScene(scene.id, 1)">↓</button></div>
            </div>
            <p v-if="!activeProject.scenes.length" class="fs-empty">لم تتم إضافة مشاهد بعد.</p>
          </aside>

          <section v-if="selectedScene" class="space-y-4">
            <article class="fs-card">
              <div class="fs-card-head"><div><span class="fs-kicker">SCENE {{ selectedScene.order }}</span><h4>تفاصيل المشهد</h4></div><button class="fs-button fs-danger" type="button" @click="removeScene(selectedScene.id)">حذف المشهد</button></div>
              <div class="fs-form-grid">
                <label class="fs-field fs-span-2"><span>عنوان المشهد</span><input v-model="selectedScene.title" class="fs-input" /></label>
                <label class="fs-field"><span>المدة المستهدفة (ثانية)</span><input v-model.number="selectedScene.durationSec" class="fs-input" type="number" min="1" /></label>
                <label class="fs-field"><span>الموقع</span><select v-model="selectedScene.locationId" class="fs-select"><option value="">اختر موقعًا</option><option v-for="location in activeProject.locations" :key="location.id" :value="location.id">{{ location.name }}</option></select></label>
                <label class="fs-field fs-span-2"><span>ملخص الحدث</span><textarea v-model="selectedScene.summary" rows="3" class="fs-textarea"></textarea></label>
                <label class="fs-field fs-span-2"><span>الضربة الانفعالية</span><input v-model="selectedScene.emotionalBeat" class="fs-input" /></label>
                <label class="fs-field fs-span-2"><span>قواعد الاستمرارية الخاصة بالمشهد</span><textarea v-model="selectedScene.continuityNotes" rows="2" class="fs-textarea"></textarea></label>
                <label class="fs-field fs-span-2"><span>الشخصيات الموجودة في المشهد</span><select v-model="selectedScene.characterIds" class="fs-select" multiple size="4"><option v-for="character in activeProject.characters" :key="character.id" :value="character.id">{{ character.name }}</option></select><small class="fs-help">يمكن اختيار أكثر من شخصية باستخدام الضغط المطوّل على الهاتف أو Ctrl على الكمبيوتر.</small></label>
              </div>
            </article>

            <article class="fs-card">
              <div class="fs-card-head"><div><h4>لقطات المشهد</h4><span class="fs-muted">{{ selectedScene.shots.length }} لقطة · {{ formatDuration(selectedScene.shots.reduce((sum, shot) => sum + (Number(shot.durationSec) || 0), 0)) }}</span></div><button class="fs-button fs-button-primary" type="button" @click="addShot">＋ إضافة لقطة</button></div>
              <div class="fs-shot-strip">
                <button v-for="shot in selectedScene.shots" :key="shot.id" type="button" :class="['fs-shot-chip', selectedShotId === shot.id ? 'is-selected' : '']" @click="selectedShotId = shot.id"><b>{{ shot.title }}</b><small>{{ shot.durationSec }} ث · {{ shotStatusLabel(shot.status) }}</small></button>
                <p v-if="!selectedScene.shots.length" class="fs-empty">أضف اللقطات واحدة تلو الأخرى. المدة الافتراضية 8 ثوانٍ.</p>
              </div>
              <div v-if="selectedShot" class="fs-shot-editor">
                <div class="fs-card-head"><div><span class="fs-kicker">SHOT PROMPT BUILDER</span><h4>مواصفات اللقطة</h4></div><div class="flex flex-wrap gap-2"><button class="fs-button" type="button" @click="approveShot(selectedShot)">{{ selectedShot.status === 'approved' ? 'إلغاء الاعتماد' : 'اعتماد اللقطة' }}</button><button class="fs-button fs-danger" type="button" @click="removeShot(selectedShot.id)">حذف</button></div></div>
                <div class="fs-form-grid">
                  <label class="fs-field"><span>اسم اللقطة</span><input v-model="selectedShot.title" class="fs-input" /></label>
                  <label class="fs-field"><span>المدة (4–12 ثانية غالبًا)</span><input v-model.number="selectedShot.durationSec" class="fs-input" type="number" min="1" max="60" /></label>
                  <label class="fs-field"><span>حجم اللقطة</span><select v-model="selectedShot.shotType" class="fs-select"><option>لقطة عامة</option><option>لقطة متوسطة</option><option>لقطة قريبة</option><option>لقطة تفصيلية</option><option>لقطة من منظور الشخصية</option></select></label>
                  <label class="fs-field"><span>حركة الكاميرا</span><input v-model="selectedShot.camera" class="fs-input" /></label>
                  <label class="fs-field fs-span-2"><span>الفعل والحركة داخل اللقطة</span><textarea v-model="selectedShot.action" rows="3" class="fs-textarea"></textarea></label>
                  <label class="fs-field fs-span-2"><span>الحوار</span><textarea v-model="selectedShot.dialogue" rows="2" class="fs-textarea"></textarea></label>
                  <label class="fs-field fs-span-2"><span>الصوت والمؤثرات</span><textarea v-model="selectedShot.sound" rows="2" class="fs-textarea"></textarea></label>
                  <label class="fs-field fs-span-2"><span>برومبت الصورة المرجعية</span><textarea v-model="selectedShot.imagePrompt" rows="3" class="fs-textarea"></textarea></label>
                  <label class="fs-field fs-span-2"><span>برومبت حركة الفيديو</span><textarea v-model="selectedShot.videoPrompt" rows="4" class="fs-textarea"></textarea></label>
                  <label class="fs-field fs-span-2"><span>الشخصيات الظاهرة في اللقطة</span><select v-model="selectedShot.characterIds" class="fs-select" multiple size="4"><option v-for="character in activeProject.characters" :key="character.id" :value="character.id">{{ character.name }}</option></select></label>
                  <label class="fs-field fs-span-2"><span>ملاحظات المراجعة والاستمرارية</span><textarea v-model="selectedShot.reviewNotes" rows="2" class="fs-textarea"></textarea></label>
                </div>
                <div class="fs-prompt-actions"><span class="fs-muted">يُدرج المُركّب وصف الشخصيات والموقع والهوية البصرية تلقائيًا.</span><div class="flex flex-wrap gap-2"><button class="fs-button" type="button" @click="copyShotPrompt">نسخ البرومبت</button><button class="fs-button fs-button-primary" type="button" @click="copyAndOpenGenerator">نقل البرومبت وفتح مولّد Agnes ←</button></div></div>
              </div>
            </article>
          </section>
          <article v-else class="fs-card fs-empty">اختر مشهدًا أو أنشئ مشهدًا جديدًا للبدء.</article>
        </div>
      </div>

      <div v-else-if="activeTab === 'continuity'" class="space-y-5">
        <div class="fs-scenes-toolbar"><div><span class="fs-kicker">CONTINUITY CONTROL</span><h3>فاحص الاستمرارية</h3><p>يراجع العلاقات والبيانات الصريحة، ولا يستبدل قرارك الإبداعي تلقائيًا.</p></div><button class="fs-button" type="button" @click="persistNow">حفظ الآن</button></div>
        <div class="fs-metrics fs-metrics-issues">
          <article class="fs-metric"><span>أخطاء مانعة</span><strong class="fs-number-error">{{ errorCount }}</strong><small>تحتاج إلى تصحيح</small></article>
          <article class="fs-metric"><span>تنبيهات</span><strong class="fs-number-warning">{{ warningCount }}</strong><small>تحتاج إلى مراجعة</small></article>
          <article class="fs-metric"><span>معلومات</span><strong>{{ infoCount }}</strong><small>نواقص غير مانعة</small></article>
          <article class="fs-metric"><span>إجمالي مدد المشاهد</span><strong>{{ formatDuration(totalSceneDuration(activeProject)) }}</strong><small>الهدف {{ formatDuration(activeProject.targetDurationSec) }}</small></article>
        </div>
        <div class="fs-card">
          <div class="fs-card-head"><h4>نتيجة الفحص</h4><span class="fs-muted">يُعاد الحساب تلقائيًا مع كل تعديل</span></div>
          <div v-if="!issues.length" class="fs-all-clear">✓ لا توجد مشكلات وفق القواعد الحالية.</div>
          <div v-for="issue in issues" :key="issue.id" class="fs-issue-row">
            <span :class="['fs-severity', 'severity-' + issue.severity]">{{ severityLabel(issue.severity) }}</span>
            <div class="min-w-0"><b>{{ issue.entity }}</b><p>{{ issue.message }}</p></div>
          </div>
        </div>
        <div class="fs-card">
          <div class="fs-card-head"><h4>تغطية اللقطات</h4><span class="fs-muted">{{ shotCount }} لقطة حتى الآن</span></div>
          <p class="fs-muted">مجموع مدد اللقطات المفصلة: <b>{{ formatDuration(totalShotDuration(activeProject)) }}</b>. مجموع مدد المشاهد: <b>{{ formatDuration(totalSceneDuration(activeProject)) }}</b>. لا يُفترض أن يتساويا قبل اكتمال التقسيم إلى لقطات.</p>
        </div>
      </div>
    </template>
  </section>
</template>

<style scoped>
.film-studio{color:var(--color-ink);font-size:13px;line-height:1.65}
.fs-hero{display:flex;align-items:flex-start;justify-content:space-between;gap:20px;padding:24px;border:1px solid var(--color-rule);border-radius:14px;background:linear-gradient(135deg,var(--color-paper-2),var(--color-paper));}
.fs-eyebrow,.fs-kicker{font:600 9px/1.5 ui-monospace,SFMono-Regular,monospace;letter-spacing:.14em;color:var(--color-accent)}
.fs-hero h2{font-size:24px;font-weight:700;letter-spacing:-.03em;margin-top:7px}
.fs-hero p{color:var(--color-muted);margin-top:5px}
.fs-save{display:flex;align-items:center;gap:7px;white-space:nowrap;font-size:11px;color:var(--color-muted)}
.fs-save-dot{width:7px;height:7px;border-radius:50%;background:#4b9b73}
.fs-toolbar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:14px 0}
.fs-button,.fs-select,.fs-input,.fs-textarea{border:1px solid var(--color-rule);border-radius:7px;background:var(--color-paper);color:var(--color-ink)}
.fs-button{padding:8px 11px;font-size:11px;transition:border-color .15s,background .15s}
.fs-button:hover,.fs-mini-button:hover{border-color:var(--color-accent)}
.fs-button-primary{background:color-mix(in srgb,var(--color-accent) 12%,var(--color-paper));border-color:color-mix(in srgb,var(--color-accent) 42%,var(--color-rule));color:var(--color-ink);font-weight:700}
.fs-danger{color:#c66b63}
.fs-select,.fs-input,.fs-textarea{width:100%;padding:9px 10px;outline:none;font:inherit;font-size:12px}
.fs-select:focus,.fs-input:focus,.fs-textarea:focus{border-color:var(--color-accent);box-shadow:0 0 0 2px color-mix(in srgb,var(--color-accent) 15%,transparent)}
.fs-textarea{resize:vertical;min-height:68px}
.fs-feedback{display:flex;justify-content:space-between;gap:12px;margin:10px 0;padding:9px 12px;border:1px solid var(--color-rule);border-radius:7px;background:var(--color-paper-2);font-size:11px}
.fs-feedback button{font-size:18px;line-height:1}
.fs-tabs{display:flex;gap:5px;overflow-x:auto;border-bottom:1px solid var(--color-rule);margin-bottom:18px;padding-bottom:8px}
.fs-tab{display:flex;align-items:center;gap:7px;white-space:nowrap;padding:8px 11px;border-radius:7px;color:var(--color-muted);font-size:11px}
.fs-tab.is-active{background:color-mix(in srgb,var(--color-accent) 12%,var(--color-paper));color:var(--color-ink);font-weight:700}
.fs-tab-icon{font-size:14px;color:var(--color-accent)}
.fs-project-heading{display:flex;justify-content:space-between;align-items:center;gap:18px;padding:21px;border:1px solid var(--color-rule);border-radius:12px;background:var(--color-paper-2)}
.fs-project-heading h3{font-size:23px;font-weight:700;margin:4px 0}
.fs-project-heading p{max-width:700px;color:var(--color-muted)}
.fs-duration{display:flex;flex-direction:column;text-align:left;white-space:nowrap}
.fs-duration strong{font-size:21px;font-variant-numeric:tabular-nums}
.fs-duration span,.fs-muted,.fs-help{font-size:10.5px;color:var(--color-muted)}
.fs-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.fs-metric{padding:14px;border:1px solid var(--color-rule);border-radius:10px;background:var(--color-paper)}
.fs-metric span,.fs-metric small{display:block;color:var(--color-muted);font-size:10px}
.fs-metric strong{display:block;margin:4px 0;font-size:24px;font-weight:700;font-variant-numeric:tabular-nums}
.fs-grid-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.fs-card{min-width:0;padding:17px;border:1px solid var(--color-rule);border-radius:11px;background:var(--color-paper)}
.fs-card-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:13px}
.fs-card-head h4{font-size:13px;font-weight:700}
.fs-text-button{color:var(--color-accent);font-size:10.5px}
.fs-theme{font-size:15px;font-weight:600;line-height:1.8;margin:4px 0 8px}
.fs-muted{color:var(--color-muted);line-height:1.7}
.fs-issue-summary{display:flex;gap:7px;flex-wrap:wrap;margin:9px 0}
.fs-count{padding:4px 8px;border-radius:99px;font-size:10px;border:1px solid var(--color-rule)}
.fs-count-error,.severity-error{color:#d06b63}
.fs-count-warning,.severity-warning{color:#ba8b42}
.fs-count-info,.severity-info{color:var(--color-muted)}
.fs-act-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.fs-act-grid>div{padding:12px;border-radius:8px;background:var(--color-paper-2)}
.fs-act-grid b{font-size:11px}.fs-act-grid p{margin-top:5px;color:var(--color-muted);font-size:10.5px}
.fs-note{padding:12px;border-inline-start:3px solid var(--color-accent);background:var(--color-paper-2);color:var(--color-muted);font-size:10.5px}
.fs-section-title,.fs-scenes-toolbar{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;margin-bottom:16px}
.fs-section-title h3,.fs-scenes-toolbar h3{font-size:19px;font-weight:700;margin:3px 0}
.fs-section-title p,.fs-scenes-toolbar p{font-size:11px;color:var(--color-muted)}
.fs-form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
.fs-field{display:flex;flex-direction:column;gap:6px;min-width:0}
.fs-field>span{font-size:10.5px;font-weight:600;color:var(--color-muted)}
.fs-span-2{grid-column:span 2}
.fs-editor-layout{display:grid;grid-template-columns:minmax(220px,.75fr) minmax(0,2fr);gap:13px;align-items:start}
.fs-list-panel{position:sticky;top:12px}
.fs-list-item{display:flex;align-items:center;gap:10px;width:100%;padding:10px 8px;border-radius:8px;text-align:right}
.fs-list-item:hover,.fs-list-item.is-selected{background:var(--color-paper-2)}
.fs-list-item.is-selected{outline:1px solid color-mix(in srgb,var(--color-accent) 40%,transparent)}
.fs-list-item b,.fs-list-item small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fs-list-item b{font-size:11.5px}.fs-list-item small{font-size:9.5px;color:var(--color-muted)}
.fs-avatar{display:grid;place-items:center;width:32px;height:32px;flex:none;border-radius:9px;background:var(--color-paper-2);color:var(--color-accent);font-weight:700}
.fs-reference-preview{display:flex;align-items:center;gap:10px;margin-top:15px;padding:9px;border-radius:8px;background:var(--color-paper-2);color:var(--color-muted);font-size:10px}
.fs-reference-preview img{width:58px;height:58px;object-fit:cover;border-radius:6px}
.fs-empty{padding:20px;text-align:center;color:var(--color-muted);font-size:11px}
.fs-scenes-layout{display:grid;grid-template-columns:minmax(210px,.72fr) minmax(0,2fr);gap:13px;align-items:start}
.fs-scene-list{position:sticky;top:12px;max-height:76vh;overflow:auto}
.fs-scene-row{display:flex;align-items:center;gap:7px;padding:8px;border-radius:8px;border-bottom:1px solid var(--color-rule)}
.fs-scene-row.is-selected{background:var(--color-paper-2);outline:1px solid color-mix(in srgb,var(--color-accent) 35%,transparent)}
.fs-scene-row small,.fs-scene-row b,.fs-scene-row span{display:block}
.fs-scene-row small,.fs-scene-row span{font-size:9px;color:var(--color-muted)}
.fs-scene-row b{font-size:11px;margin:3px 0}
.fs-mini-button{width:23px;height:23px;border:1px solid var(--color-rule);border-radius:5px;color:var(--color-muted)}
.fs-shot-strip{display:flex;gap:7px;overflow-x:auto;padding-bottom:8px}
.fs-shot-chip{min-width:115px;max-width:170px;padding:8px;text-align:right;border:1px solid var(--color-rule);border-radius:7px;background:var(--color-paper-2)}
.fs-shot-chip.is-selected{border-color:var(--color-accent)}
.fs-shot-chip b,.fs-shot-chip small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fs-shot-chip b{font-size:10.5px}.fs-shot-chip small{font-size:9px;color:var(--color-muted)}
.fs-shot-editor{border-top:1px solid var(--color-rule);padding-top:16px;margin-top:12px}
.fs-prompt-actions{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:14px;flex-wrap:wrap}
.fs-issue-row{display:flex;align-items:flex-start;gap:12px;padding:12px 0;border-top:1px solid var(--color-rule)}
.fs-severity{flex:none;min-width:62px;text-align:center;font-size:10px;font-weight:700}
.fs-issue-row b{font-size:11.5px}.fs-issue-row p{font-size:10.5px;color:var(--color-muted);margin-top:2px}
.fs-all-clear{padding:14px;border-radius:8px;background:var(--color-paper-2);color:#4b9b73;font-weight:700}
.fs-number-error{color:#d06b63}.fs-number-warning{color:#ba8b42}
.fs-help{display:block;margin-top:4px}
@media(max-width:760px){
 .fs-hero{display:block;padding:17px}.fs-hero h2{font-size:20px}.fs-save{margin-top:12px}
 .fs-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}
 .fs-grid-two,.fs-act-grid{grid-template-columns:1fr}
 .fs-editor-layout,.fs-scenes-layout{grid-template-columns:1fr}
 .fs-list-panel,.fs-scene-list{position:static;max-height:none}
 .fs-form-grid{grid-template-columns:1fr}
 .fs-span-2{grid-column:span 1}
 .fs-project-heading{align-items:flex-start}.fs-duration strong{font-size:17px}
 .fs-scenes-toolbar{align-items:center}
}
</style>
