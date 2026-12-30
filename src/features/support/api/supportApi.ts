import { http } from '@/shared/api/http';
import type { NovaPagingResponse } from '@/shared/api/types';
import { appendFile } from '@/shared/files';
import type {
  InquiryDetail,
  InquiryFormValues,
  InquirySummary,
  NoticeDetail,
  NoticeSummary,
} from '../model/types';

const INQUIRIES = '/api/member/v1/inquiries';
const NOTICES = '/api/system/v1/notices';
/** 이 앱의 공지만 받는다 */
const SITE = 'NOVA_APP';
const PAGE_SIZE = 20;
const UPLOAD_TIMEOUT_MS = 120_000;

export const supportApi = {
  inquiries: (page: number) =>
    http.get<NovaPagingResponse<InquirySummary>>(INQUIRIES, { params: { page, size: PAGE_SIZE } }),
  inquiry: (inquiryId: number) => http.get<InquiryDetail>(`${INQUIRIES}/${inquiryId}`),
  createInquiry: ({ files, ...values }: InquiryFormValues) => {
    const form = new FormData();
    Object.entries(values).forEach(([name, value]) => form.append(name, value));
    files.forEach((file) => appendFile(form, 'files', file));
    return http.post(INQUIRIES, form, { timeout: UPLOAD_TIMEOUT_MS });
  },

  /** 로그인하지 않아도 볼 수 있다 */
  notices: (page: number) =>
    http.get<NovaPagingResponse<NoticeSummary>>(NOTICES, {
      params: { site: SITE, page, size: PAGE_SIZE },
      skipAuth: true,
    }),
  notice: (noticeId: number) =>
    http.get<NoticeDetail>(`${NOTICES}/${noticeId}`, { params: { site: SITE }, skipAuth: true }),
};
