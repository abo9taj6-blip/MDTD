import { CourseSuggestionPayload } from '../types/course';

export interface SuggestionSubmissionResult {
  mode: 'demo';
  accepted: boolean;
  referenceId: string;
  message: string;
  payload: CourseSuggestionPayload;
}

/**
 * خدمة تجريبية لمعالجة مقترحات الدورات أو بلاغات تصحيح المعلومات.
 * لا تقوم بأي إرسال خارجي فعلي ما لم يُربط التطبيق بخادم خلفي مستقبلاً.
 */
export async function submitCourseSuggestionDemo(
  payload: Omit<CourseSuggestionPayload, 'submittedAt'>
): Promise<SuggestionSubmissionResult> {
  await new Promise((resolve) => setTimeout(resolve, 250));

  const finalPayload: CourseSuggestionPayload = {
    ...payload,
    submittedAt: new Date().toISOString(),
  };

  return {
    mode: 'demo',
    accepted: true,
    referenceId: `DEMO-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    message:
      'تم تسجيل النموذج في وضع العرض التجريبي بنجاح. تنويه: لم يتم إرسال البيانات إلى خادم خارجي أو حفظها في قاعدة بيانات حية لعدم وجود خدمة خلفية مفعّلة حاليًا.',
    payload: finalPayload,
  };
}
