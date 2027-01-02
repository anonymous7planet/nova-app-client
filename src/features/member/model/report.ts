/** 회원 신고 규칙 (nova-api `UserReportController`) */
import { z } from 'zod';
import type { PickedFile } from '@/shared/files';

export const REPORT_REASONS = [
  'SPAM',
  'ABUSE',
  'THREAT',
  'SEXUAL_HARASSMENT',
  'FAKE_PROFILE',
  'MONEY_SCAM',
  'SOLICITATION',
  'OTHER',
] as const;
export const REPORT_RULE = { maxFiles: 5, maxDescription: 1000 } as const;

const EVIDENCE_EXTENSIONS = new Set(
  'jpg jpeg png gif webp heic mp3 m4a wav ogg aac amr mp4 mov 3gp webm pdf txt'.split(' '),
);

/** 서버가 증거로 받는 파일인지 (확장자 기준) */
export function isEvidenceFile({ name }: PickedFile): boolean {
  return EVIDENCE_EXTENSIONS.has(name.split('.').pop()?.toLowerCase() ?? '');
}

export const reportSchema = z
  .object({
    reasonCode: z.string().min(1, 'validation.select'),
    description: z.string().trim().max(REPORT_RULE.maxDescription, 'validation.tooLong'),
    files: z.array(z.custom<PickedFile>()).min(1, 'member:report.error.files'),
  })
  .refine((values) => values.reasonCode !== 'OTHER' || values.description !== '', {
    path: ['description'],
    message: 'member:report.error.description',
  });
export type ReportFormValues = z.infer<typeof reportSchema>;
