/** 고객센터 문의 (nova-api `InquiryDto`)와 공지사항 (`NoticeDto`) */
import type { PickedFile } from '@/shared/files';
import { z } from 'zod';

export const INQUIRY_CATEGORIES = ['ACCOUNT', 'MATCHING', 'REPORT', 'ERROR', 'OTHER'] as const;
export const INQUIRY_RULE = { maxTitle: 100, maxContent: 2000, maxFiles: 3 } as const;

export interface InquirySummary {
  inquiryId: number;
  category: string;
  title: string;
  status: 'RECEIVED' | 'ANSWERED';
  inquiredAt: string;
  answeredAt: string | null;
}

export interface InquiryFile {
  fileId: number;
  fileName: string;
  /** 화면에 그림으로 보여 줄 수 있는지. false 면 내려받기만 한다 */
  image: boolean;
  size: number;
  url: string;
}

export interface InquiryDetail {
  summary: InquirySummary;
  content: string;
  files: InquiryFile[];
  /** 답변 전이면 null */
  answer: string | null;
}

export const inquirySchema = z.object({
  category: z.string().min(1, 'validation.select'),
  title: z.string().trim().min(1, 'validation.required').max(INQUIRY_RULE.maxTitle),
  content: z.string().trim().min(1, 'validation.required').max(INQUIRY_RULE.maxContent),
  files: z.array(z.custom<PickedFile>()).max(INQUIRY_RULE.maxFiles),
});
export type InquiryFormValues = z.infer<typeof inquirySchema>;

export interface NoticeSummary {
  noticeId: number;
  title: string;
  /** 맨 위에 고정한 공지 */
  pinned: boolean;
  publishAt: string;
}

export interface NoticeDetail extends NoticeSummary {
  content: string;
}
