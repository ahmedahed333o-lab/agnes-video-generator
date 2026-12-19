export type Character = {
  id: string
  name: string
  role: string
  age: string
  appearance: string
  wardrobe: string
  performance: string
  voice: string
  visualPrompt: string
  referenceUrl: string
}

export type Location = {
  id: string
  name: string
  description: string
  geography: string
  lighting: string
  palette: string
  props: string
  referenceUrl: string
}

export type Shot = {
  id: string
  title: string
  durationSec: number
  shotType: string
  camera: string
  action: string
  dialogue: string
  sound: string
  imagePrompt: string
  videoPrompt: string
  characterIds: string[]
  status: 'draft' | 'approved' | 'generated'
  reviewNotes: string
}

export type Scene = {
  id: string
  order: number
  title: string
  summary: string
  emotionalBeat: string
  durationSec: number
  locationId: string
  characterIds: string[]
  continuityNotes: string
  shots: Shot[]
}

export type FilmProject = {
  id: string
  title: string
  logline: string
  language: string
  targetDurationSec: number
  aspectRatio: string
  genre: string
  theme: string
  synopsis: string
  tone: string
  visualStyle: string
  characters: Character[]
  locations: Location[]
  scenes: Scene[]
  createdAt: string
  updatedAt: string
}

export type ContinuityIssue = {
  id: string
  severity: 'error' | 'warning' | 'info'
  entity: string
  message: string
}

export function makeId(prefix: string): string {
  const random = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 11)
  return prefix + '-' + random
}

export function createEmptyProject(title = 'مشروع جديد'): FilmProject {
  const now = new Date().toISOString()
  return {
    id: makeId('project'),
    title,
    logline: '',
    language: 'العربية',
    targetDurationSec: 900,
    aspectRatio: '16:9',
    genre: 'دراما نفسية',
    theme: '',
    synopsis: '',
    tone: 'سينمائي، نفسي، متدرج، بعيد عن المبالغة',
    visualStyle: 'ألوان بنية ورمادية منخفضة التشبع، إضاءة طبيعية باردة، حركة كاميرا محسوبة، ومساحات ضيقة.',
    characters: [],
    locations: [],
    scenes: [],
    createdAt: now,
    updatedAt: now,
  }
}

export function createMetamorphosisProject(): FilmProject {
  const project = createEmptyProject('التحوّل')
  project.logline = 'في صباح يبدو عاديًا، يستيقظ غريغور سامسا ليكتشف أن جسده لم يعد جسد إنسان، بينما تبدأ أسرته في معاملته بوصفه عبئًا غريبًا.'
  project.theme = 'هل قيمة الإنسان نابعة من وجوده وذاته، أم من فائدته للآخرين؟'
  project.synopsis = 'اقتباس سينمائي حر مستوحى من رواية التحوّل لفرانز كافكا. يحافظ على جوهر الاغتراب والحب المشروط بالمنفعة، مع بناء بصري وصوتي مستقل.'
  project.genre = 'دراما نفسية / رعب وجودي / سريالية'
  project.tone = 'حميمي، خانق، متدرج، إنساني؛ لا يعتمد على الدماء أو الصدمات الرخيصة.'
  project.visualStyle = 'واقعية سينمائية قاتمة؛ درجات البني والفحمي والأخضر الباهت؛ ضوء صباح بارد؛ عدسات ومسافات ضيقة؛ كشف تدريجي للتحول.'
  project.characters = [
    {
      id: makeId('character'), name: 'غريغور سامسا', role: 'البطل', age: 'نحو 28 عامًا',
      appearance: 'جسم نحيف، وجه شاحب مرهق، شعر بني داكن، ملامح هادئة ومجهدة.',
      wardrobe: 'ملابس نوم بسيطة باهتة عند الاستيقاظ. يجب تثبيت التصميم واللون قبل توليد اللقطات.',
      performance: 'ارتباك عملي في البداية، ثم خوف وخجل ومراقبة صامتة لما يحدث حوله.',
      voice: 'أداء عربي داخلي منخفض وحميم؛ لا يُستخدم التعليق الداخلي إلا إذا اعتمده السيناريو.',
      visualPrompt: 'نفس الوجه والشعر والبنية في كل لقطة بشرية؛ بعد التحول يظهر مخلوق حشري منخفض وممدود، غلاف بني داكن إلى أسود وأطراف مفصلية، بلا وجه بشري. لا تغيّر الهيئة المعتمدة بين اللقطات.',
      referenceUrl: '',
    },
    {
      id: makeId('character'), name: 'الأم', role: 'الأم؛ صراع بين الحنان والخوف', age: '',
      appearance: 'التصميم البصري لم يُعتمد بعد.',
      wardrobe: 'يُحدد في ورقة مرجعية قبل التوليد.',
      performance: 'قلق وحنان وخوف في الوقت نفسه؛ لا تُصوّر كشخصية شريرة أحادية.',
      voice: 'أداء عربي طبيعي منخفض التوتر.',
      visualPrompt: 'ثبّت الوجه والعمر والملابس بعد اعتماد الصورة المرجعية.',
      referenceUrl: '',
    },
    {
      id: makeId('character'), name: 'الأخت', role: 'الجسر الأول بين غريغور والأسرة', age: '',
      appearance: 'التصميم البصري لم يُعتمد بعد.',
      wardrobe: 'يُحدد في ورقة مرجعية قبل التوليد.',
      performance: 'تبدأ بالعناية العملية ثم يتصاعد الصراع والإرهاق.',
      voice: 'أداء عربي واقعي ومتدرج.',
      visualPrompt: 'ثبّت الوجه والعمر والملابس بعد اعتماد الصورة المرجعية.',
      referenceUrl: '',
    },
    {
      id: makeId('character'), name: 'الأب', role: 'السلطة والضغط المالي والرفض الدفاعي', age: '',
      appearance: 'التصميم البصري لم يُعتمد بعد.',
      wardrobe: 'يُحدد في ورقة مرجعية قبل التوليد.',
      performance: 'متحكم وصلب، يتدرج نحو القسوة دون كاريكاتير.',
      voice: 'أداء عربي مقتصد وحازم.',
      visualPrompt: 'ثبّت الوجه والعمر والملابس بعد اعتماد الصورة المرجعية.',
      referenceUrl: '',
    },
  ]
  project.locations = [
    {
      id: makeId('location'), name: 'غرفة غريغور', description: 'الموقع المحوري؛ غرفة نوم ضيقة تتحول إلى مساحة عزلة.',
      geography: 'يجب اعتماد صورة تخطيطية واحدة لمواضع السرير والباب والنافذة والأثاث. لا تعكس اتجاه الغرفة بين اللقطات.',
      lighting: 'ضوء صباح باهت من النافذة؛ يصبح أبرد وأكثر حجبًا مع تصاعد العزلة.',
      palette: 'بني باهت، رمادي، أخضر منخفض التشبع.',
      props: 'غطاء السرير، ساعة منبّه، مقبض الباب، حقيبة العمل، صورة عائلية (تُثبت مواضعها).',
      referenceUrl: '',
    },
    {
      id: makeId('location'), name: 'الممر والصالة', description: 'المساحة العائلية خارج غرفة غريغور.',
      geography: 'التصميم والاتصال بين الممر والغرف يحتاجان إلى مرجع مكاني معتمد.',
      lighting: 'إضاءة منزلية طبيعية متسقة مع زمن المشهد.',
      palette: 'ألوان منزلية خافتة؛ دفء أقل كلما تدهورت العلاقة.',
      props: 'الأثاث والأبواب والإكسسوارات تُثبت بعد تصميم الموقع.',
      referenceUrl: '',
    },
  ]
  const beats = [
    ['صباح غير طبيعي', 'يبدأ اليوم بتفاصيل منزلية عادية، لكن صوت الحركة تحت الغطاء يزرع الشك.', 'غموض وارتباك'],
    ['الجسد لا يستجيب', 'يحاول غريغور النهوض والتصرف كالمعتاد؛ نرى أثر التحول دون كشفه.', 'عجز متصاعد'],
    ['العمل قبل الإنسان', 'الوقت والالتزام الوظيفي يضغطان على غريغور رغم حالته.', 'قلق واختناق'],
    ['خلف الباب', 'تتجمع الأسرة خارج الغرفة، ويصبح الباب حدًا بين عالمين.', 'خوف جماعي'],
    ['أول دليل', 'تظهر لمحة جزئية من طرف أو غلاف غير مألوف ثم تختفي.', 'صدمة مكبوتة'],
    ['محاولة الرعاية', 'تحاول الأخت فهم احتياجات غريغور وتنظيم الغرفة.', 'تعاطف حذر'],
    ['البيت يتغير', 'تتبدل روتينات الأسرة وتظهر تبعات الاعتماد المالي.', 'ضغط واستياء'],
    ['الكشف المتدرج', 'يتضح شكل الجسد غير البشري أكثر، مع الحفاظ على الغموض النفسي.', 'اغتراب'],
    ['انكسار التواصل', 'تتعثر محاولات الفهم؛ يصبح صوت غريغور غير مفهوم للآخرين.', 'وحدة'],
    ['الرفض', 'تصل الأسرة إلى نقطة لا تستطيع فيها مواصلة التعايش مع الوضع.', 'توتر وقسوة'],
    ['الاختفاء', 'ينسحب غريغور من مركز الحياة المنزلية؛ النهاية تُبنى بهدوء لا باستعراض.', 'خمود وحزن'],
    ['ما بعد الصمت', 'تستمر الحياة خارج الغرفة، ويترك المشهد الأخير السؤال الأخلاقي مفتوحًا.', 'فراغ وتأمل'],
  ]
  project.scenes = beats.map((beat, index) => ({
    id: makeId('scene'),
    order: index + 1,
    title: beat[0],
    summary: beat[1],
    emotionalBeat: beat[2],
    durationSec: 75,
    locationId: project.locations[0].id,
    characterIds: index < 4 ? [project.characters[0].id, project.characters[1].id, project.characters[3].id] : project.characters.map((c) => c.id),
    continuityNotes: 'حافظ على اتجاه الغرفة ومواقع الباب والنافذة والسرير. اكشف التحول تدريجيًا دون تغيير تصميم المخلوق.',
    shots: [],
  }))
  return project
}

export function totalSceneDuration(project: FilmProject): number {
  return project.scenes.reduce((total, scene) => total + Math.max(0, Number(scene.durationSec) || 0), 0)
}

export function totalShotDuration(project: FilmProject): number {
  return project.scenes.reduce(
    (total, scene) => total + scene.shots.reduce((sum, shot) => sum + Math.max(0, Number(shot.durationSec) || 0), 0),
    0,
  )
}

export function buildShotPrompt(project: FilmProject, scene: Scene, shot: Shot): string {
  const selectedCharacters = project.characters.filter((character) => shot.characterIds.includes(character.id))
  const location = project.locations.find((item) => item.id === scene.locationId)
  const lines = [
    'PROJECT STYLE: ' + project.visualStyle,
    'PROJECT TONE: ' + project.tone,
    'SCENE: ' + scene.title + ' — ' + scene.summary,
    'EMOTIONAL BEAT: ' + scene.emotionalBeat,
    'LOCATION: ' + (location ? location.name + '. ' + location.description + ' Spatial rules: ' + location.geography : 'Location not defined'),
    'LOCATION LIGHTING: ' + (location?.lighting || ''),
    'LOCATION PALETTE / PROPS: ' + [location?.palette, location?.props].filter(Boolean).join(' / '),
    'CHARACTER CONTINUITY: ' + selectedCharacters.map((c) => c.name + ': ' + [c.appearance, c.wardrobe, c.visualPrompt].filter(Boolean).join(' ')).join(' | '),
    'SHOT TYPE: ' + shot.shotType,
    'CAMERA: ' + shot.camera,
    'ACTION: ' + shot.action,
    'DIALOGUE: ' + shot.dialogue,
    'SOUND: ' + shot.sound,
    'CONTINUITY NOTES: ' + [scene.continuityNotes, shot.reviewNotes].filter(Boolean).join(' '),
    'IMAGE PROMPT: ' + shot.imagePrompt,
    'VIDEO PROMPT: ' + shot.videoPrompt,
    'Duration target: ' + shot.durationSec + ' seconds. Aspect ratio: ' + project.aspectRatio + '. Language: ' + project.language + '.',
    'Do not alter established character identity, wardrobe, location geography, props, creature anatomy, lighting continuity or screen direction. No unrequested text, logos or watermarks.',
  ]
  return lines.filter((line) => !line.endsWith(': ') && !line.endsWith(': undefined')).join('\n')
}

export function inspectContinuity(project: FilmProject): ContinuityIssue[] {
  const issues: ContinuityIssue[] = []
  const add = (id: string, severity: ContinuityIssue['severity'], entity: string, message: string) =>
    issues.push({ id, severity, entity, message })

  if (!project.title.trim()) add('project-title', 'error', 'المشروع', 'اسم المشروع مطلوب.')
  if (!project.theme.trim()) add('project-theme', 'warning', 'القصة', 'لم تُحدّد الفكرة أو السؤال الدرامي المركزي.')
  if (!project.visualStyle.trim()) add('visual-style', 'warning', 'الهوية البصرية', 'أضف وصفًا بصريًا ثابتًا للمشروع.')

  const characterIds = new Set(project.characters.map((c) => c.id))
  const locationIds = new Set(project.locations.map((l) => l.id))
  const orders = project.scenes.map((s) => s.order)
  if (new Set(orders).size !== orders.length) add('duplicate-orders', 'error', 'ترتيب المشاهد', 'هناك مشاهد لها رقم ترتيب مكرر.')

  for (const character of project.characters) {
    if (!character.appearance.trim()) add('character-appearance-' + character.id, 'warning', character.name, 'الوصف الجسدي غير مكتمل؛ ثبّت المظهر قبل إنشاء مرجع بصري.')
    if (!character.wardrobe.trim()) add('character-wardrobe-' + character.id, 'warning', character.name, 'الملابس غير محددة؛ قد تتغير بين اللقطات.')
    if (!character.referenceUrl.trim()) add('character-reference-' + character.id, 'info', character.name, 'لا يوجد رابط مرجعي بصري محفوظ بعد.')
  }

  for (const scene of project.scenes) {
    if (!locationIds.has(scene.locationId)) add('scene-location-' + scene.id, 'error', scene.title, 'الموقع المرتبط بالمشهد غير موجود.')
    for (const characterId of scene.characterIds) {
      if (!characterIds.has(characterId)) add('scene-character-' + scene.id + '-' + characterId, 'error', scene.title, 'المشهد مرتبط بشخصية محذوفة أو غير موجودة.')
    }
    for (const shot of scene.shots) {
      if (!shot.durationSec || shot.durationSec <= 0) add('shot-duration-' + shot.id, 'error', shot.title, 'مدة اللقطة يجب أن تكون أكبر من صفر.')
      if (shot.durationSec > 12) add('shot-long-' + shot.id, 'warning', shot.title, 'المدة تتجاوز 12 ثانية؛ تحقق من حدود نموذج الفيديو المختار أو قسّم اللقطة.')
      if (!shot.videoPrompt.trim()) add('shot-video-prompt-' + shot.id, 'warning', shot.title, 'برومبت الفيديو فارغ؛ لا ترسل اللقطة للتوليد بعد.')
      for (const characterId of shot.characterIds) {
        if (!characterIds.has(characterId)) add('shot-character-' + shot.id + '-' + characterId, 'error', shot.title, 'اللقطة مرتبطة بشخصية غير موجودة.')
      }
    }
  }

  const actual = totalSceneDuration(project)
  if (actual !== project.targetDurationSec) {
    add('runtime-mismatch', 'warning', 'مدة الفيلم', 'مجموع مدد المشاهد ' + actual + ' ثانية، بينما الهدف ' + project.targetDurationSec + ' ثانية.')
  }
  if (project.scenes.length === 0) add('no-scenes', 'warning', 'المشاهد', 'لم تتم إضافة أي مشاهد بعد.')
  if (project.scenes.some((scene) => scene.shots.length === 0)) {
    add('scenes-without-shots', 'info', 'تغطية المشاهد', 'بعض المشاهد لا تحتوي على لقطات مفصلة حتى الآن.')
  }
  return issues
}
