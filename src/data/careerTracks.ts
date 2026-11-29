export interface CareerTrack {
  id: string;
  title: string;
  subtitle: string;
  targetAudience: string;
  estimatedTotalHours: number;
  languageSummary: string;
  courseIds: string[];
  outcomes: string[];
}

export const CAREER_TRACKS: CareerTrack[] = [
  {
    id: 'track-data-analyst',
    title: 'مسار محلل البيانات والأعمال',
    subtitle: 'من إتقان الجداول والتحليل الإحصائي إلى بناء تقارير Python وSQL',
    targetAudience: 'الخريجون ومحللو الأعمال والموظفون الراغبون في الانتقال إلى تحليل البيانات',
    estimatedTotalHours: 85,
    languageSummary: 'العربية والإنجليزية',
    courseIds: ['mdtd-017', 'mdtd-001', 'mdtd-010', 'mdtd-013'],
    outcomes: [
      'بناء الجداول المحورية ولوحات المتابعة الإدارية في Excel',
      'استخراج البيانات وتنظيفها عبر SQL وPython',
      'فهم أسس النمذجة التنبؤية وتقييم النماذج',
    ],
  },
  {
    id: 'track-web-engineering',
    title: 'مسار هندسة وتطوير تطبيقات الويب',
    subtitle: 'تأهيل متكامل في التفكير البرمجي وتطوير الواجهات والخوادم',
    targetAudience: 'طلبة علوم الحاسوب والمطورون الطموحون في سوق العمل التقني',
    estimatedTotalHours: 222,
    languageSummary: 'العربية والإنجليزية',
    courseIds: ['mdtd-004', 'mdtd-005', 'mdtd-019', 'mdtd-016'],
    outcomes: [
      'ترسيخ الخوارزميات وهياكل البيانات',
      'بناء واجهات تفاعلية حديثة بـ React وTypeScript',
      'تصميم واجهات برمجة تطبيقات آمنة بـ Node.js وقواعد البيانات',
    ],
  },
  {
    id: 'track-career-readiness',
    title: 'مسار الجاهزية الوظيفية وإدارة المشاريع',
    subtitle: 'المهارات الأساسية لدخول سوق العمل وقيادة الفرق والمشاريع المؤسسية',
    targetAudience: 'طلبة الجامعات والخريجون الجدد والمنسقون الإداريون في القطاعين العام والخاص',
    estimatedTotalHours: 48,
    languageSummary: 'العربية والإنجليزية',
    courseIds: ['mdtd-028', 'mdtd-018', 'mdtd-003', 'mdtd-011'],
    outcomes: [
      'إعداد سيرة ذاتية مهنية واجتياز المقابلات الوظيفية',
      'إتقان المراسلات الرسمية والتواصل في بيئة العمل',
      'تخطيط المشاريع وإدارة المخاطر ومؤشرات الأداء',
    ],
  },
  {
    id: 'track-engineering-energy',
    title: 'مسار الهندسة والطاقة والسلامة الميدانية',
    subtitle: 'تطبيقات الطاقة الشمسية وإدارة البنية التحتية ومعايير السلامة المهنية',
    targetAudience: 'المهندسون والفنيون والعاملون في المشاريع الصناعية والطاقة',
    estimatedTotalHours: 93,
    languageSummary: 'الإنجليزية',
    courseIds: ['mdtd-012', 'mdtd-015', 'mdtd-024', 'mdtd-022'],
    outcomes: [
      'تطبيق ضوابط السلامة المهنية وتقييم مخاطر المواقع',
      'حساب الأحمال وتصميم منظومات الطاقة الشمسية الكهروضوئية',
      'تخطيط البنية التحتية وإدارة سلاسل الإمداد والمشتريات',
    ],
  },
];
