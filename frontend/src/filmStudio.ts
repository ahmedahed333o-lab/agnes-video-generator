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
  storyboardVersion?: number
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

type SeedShot = {
  title: string
  shotType: string
  camera: string
  action: string
  dialogue: string
  sound: string
  cast: string[]
}

const METAMORPHOSIS_SHOT_DURATIONS = [10, 10, 10, 9, 9, 9, 9, 9]

const seedShot = (
  title: string,
  shotType: string,
  camera: string,
  action: string,
  cast: string[],
  dialogue = '',
  sound = 'صوت المكان الطبيعي مع تصميم صوتي واقعي مقتصد.',
): SeedShot => ({ title, shotType, camera, action, dialogue, sound, cast })

const METAMORPHOSIS_SHOT_PLANS: SeedShot[][] = [
  // 01 — صباح غير طبيعي: لا نكشف تشريح غريغور؛ الغطاء والظلال يحفظان الغموض.
  [
    seedShot('البيت قبل الاستيقاظ', 'لقطة عامة', 'دفع بطيء نحو نافذة مضاءة بخفوت', 'واجهة بناية سكنية هادئة قبيل الصباح، نافذة غرفة غريغور مضاءة بضوء بارد، ولا حركة في الشارع.', [], '', 'هواء فجر بعيد، عصفور منفرد، ثم صمت.'),
    seedShot('الساعة والمنبّه', 'لقطة تفصيلية', 'ثبات مع اقتراب طفيف', 'ساعة منبّه ميكانيكية على الطاولة تشير إلى وقت الاستيقاظ، بجوار حقيبة العمل وأوراق مرتبة بعناية.', [], '', 'دقات الساعة وتكتكة المنبّه قبل رنينه.'),
    seedShot('العينان تفتحان', 'لقطة قريبة', 'اقتراب بطيء إلى العينين', 'غريغور يفتح عينيه بتعب وينظر إلى السقف دون أن يرفع رأسه، وجهه الشاحب وشعره البني الداكن ثابتان كما في المرجع.', ['غريغور سامسا'], '', 'رنين المنبّه يخفت تدريجيًا مع صوت تنفس متقطع.'),
    seedShot('حركة تحت الغطاء', 'لقطة متوسطة', 'كاميرا ثابتة عند مستوى السرير', 'غطاء السرير يتحرك حركة صغيرة غير منتظمة من أسفله، كأن شيئًا يحاول تغيير موضعه، من دون ظهور أي طرف أو جزء من الجسد.', ['غريغور سامسا'], '', 'احتكاك قماش خافت، حركة غير مفهومة تحت الغطاء.'),
    seedShot('اليد تتردد', 'لقطة تفصيلية', 'تركيز على اليد وحافة الغطاء', 'يد غريغور البشرية تمسك حافة الغطاء ثم تتوقف، كأنه تراجع عن كشف ما يشعر به.', ['غريغور سامسا'], '', 'شدّ القماش واحتكاك الأصابع بالملاءة.'),
    seedShot('السقف المألوف', 'منظور الشخصية', 'زاوية علوية ثابتة', 'منظور غريغور إلى سقف غرفته وشق صغير في الطلاء؛ كل شيء مألوف بينما صوت حركته تحت الغطاء غير مألوف.', ['غريغور سامسا'], '', 'طنين منزلي بعيد ودقات الساعة.'),
    seedShot('محاولة الالتفاف', 'لقطة متوسطة', 'حركة جانبية بطيئة بمحاذاة السرير', 'يحاول غريغور الالتفاف على جانبه، فيرتفع الغطاء ثم يهبط بطريقة غير متوازنة، وتظل هيئة الجسد محجوبة بالكامل.', ['غريغور سامسا'], '', 'خشخشة ملاءة واحتكاك المرتبة بالأرضية.'),
    seedShot('أقدام في الممر', 'لقطة عامة', 'ثبات على الباب المغلق', 'الباب الخشبي لغرفة غريغور يملأ الكادر، وظل شخص يمر في الممر خارج الغرفة.', ['غريغور سامسا'], 'الأم من الخارج: غريغور؟ حان وقت الاستيقاظ.', 'خطوات منزلية بعيدة وصوت مقبض باب مجاور.'),
  ],
  // 02 — الجسد لا يستجيب: مزيد من الإحساس بالعجز دون كشف مبكر.
  [
    seedShot('الكتف لا يتحرك', 'لقطة قريبة', 'اقتراب بطيء من الكتف تحت الثوب', 'غريغور يحاول رفع كتفه تحت الغطاء لكن الحركة تأتي متأخرة ومجزأة، ولا نرى شكل الجسد كاملًا.', ['غريغور سامسا'], '', 'قماش مشدود ونفس مكتوم.'),
    seedShot('حافة السرير', 'لقطة تفصيلية', 'زاوية منخفضة عند إطار السرير', 'اهتزاز خفيف في إطار السرير بينما يحاول غريغور دفع نفسه إلى الحافة.', ['غريغور سامسا'], '', 'صرير خشب خافت واحتكاك متقطع.'),
    seedShot('انعكاس غير واضح', 'لقطة قريبة', 'تركيز انتقائي على المرآة', 'انعكاس مضطرب لظل غريغور في مرآة صغيرة؛ لا تظهر ملامح أو أطراف يمكن تحديدها.', ['غريغور سامسا'], '', 'رنين خافت للزجاج وهدوء ثقيل.'),
    seedShot('الساعة تواصل السير', 'لقطة تفصيلية', 'ثبات صارم على عقرب الثواني', 'عقرب الثواني يواصل حركته بينما يبقى غريغور عالقًا في وضع غير مريح خارج نطاق التركيز.', [], '', 'تكتكة الساعة تصبح أوضح من أي صوت آخر.'),
    seedShot('القدم خارج الغطاء', 'لقطة تفصيلية', 'تأطير ضيق عند أسفل السرير', 'حافة الغطاء تنزاح قليلًا ويظهر جزء غير واضح من طرف يتحرك ثم يختفي فورًا، بلا كشف تشريحي.', ['غريغور سامسا'], '', 'احتكاك سريع بالقماش ثم توقف مفاجئ.'),
    seedShot('محاولة الجلوس', 'لقطة متوسطة', 'ميل كاميرا طفيف مع حركة الجسد', 'يحاول غريغور الجلوس، لكن مركز ثقله يختل فيسقط على الوسادة، ولا يظهر إلا وجهه ويداه.', ['غريغور سامسا'], '', 'ارتطام خفيف بالوسادة وزفير حاد.'),
    seedShot('الصوت لا يخرج', 'لقطة قريبة', 'ثبات على الفم والعينين', 'يفتح غريغور فمه محاولًا مناداة أمه، لكن صوته يخرج متكسرًا وغير مفهوم.', ['غريغور سامسا'], 'غريغور: أنا... قادم.', 'صوت بشري متقطع تحته خشونة غير مألوفة.'),
    seedShot('الأم تنتظر', 'لقطة متوسطة', 'كاميرا خلف كتف الأم باتجاه الباب', 'الأم تقف في الممر بملابس منزلية بسيطة، تنتظر ردًا من خلف الباب المغلق.', ['الأم'], 'الأم: هل أنت مريض؟', 'صمت بين الطرقات الخفيفة على الباب.'),
  ],
  // 03 — العمل قبل الإنسان: ضغط الوظيفة حاضر خارج الغرفة.
  [
    seedShot('حقيبة العمل', 'لقطة تفصيلية', 'اقتراب بطيء من الحقيبة', 'حقيبة العمل موضوعة قرب الباب، وبجوارها أوراق ومواعيد سفر، رمز لحياة غريغور السابقة.', [], '', 'ورق يتحرك مع هواء الغرفة ودقات الساعة.'),
    seedShot('الوقت يضيق', 'لقطة تفصيلية', 'قطع بصري إلى الساعة', 'عقرب الساعة يتجاوز موعدًا كان غريغور يحرص على عدم تجاوزه.', [], '', 'تكتكة أسرع في المزيج الصوتي دون تغيير سرعة الساعة بصريًا.'),
    seedShot('غريغور يحسب الوقت', 'لقطة قريبة', 'حركة بطيئة من العين إلى الساعة', 'عين غريغور تنتقل بين الساعة والباب، يحاول التفكير في موعد العمل رغم خوفه.', ['غريغور سامسا'], '', 'تنفس قصير وهدير منخفض خافت.'),
    seedShot('الأب عند الممر', 'لقطة متوسطة', 'تكوين ثابت مع الباب في المقدمة', 'الأب يقف خارج الغرفة وينظر إلى الساعة بصرامة، بينما يبقى الباب حاجزًا بصريًا بينه وبين غريغور.', ['الأب'], 'الأب: ستفوتك الرحلة.', 'خطوات الأب الثقيلة وصرير الأرضية.'),
    seedShot('الرد المتعثر', 'لقطة قريبة', 'تأطير محكم على الوجه', 'يحاول غريغور شرح أنه لا يستطيع النهوض، لكن الكلمات تتحول إلى أصوات غير واضحة.', ['غريغور سامسا'], 'غريغور: أحتاج... دقيقة.', 'صوت متلعثم ومكتوم خلف الباب.'),
    seedShot('الأم تقترب', 'لقطة متوسطة', 'تتبع ناعم من خلف الأم', 'الأم تقترب من الباب وتضع يدها عليه بحذر، مترددة بين القلق والالتزام بروتين الصباح.', ['الأم'], 'الأم: افتح لنا، لن نغضب.', 'لمسة يد على الخشب وصمت.'),
    seedShot('الحقيبة في المقدمة', 'لقطة عامة داخل الغرفة', 'عمق ميدان يترك غريغور بالخلف', 'حقيبة العمل في مقدمة الكادر وغريغور الممدد في عمق الغرفة، كأن الوظيفة أصبحت أقرب للأسرة من صاحبها.', ['غريغور سامسا'], '', 'دقات الساعة وخطوة واحدة في الممر.'),
    seedShot('الطرق الأخير', 'لقطة تفصيلية', 'ثبات على قبضة الأب', 'يد الأب تطرق الباب ثلاث مرات بإيقاع صارم ثم تنتظر.', ['الأب'], 'الأب: افتح الباب الآن.', 'ثلاث طرقات واضحة تتردد في الممر.'),
  ],
  // 04 — خلف الباب: الأسرة تسمع ما لا تستطيع فهمه.
  [
    seedShot('اجتماع الأسرة', 'لقطة عامة', 'تكوين ثابت في الممر', 'الأم والأب والأخت يقفون أمام باب غريغور، لكل منهم مسافة مختلفة عن الباب تعكس خوفه.', ['الأم', 'الأب', 'الأخت'], '', 'أنفاس متوترة وهدوء منزلي مكتوم.'),
    seedShot('الأخت تقترب', 'لقطة متوسطة', 'اقتراب من مستوى نظر الأخت', 'الأخت تقترب من الباب وتضع أذنها عليه محاولة سماع أخيها.', ['الأخت'], 'الأخت: غريغور، هل تسمعني؟', 'احتكاك خفيف بالأذن والباب.'),
    seedShot('صوت من الداخل', 'لقطة قريبة على الباب', 'ثبات على شق أسفل الباب', 'ظل يتحرك خلف الباب، ويتبعه صوت غريغور المتكسر دون ظهور جسده.', ['غريغور سامسا'], 'غريغور: أنا بخير... لا تفتحوا.', 'صوت أجش خلف الخشب واهتزاز طفيف للمقبض.'),
    seedShot('الأب يمنع الاقتراب', 'لقطة متوسطة', 'حركة قصيرة باتجاه الأب', 'الأب يرفع يده ليمنع الأخت من لمس المقبض، ويقف بين الباب وبقية الأسرة.', ['الأب', 'الأخت'], 'الأب: ابتعدي قليلًا.', 'احتكاك ملابس وخطوة حاسمة.'),
    seedShot('الأم تسمع', 'لقطة قريبة', 'ثبات على وجه الأم', 'الأم تحاول التعرف على صوت ابنها، وتظهر في وجهها حيرة ممزوجة بالشفقة.', ['الأم'], '', 'صوت غريغور بعيد يتلاشى.'),
    seedShot('المقبض يتحرك', 'لقطة تفصيلية', 'اقتراب بطيء من المقبض', 'مقبض الباب يتحرك من الداخل حركة مترددة ثم يعود إلى موضعه.', ['غريغور سامسا'], '', 'معدن المقبض يصدر طقة قصيرة.'),
    seedShot('الظل يتراجع', 'لقطة منخفضة', 'تأطير على الضوء تحت الباب', 'الظل الذي كان يقترب من الباب ينسحب ببطء إلى عمق الغرفة.', ['غريغور سامسا'], '', 'احتكاك على الأرضية يتوقف.'),
    seedShot('قرار فتح الباب', 'لقطة متوسطة', 'دفع بطيء نحو يد الأب', 'الأب يمد يده إلى المفتاح بينما تتراجع الأم والأخت نصف خطوة.', ['الأب', 'الأم', 'الأخت'], 'الأم: تمهل.', 'صوت مفتاح يلامس القفل.'),
  ],
  // 05 — أول دليل: لمحة من الطرف والغلاف فقط.
  [
    seedShot('الشق الأول', 'لقطة تفصيلية', 'تقدم بطيء مع الباب', 'الباب ينفتح مقدارًا ضئيلًا، ويظهر في الظلام جزء من أرضية الغرفة لا الجسد.', ['الأب'], '', 'صرير باب بطيء وطويل.'),
    seedShot('طرف مفصلي', 'لقطة تفصيلية', 'قطع خاطف إلى أسفل الإطار', 'طرف مفصلي داكن يمر في أسفل الكادر ثم يختفي خلف حافة السرير؛ لا نكشف الجسم كله.', ['غريغور سامسا'], '', 'خدش قصير على الخشب.'),
    seedShot('الأم تتجمد', 'لقطة قريبة', 'ثبات على وجه الأم', 'الأم ترى اللمحة من زاوية الباب فتتوقف حركتها، وعيناها تبحثان عن تفسير.', ['الأم'], '', 'انقطاع الأصوات المنزلية لحظة قصيرة.'),
    seedShot('الأخت لا تصدق', 'لقطة قريبة', 'اقتراب طفيف من الأخت', 'الأخت تنظر من خلف كتف الأب، مترددة بين الفضول والخوف.', ['الأخت'], 'الأخت: ما هذا؟', 'شهقة منخفضة لا تتحول إلى صراخ.'),
    seedShot('الغلاف خلف السرير', 'لقطة جزئية', 'زاوية أرضية محجوبة بإطار السرير', 'ملمس غلاف صلب بني داكن يلمع للحظة في الضوء ثم تختفي تفاصيله خلف السرير.', ['غريغور سامسا'], '', 'احتكاك قشرة صلبة بالأرض.'),
    seedShot('الأب يغلق المسافة', 'لقطة متوسطة', 'كاميرا محمولة هادئة تتراجع', 'الأب يخطو إلى الأمام ليحجب الرؤية عن الأم والأخت، ويحاول السيطرة على الموقف.', ['الأب'], 'الأب: إلى الخلف.', 'خطوة ثقيلة واصطدام خفيف بالأثاث.'),
    seedShot('التراجع إلى الظلام', 'لقطة عامة', 'ثبات عميق داخل الغرفة', 'الكتلة الحشرية غير المكتملة تتراجع إلى منطقة ظل بين السرير والجدار، من دون كشف كامل للرأس أو الجسم.', ['غريغور سامسا'], '', 'حركة أطراف متسارعة ثم سكون.'),
    seedShot('الباب يغلق', 'لقطة تفصيلية', 'ثبات على الباب بعد الإغلاق', 'الباب يعود إلى الإغلاق ببطء، ويُترك شريط ضوء ضيق تحت حافته.', ['الأب', 'الأم', 'الأخت'], '', 'صوت انغلاق مكتوم ومفتاح يدور.'),
  ],
  // 06 — محاولة الرعاية: الأخت تتعامل معه كأخ قبل أن تفهمه.
  [
    seedShot('صينية الطعام', 'لقطة تفصيلية', 'اقتراب من صينية بسيطة', 'الأخت تضع صينية صغيرة عليها خبز ووعاء حليب قرب باب الغرفة.', ['الأخت'], '', 'صوت طبق ووعاء خزفي على الأرض.'),
    seedShot('الباب يفتح قليلًا', 'لقطة متوسطة', 'ثبات من داخل الغرفة باتجاه الممر', 'الأخت تفتح الباب بحذر وتدخل يدها بالصينية دون أن تدخل بجسدها كاملًا.', ['الأخت'], 'الأخت: أحضرت لك شيئًا.', 'مفصلات الباب وصوت الصحن.'),
    seedShot('الظل يراقب', 'لقطة من منظور الشخصية', 'كاميرا منخفضة خلف الأثاث', 'من خلف السرير نرى ظل الأخت يتحرك، بينما يظل غريغور مختبئًا.', ['غريغور سامسا', 'الأخت'], '', 'حركة خطوات حذرة.'),
    seedShot('الطعام لا يُلمس', 'لقطة تفصيلية', 'ثبات طويل على الصينية', 'الطعام يبقى كما هو، ووعاء الحليب يعكس ضوء النافذة دون أن يقترب منه أحد.', [], '', 'ساعة الغرفة وصوت بعيد من المطبخ.'),
    seedShot('الأخت تلاحظ', 'لقطة قريبة', 'تركيز على عيني الأخت', 'الأخت تلاحظ أن الطعام لم يُمس، فتتغير ملامحها من الارتياح إلى القلق.', ['الأخت'], 'الأخت: ربما لا يناسبك هذا.', 'تنفس خافت واحتكاك الصينية.'),
    seedShot('استبدال الطعام', 'لقطة تفصيلية', 'حركة متابعة قصيرة لليد', 'الأخت تستبدل الطعام بحبات فاكهة وبقايا طعام باردة، ثم تترك مساحة خالية قرب الحائط.', ['الأخت'], '', 'صوت ورق وطبق خفيف.'),
    seedShot('اقتراب حذر', 'لقطة منخفضة', 'حركة بطيئة بمحاذاة الأرض', 'غريغور يقترب من الطعام من الظل، لكن جسمه يظل محجوبًا بحافة الأثاث.', ['غريغور سامسا'], '', 'حركة أطراف لينة وملامسة أرضية.'),
    seedShot('الأخت تغلق الباب بهدوء', 'لقطة متوسطة', 'تراجع بطيء باتجاه الممر', 'الأخت تترك الباب مواربًا للحظة، تنظر إلى الغرفة ثم تغلقه دون صوت قوي.', ['الأخت'], '', 'مقبض الباب يدور بهدوء.'),
  ],
  // 07 — البيت يتغير: تتبدل أدوار الأسرة وتضيق مساحة غريغور.
  [
    seedShot('مائدة أقل دفئًا', 'لقطة عامة', 'ثبات متناظر على المائدة', 'الأسرة تجلس حول مائدة الإفطار بصمت، ومقعد غريغور خالٍ في طرف التكوين.', ['الأم', 'الأب', 'الأخت'], '', 'ملاعق وأطباق قليلة الكلام.'),
    seedShot('حسابات الأب', 'لقطة تفصيلية', 'اقتراب على دفتر الحسابات', 'الأب يراجع دفترًا وأوراقًا مالية، يضغط القلم بقوة ويغلق الدفتر.', ['الأب'], '', 'قلم على الورق ثم غلق الدفتر.'),
    seedShot('الأم تخيط', 'لقطة متوسطة', 'حركة جانبية بطيئة', 'الأم تخيط قطعة قماش قرب النافذة، وتبدو متعبة من قلة النوم.', ['الأم'], '', 'صوت إبرة وخيط وهدير شارع بعيد.'),
    seedShot('الأخت تعمل', 'لقطة متوسطة', 'تتبع هادئ لحركة اليدين', 'الأخت ترتب أشياء العمل وتغلق حقيبة صغيرة قبل مغادرة المنزل.', ['الأخت'], '', 'سحاب حقيبة وخطوات مستعجلة.'),
    seedShot('إخلاء الأثاث', 'لقطة عامة داخل الغرفة', 'تراجع ثابت من زاوية السرير', 'الأخت تبدأ بنقل كرسي وطاولة صغيرة من غرفة غريغور لتوسيع مساحة الحركة.', ['الأخت'], 'الأخت: سأجعل لك مساحة أكبر.', 'احتكاك أرجل الكرسي بالأرض.'),
    seedShot('الأم تتردد', 'لقطة قريبة', 'ثبات على وجه الأم ثم انتقال للنظر', 'الأم تلمس إطار صورة عائلية وتتردد قبل نقلها من الجدار.', ['الأم'], 'الأم: اتركي له شيئًا من غرفته.', 'صوت إطار يلامس الجدار.'),
    seedShot('غريغور يراقب', 'لقطة من منظور الشخصية', 'كاميرا منخفضة خلف حافة السرير', 'غريغور يراقب الأثاث يغادر الغرفة، ويثبت نظره على الصورة العائلية التي بقيت معلقة.', ['غريغور سامسا'], '', 'صوت الأثاث يبتعد مع صدى الغرفة الفارغة.'),
    seedShot('الغرفة تصبح أوسع وأبرد', 'لقطة عامة', 'دفع بطيء نحو منتصف الغرفة', 'الغرفة بعد نقل بعض الأثاث تبدو أوسع لكنها أكثر فراغًا وبرودة، والسرير ثابت في مكانه.', [], '', 'صدى خفيف وخلو من الأصوات البشرية.'),
  ],
  // 08 — الكشف المتدرج: أول رؤية كاملة للمخلوق، بنفس التصميم في كل اللقطات.
  [
    seedShot('الخروج من الظل', 'لقطة متوسطة منخفضة', 'تتبع بطيء على مستوى الأرض', 'غريغور يخرج تدريجيًا من تحت السرير، ويظهر جسمه الحشري المنخفض والممدود وغلافه البني الداكن.', ['غريغور سامسا'], '', 'احتكاك أطراف مفصلية بالأرض.'),
    seedShot('الغلاف الصلب', 'لقطة تفصيلية', 'حركة بطيئة على سطح الغلاف', 'ضوء النافذة يمر على سطح الغلاف الصلب الداكن، مع الحفاظ على لونه وشكله المعتمدين.', ['غريغور سامسا'], '', 'حركة قشرية خافتة ونفس متوتر.'),
    seedShot('الأطراف على الأرض', 'لقطة تفصيلية', 'زاوية جانبية ثابتة منخفضة', 'الأطراف المفصلية تتحرك بحذر على الأرض، بعددها وشكلها الثابتين وفق مرجع المخلوق.', ['غريغور سامسا'], '', 'نقرات خفيفة متباعدة على الخشب.'),
    seedShot('الأخت ترى الجسد', 'لقطة قريبة', 'انتقال تركيز من الباب إلى الوجه', 'الأخت تفتح الباب وترى غريغور خارج مخبئه لأول مرة بوضوح نسبي، فتتوقف عند العتبة.', ['الأخت', 'غريغور سامسا'], 'الأخت: غريغور...', 'صوت فتح الباب ثم صمت تام.'),
    seedShot('الأم تتراجع', 'لقطة متوسطة', 'كاميرا ثابتة خلف الأخت', 'الأم تظهر خلف الأخت وتتراجع خطوة عندما ترى الشكل الحشري، دون مبالغة أو سقوط مسرحي.', ['الأم', 'الأخت', 'غريغور سامسا'], '', 'خطوة إلى الخلف وارتطام خفيف بالحائط.'),
    seedShot('غريغور يختبئ جزئيًا', 'لقطة عامة', 'تراجع بطيء باتجاه السرير', 'غريغور ينخفض قرب السرير محاولًا تقليل ظهوره، مع بقاء silhouette المخلوق ثابتًا.', ['غريغور سامسا'], '', 'احتكاك أطراف بالخشب ثم سكون.'),
    seedShot('الأب عند العتبة', 'لقطة متوسطة', 'زاوية منخفضة باتجاه الباب', 'الأب يقف في العتبة ويملأ مساحة الباب بجسده، بينما يبقى غريغور في عمق الغرفة.', ['الأب', 'غريغور سامسا'], 'الأب: لا تقتربي.', 'خطوة ثقيلة وصوت الباب.'),
    seedShot('المخلوق في إطار الغرفة', 'لقطة عامة', 'ثبات واسع مع ضوء خلفي', 'تظهر هيئة غريغور الحشرية كاملة للمرة الأولى داخل حدود الغرفة، ممدودة ومنخفضة وغلافها داكن، بلا وجه بشري.', ['غريغور سامسا'], '', 'صمت عميق مع اهتزاز خافت في الأثاث.'),
  ],
  // 09 — انكسار التواصل: الأسرة لا تسمع إلا أصواتًا، وغريغور يرى ما لا يستطيع بلوغه.
  [
    seedShot('حديث خلف الجدار', 'لقطة ثابتة', 'تكوين يفصل الباب عن المائدة', 'الأسرة تتحدث في الصالة بصوت منخفض، والباب المغلق يحتل جانب الكادر كحاجز دائم.', ['الأم', 'الأب', 'الأخت'], '', 'حديث مكتوم لا تُفهم منه إلا نبرات القلق.'),
    seedShot('محاولة الكلام', 'لقطة قريبة', 'اقتراب بطيء على غريغور', 'غريغور يحاول إصدار كلمات مفهومة، لكن صوته يخرج خشنًا متقطعًا، ويظل الجسد الحشري ثابتًا.', ['غريغور سامسا'], 'غريغور: أنا هنا...', 'صوت خشن يتكسر في منتصف العبارة.'),
    seedShot('الأخت لا تفهم', 'لقطة قريبة', 'ثبات على ملامح الأخت', 'الأخت تميل برأسها محاولة فهم الصوت ثم تتراجع بعجز.', ['الأخت'], 'الأخت: لا أفهمك.', 'صمت قصير بعد الجملة.'),
    seedShot('الصورة العائلية', 'لقطة تفصيلية', 'اقتراب بطيء من الصورة', 'غريغور ينظر من الأرض إلى صورة العائلة الباقية على الجدار، والانعكاس يغطي جزءًا من الوجوه.', ['غريغور سامسا'], '', 'خشخشة إطار خفيفة مع صوت الساعة.'),
    seedShot('الأم خلف الباب', 'لقطة متوسطة', 'كاميرا من داخل الغرفة نحو الباب', 'الأم تضع يدها على الباب من الخارج، لكنها لا تفتحه، بينما يبقى غريغور بعيدًا عن العتبة.', ['الأم', 'غريغور سامسا'], 'الأم: ليتني أستطيع مساعدتك.', 'لمسة على الخشب وأنفاس مترددة.'),
    seedShot('الأب يقطع الحديث', 'لقطة متوسطة', 'حركة قصيرة نحو الأب', 'الأب ينهي الحديث بإشارة حاسمة ويطلب من الجميع الابتعاد عن الغرفة.', ['الأب', 'الأم', 'الأخت'], 'الأب: لا فائدة من الوقوف هنا.', 'كرسي يتحرك وخطوات مبتعدة.'),
    seedShot('وحدة في الزاوية', 'لقطة عامة', 'ثبات طويل مع مساحة فارغة', 'غريغور يبقى في زاوية الغرفة بعيدًا عن السرير والصورة، محاطًا بمساحة فارغة.', ['غريغور سامسا'], '', 'هواء نافذة بعيد واحتكاك خافت.'),
    seedShot('الباب بلا صوت', 'لقطة تفصيلية', 'ثبات على مقبض الباب', 'مقبض الباب ثابت ولا يلمسه أحد، والضوء تحت الباب ينحسر مع مرور الوقت.', [], '', 'تكتكة ساعة وحدها.'),
  ],
  // 10 — الرفض: الخوف يتحول إلى قرار بالإقصاء.
  [
    seedShot('زوار في الصالة', 'لقطة عامة', 'تكوين واسع من طرف الصالة', 'أشخاص غير محددي الملامح يجلسون في الصالة كضيوف مستأجرين، وتبدو الأسرة منشغلة بإرضائهم.', ['الأم', 'الأب', 'الأخت'], '', 'حديث ضيوف منخفض وأطباق على المائدة.'),
    seedShot('صوت من الغرفة', 'لقطة ثابتة', 'تركيز على الباب وسط الصالة', 'صوت حركة غريغور يصل إلى الصالة فيلتفت الجميع نحو الباب.', ['غريغور سامسا'], '', 'خدش مفاجئ خلف الباب يوقف الحديث.'),
    seedShot('الأب يغلق الطريق', 'لقطة متوسطة', 'حركة جانبية تقطع المسار', 'الأب يسرع نحو الممر ويقف أمام الباب ليمنع أي شخص من الاقتراب.', ['الأب'], 'الأب: لا تنظروا إلى الداخل.', 'خطوات سريعة وصوت يد على الباب.'),
    seedShot('الأخت تواجه الأب', 'لقطة قريبة', 'اقتراب متوازن بين الوجهين', 'الأخت تنظر إلى أبيها للمرة الأولى بوضوح، ممزقة بين حماية أخيها وحماية الأسرة.', ['الأخت', 'الأب'], 'الأخت: لا يمكن أن يبقى كل شيء هكذا.', 'صمت ثقيل بعد الجملة.'),
    seedShot('الأم تحاول الاعتراض', 'لقطة متوسطة', 'ثبات على الأم بين الشخصيتين', 'الأم تمد يدها نحو الأخت وكأنها تطلب منها التريث، لكنها لا تجد كلمات.', ['الأم', 'الأخت', 'الأب'], 'الأم: إنه ابننا.', 'تنفس مرتعش وحركة قماش.'),
    seedShot('غريغور يسمع', 'لقطة قريبة منخفضة', 'ثبات على عين المخلوق', 'عين غريغور تتابع الضوء أسفل الباب، ويفهم من نبرات الأسرة أن مكانه يتلاشى.', ['غريغور سامسا'], '', 'أصوات الصالة تصبح بعيدة ومشوشة.'),
    seedShot('الطعام يرفع من الأرض', 'لقطة تفصيلية', 'تتبع يد ترفع الصينية', 'الأخت ترفع الطعام غير المأكول وتترك الأرضية خالية، دون أن تنظر إلى غريغور.', ['الأخت'], '', 'طبق يحتك بالصينية وخطوة مبتعدة.'),
    seedShot('القفل يدور', 'لقطة تفصيلية', 'اقتراب شديد من القفل', 'الأب يدير المفتاح من الخارج ويترك الباب مغلقًا بإحكام.', ['الأب'], '', 'صوت مفتاح معدني ثم طقة القفل.'),
  ],
  // 11 — الاختفاء: نهاية غريغور تُروى بالصمت لا بالصورة الصادمة.
  [
    seedShot('ليل الغرفة', 'لقطة عامة', 'ثبات في زاوية مظلمة', 'غرفة غريغور في الليل، والسرير والنافذة والباب في مواضعها الثابتة، ولا يظهر إلا ظل ساكن.', [], '', 'طنين ليلي منخفض ودقات ساعة بعيدة.'),
    seedShot('حركة ضعيفة', 'لقطة تفصيلية', 'اقتراب بطيء نحو طرف المخلوق', 'طرف مفصلي يتحرك حركة صغيرة ثم يستقر، من دون أي عنف أو تفاصيل صادمة.', ['غريغور سامسا'], '', 'احتكاك خافت ينقطع.'),
    seedShot('الأخت عند الباب', 'لقطة متوسطة', 'كاميرا خلف الأخت', 'الأخت تقف خارج الباب، تحمل طبقًا صغيرًا لكنها لا تطرق هذه المرة.', ['الأخت'], '', 'خطوة مترددة وطبق يصدر رنينًا خفيفًا.'),
    seedShot('الباب يفتح', 'لقطة عامة', 'دفع بطيء من الممر إلى الداخل', 'الأخت تفتح الباب وتدخل ببطء، وعيناها تبحثان عن غريغور في المساحة المعتمة.', ['الأخت'], 'الأخت: غريغور؟', 'صرير باب خفيف وصمت.'),
    seedShot('السكون', 'لقطة واسعة', 'ثبات طويل دون حركة كاميرا', 'غريغور ساكن قرب الجدار، والغلاف الداكن لا يعكس إلا خيطًا رفيعًا من الضوء.', ['غريغور سامسا'], '', 'لا موسيقى؛ صوت الغرفة فقط.'),
    seedShot('الأخت تفهم', 'لقطة قريبة', 'اقتراب بطيء على الوجه', 'الأخت تنظر إلى غريغور وتفهم أنه لم يعد يستجيب، فتخفض عينيها دون صراخ.', ['الأخت'], '', 'زفير بطيء وصوت قماش.'),
    seedShot('الأم عند العتبة', 'لقطة متوسطة', 'تكوين خلف الأخت', 'الأم تظهر خلف الأخت، تضع يدها على كتفها، ولا تدخل إلى الغرفة.', ['الأم', 'الأخت'], '', 'لمسة يد وصمت طويل.'),
    seedShot('ضوء الفجر', 'لقطة تفصيلية', 'ثبات على الضوء عند النافذة', 'ضوء الفجر يبدأ في الدخول من النافذة، ويكشف الغرفة دون أن يغير مواضع الأثاث.', [], '', 'طيور الصباح تعود تدريجيًا.'),
  ],
  // 12 — ما بعد الصمت: الحياة تستمر، لكن السؤال يبقى.
  [
    seedShot('فتح النافذة', 'لقطة متوسطة', 'حركة بطيئة باتجاه النافذة', 'الأخت تفتح نافذة الصالة لتدخل هواء الصباح، وتبدو مرهقة لكنها أكثر هدوءًا.', ['الأخت'], '', 'صوت نافذة وهواء وطيور.'),
    seedShot('المائدة من جديد', 'لقطة عامة', 'تكوين متناظر على الأسرة', 'الأم والأب والأخت يجلسون حول المائدة، لكن مقعد غريغور يظل خاليًا وواضحًا في التكوين.', ['الأم', 'الأب', 'الأخت'], '', 'أطباق هادئة وكلام قليل.'),
    seedShot('الأب يطوي الأوراق', 'لقطة تفصيلية', 'اقتراب على اليدين', 'الأب يطوي أوراق الحسابات ويضعها جانبًا، وكأنه يحاول بدء يوم جديد.', ['الأب'], '', 'ورق يطوى ويوضع على الطاولة.'),
    seedShot('الأم تنظر إلى الباب', 'لقطة قريبة', 'ثبات على وجه الأم', 'الأم تنظر إلى باب غرفة غريغور المغلق، ثم تعيد نظرها إلى النافذة.', ['الأم'], '', 'صمت منزلي مع هواء النافذة.'),
    seedShot('الأخت تتجه إلى الضوء', 'لقطة متوسطة', 'تتبع خلفي ناعم', 'الأخت تمشي باتجاه النافذة، ويظهر وجهها في ضوء صباح أوسع من ضوء الغرفة الضيق.', ['الأخت'], '', 'خطوات بطيئة وطيور بعيدة.'),
    seedShot('الغرفة الفارغة', 'لقطة عامة', 'ثبات عند عتبة الغرفة', 'نرى غرفة غريغور من العتبة: السرير في مكانه، الصورة على الجدار، والمساحة صامتة.', [], '', 'صوت الساعة وحده.'),
    seedShot('الشارع يستيقظ', 'لقطة عامة', 'انسحاب بطيء إلى الخارج', 'الشارع أمام البناية يعود إلى نشاطه المعتاد، والنافذة التي شهدت الليلة الماضية تبدو عادية.', [], '', 'مدينة صباحية بعيدة.'),
    seedShot('السرير بلا حركة', 'لقطة تفصيلية', 'اقتراب بطيء ثم توقف', 'غطاء السرير ثابت تمامًا للمرة الأولى، وتظل الكاميرا لحظة قبل القطع إلى السواد.', [], '', 'تختفي الأصوات تدريجيًا ويبقى صمت قصير.'),
  ],
]

function buildSeedShot(project: FilmProject, seed: SeedShot, index: number): Shot {
  const castIds = project.characters
    .filter((character) => seed.cast.includes(character.name))
    .map((character) => character.id)
  return {
    id: makeId('shot'),
    title: seed.title,
    durationSec: METAMORPHOSIS_SHOT_DURATIONS[index] || 9,
    shotType: seed.shotType,
    camera: seed.camera,
    action: seed.action,
    dialogue: seed.dialogue,
    sound: seed.sound,
    imagePrompt: 'لقطة سينمائية واقعية متسقة مع الهوية البصرية المعتمدة: ' + seed.action + ' التكوين ' + seed.shotType + '، بإضاءة منخفضة التشبع وتفاصيل طبيعية.',
    videoPrompt: seed.action + ' ' + seed.camera + ' حركة واحدة واضحة وبطيئة، أداء متحفظ، دون تغيير ملامح الشخصيات أو هندسة المكان أو إضافة عناصر غير مذكورة.',
    characterIds: castIds,
    status: 'draft',
    reviewNotes: '',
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
    locationId: [3, 6, 9, 11].includes(index) ? (project.locations[1]?.id || project.locations[0].id) : project.locations[0].id,
    characterIds: index < 4 ? [project.characters[0].id, project.characters[1].id, project.characters[3].id] : project.characters.map((c) => c.id),
    continuityNotes: 'حافظ على اتجاه الغرفة ومواقع الباب والنافذة والسرير. اكشف التحول تدريجيًا دون تغيير تصميم المخلوق.',
    shots: (METAMORPHOSIS_SHOT_PLANS[index] || []).map((shot, shotIndex) => buildSeedShot(project, shot, shotIndex)),
  }))
  project.storyboardVersion = 1
  return project
}

export function applyMetamorphosisShotPlan(project: FilmProject): FilmProject {
  if (project.storyboardVersion === 1) return project
  const planTitles = ['صباح غير طبيعي', 'الجسد لا يستجيب', 'العمل قبل الإنسان', 'خلف الباب', 'أول دليل', 'محاولة الرعاية', 'البيت يتغير', 'الكشف المتدرج', 'انكسار التواصل', 'الرفض', 'الاختفاء', 'ما بعد الصمت']
  for (const scene of project.scenes) {
    const index = planTitles.indexOf(scene.title)
    if (index < 0 || scene.shots.length > 0) continue
    scene.shots = (METAMORPHOSIS_SHOT_PLANS[index] || []).map((shot, shotIndex) => buildSeedShot(project, shot, shotIndex))
  }
  project.storyboardVersion = 1
  return project
}

type Loose = Record<string, unknown>

const asRecord = (value: unknown): Loose | null =>
  value && typeof value === 'object' && !Array.isArray(value) ? (value as Loose) : null
const asString = (value: unknown, fallback = ''): string => (typeof value === 'string' ? value : fallback)
const asNumber = (value: unknown, fallback: number): number => {
  const parsed = typeof value === 'string' && value.trim() === '' ? NaN : Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}
const asStringList = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
const asRecordList = (value: unknown): Loose[] =>
  Array.isArray(value) ? value.map(asRecord).filter((item): item is Loose => item !== null) : []

const SHOT_STATUSES: Shot['status'][] = ['draft', 'approved', 'generated']

/**
 * Rebuilds a project from untrusted data (an imported JSON file or a saved local draft).
 * Missing arrays and fields are filled with safe defaults so a partial or hand-edited
 * file can never crash the studio. Returns null when the data is not a project at all.
 */
export function normalizeProject(raw: unknown): FilmProject | null {
  const source = asRecord(raw)
  if (!source) return null
  const id = asString(source.id)
  const title = asString(source.title)
  if (!id || !title) return null
  if (!Array.isArray(source.characters) || !Array.isArray(source.locations) || !Array.isArray(source.scenes)) return null

  const defaults = createEmptyProject(title)
  const project: FilmProject = {
    id,
    title,
    logline: asString(source.logline),
    language: asString(source.language, defaults.language),
    targetDurationSec: asNumber(source.targetDurationSec, defaults.targetDurationSec),
    aspectRatio: asString(source.aspectRatio, defaults.aspectRatio),
    genre: asString(source.genre, defaults.genre),
    theme: asString(source.theme),
    synopsis: asString(source.synopsis),
    tone: asString(source.tone, defaults.tone),
    visualStyle: asString(source.visualStyle, defaults.visualStyle),
    characters: asRecordList(source.characters).map((item) => ({
      id: asString(item.id) || makeId('character'),
      name: asString(item.name),
      role: asString(item.role),
      age: asString(item.age),
      appearance: asString(item.appearance),
      wardrobe: asString(item.wardrobe),
      performance: asString(item.performance),
      voice: asString(item.voice),
      visualPrompt: asString(item.visualPrompt),
      referenceUrl: asString(item.referenceUrl),
    })),
    locations: asRecordList(source.locations).map((item) => ({
      id: asString(item.id) || makeId('location'),
      name: asString(item.name),
      description: asString(item.description),
      geography: asString(item.geography),
      lighting: asString(item.lighting),
      palette: asString(item.palette),
      props: asString(item.props),
      referenceUrl: asString(item.referenceUrl),
    })),
    scenes: asRecordList(source.scenes).map((item, sceneIndex) => ({
      id: asString(item.id) || makeId('scene'),
      order: asNumber(item.order, sceneIndex + 1),
      title: asString(item.title),
      summary: asString(item.summary),
      emotionalBeat: asString(item.emotionalBeat),
      durationSec: asNumber(item.durationSec, 60),
      locationId: asString(item.locationId),
      characterIds: asStringList(item.characterIds),
      continuityNotes: asString(item.continuityNotes),
      shots: asRecordList(item.shots).map((shot) => ({
        id: asString(shot.id) || makeId('shot'),
        title: asString(shot.title),
        durationSec: asNumber(shot.durationSec, 8),
        shotType: asString(shot.shotType),
        camera: asString(shot.camera),
        action: asString(shot.action),
        dialogue: asString(shot.dialogue),
        sound: asString(shot.sound),
        imagePrompt: asString(shot.imagePrompt),
        videoPrompt: asString(shot.videoPrompt),
        characterIds: asStringList(shot.characterIds),
        status: SHOT_STATUSES.includes(shot.status as Shot['status']) ? (shot.status as Shot['status']) : 'draft',
        reviewNotes: asString(shot.reviewNotes),
      })),
    })),
    createdAt: asString(source.createdAt, defaults.createdAt),
    updatedAt: asString(source.updatedAt, defaults.updatedAt),
  }
  if (typeof source.storyboardVersion === 'number') project.storyboardVersion = source.storyboardVersion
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
