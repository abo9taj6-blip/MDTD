const COVER_ASSETS = {
  programming: '/src/assets/images/cover_programming_dev_1796033555652.jpg',
  dataAi: '/src/assets/images/cover_data_ai_1796033561504.jpg',
  business: '/src/assets/images/cover_business_management_1796033555492.jpg',
  cybersecurity: '/src/assets/images/cover_cybersecurity_infra_1796033556974.jpg',
  designMarketing: '/src/assets/images/cover_design_marketing_1796033557262.jpg',
  languagesEngineering: '/src/assets/images/cover_languages_engineering_1796033557946.jpg',
  learningStudio: '/src/assets/images/hero_mdtd_learning_1795997417547.jpg',
  roadmapSteps: '/src/assets/images/tracks_roadmap_visual_1795997417403.jpg',
} as const;

const CATEGORY_COVER_POOL: Record<string, string[]> = {
  'البرمجة وتطوير البرمجيات': [COVER_ASSETS.programming, COVER_ASSETS.learningStudio],
  'البيانات والذكاء الاصطناعي': [COVER_ASSETS.dataAi, COVER_ASSETS.programming],
  'الأمن السيبراني والشبكات': [COVER_ASSETS.cybersecurity, COVER_ASSETS.dataAi],
  'إدارة المشاريع والأعمال': [COVER_ASSETS.business, COVER_ASSETS.roadmapSteps],
  'التصميم وتجربة المستخدم': [COVER_ASSETS.designMarketing, COVER_ASSETS.learningStudio],
  'التسويق الرقمي': [COVER_ASSETS.designMarketing, COVER_ASSETS.business],
  'الهندسة والطاقة': [COVER_ASSETS.languagesEngineering, COVER_ASSETS.cybersecurity],
  'اللغات والمهارات الأكاديمية': [COVER_ASSETS.languagesEngineering, COVER_ASSETS.learningStudio],
  'المحاسبة والمالية': [COVER_ASSETS.business, COVER_ASSETS.dataAi],
  'المهارات الإدارية والمهنية': [COVER_ASSETS.roadmapSteps, COVER_ASSETS.business],
};

export function resolveCourseCover(category: string, id: string): string {
  const pool = CATEGORY_COVER_POOL[category] ?? [COVER_ASSETS.learningStudio];
  const numericMatch = id.match(/\d+/);
  const index = numericMatch ? Number.parseInt(numericMatch[0], 10) % pool.length : 0;
  return pool[index];
}
