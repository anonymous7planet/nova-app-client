/** 테스트용 회원·대화·문의 데이터 (nova-api 응답 모양 그대로) */
import type { Approval, Modes, Preference, Sanctions } from '@/features/account/model/types';
import type { ChatMessage, ChatRoom } from '@/features/chat/model/types';
import type { Displays } from '@/features/display/model/types';
import type { MemberCard, MemberProfile } from '@/features/member/model/types';
import type { AppNotification } from '@/features/notification/model/types';
import type { MyInfo } from '@/features/profile/model/types';
import type { InquiryDetail, NoticeDetail } from '@/features/support/model/types';
import type { SurveyQuestion, TodaySurvey } from '@/features/survey/model/types';

export const JIWOO: MemberCard = {
  userUuid: 'uuid-jiwoo',
  nickname: '지우',
  age: 29,
  city: '서울',
  mainImage: { imageId: 1, url: '/api/member/v1/profile-images/1', isIdPhoto: 'N' },
  commonHobbies: ['TRAVEL', 'CAFE'],
  score: 87,
  similarCategories: ['MONEY', 'FAMILY'],
};
export const HARIN: MemberCard = {
  userUuid: 'uuid-harin',
  nickname: '하린',
  age: 31,
  city: '경기',
  mainImage: null,
  commonHobbies: ['MOVIE'],
  score: 74,
  similarCategories: [],
};
export const SEOJUN: MemberCard = {
  userUuid: 'uuid-seojun',
  nickname: '서준',
  age: 33,
  city: '부산',
  mainImage: null,
  commonHobbies: [],
  score: null,
  similarCategories: [],
};

export const JIWOO_PROFILE: MemberProfile = {
  summary: JIWOO,
  images: [
    { imageId: 1, url: '/api/member/v1/profile-images/1', isIdPhoto: 'N' },
    { imageId: 2, url: '/api/member/v1/profile-images/2', isIdPhoto: 'Y' },
  ],
  hobbies: ['TRAVEL', 'CAFE', 'PHOTO'],
  introductions: [{ title: '저는 이런 사람이에요', content: '주말이면 새로운 카페를 찾아다녀요.' }],
  educationLevel: 'UNIVERSITY',
  religion: 'NONE',
  matchInfo: null,
  canRequest: true,
  specialties: [],
  companyName: null,
  kindergarten: null,
  elementarySchool: null,
  middleSchool: null,
  highSchool: null,
  university: null,
  major: null,
  graduateSchool: null,
  graduateMajor: null,
};

/** 대화 하나를 만든다 */
export const chatMessage = (messageId: number, change: Partial<ChatMessage> = {}): ChatMessage => ({
  messageId,
  mine: false,
  content: `대화 ${messageId}`,
  imageUrl: null,
  sentAt: '2026-12-24 20:10:00',
  ...change,
});

export const JIWOO_ROOM: ChatRoom = {
  roomId: 7,
  mode: 'DATING',
  member: JIWOO,
  lastMessage: chatMessage(12, { content: '내일 카페 어때요?' }),
  lastActiveAt: '2026-12-24 20:12:00',
  unreadCount: 2,
  sendable: true,
  endsAt: null,
  myTurn: false,
};

export const MY_INFO: MyInfo = {
  regionRequired: false,
  account: {
    userUuid: 'uuid-me',
    email: 'user@nova.com',
    name: '홍길동',
    phoneNumber: '01012345678',
    city: '서울',
    district: '강남구',
    loginProvider: 'LOCAL',
    agreements: {
      isTermsAgreed: 'Y',
      isPrivacyAgreed: 'Y',
      isLocationAgreed: 'N',
      isMarketingAgreed: 'N',
    },
  },
  nickname: '길동이',
  birthDate: '1995-03-21',
  gender: 'M',
  height: 175.5,
  bodyType: 'NORMAL',
  mbti: 'INFP',
  bloodType: 'A+',
  educationLevel: 'UNIVERSITY',
  elementarySchool: null,
  middleSchool: null,
  highSchool: null,
  university: '한국대학교',
  major: null,
  kindergarten: null,
  graduateSchool: null,
  graduateMajor: null,
  schoolPublic: 'N',
  companyName: null,
  companyPublic: 'N',
  specialties: [],
  jobCategory: 'OFFICE',
  jobDetail: '개발자',
  incomeRange: 'PRIVATE',
  religion: 'NONE',
  isSmoker: 'N',
  smokingAmount: null,
  smokeType: null,
  isDrinker: 'N',
  drinkingAmount: null,
  drinkingType: null,
  maritalStatus: 'SINGLE',
  hasChildren: 'N',
  marriagePlan: 'UNDECIDED',
  siblingOrder: 'FIRST',
  hobbies: ['TRAVEL'],
  introductions: [{ title: '안녕하세요', content: '반갑습니다.' }],
};

export const APPROVED: Approval = {
  approval: 'APPROVED',
  rejectedReason: null,
  rejectedAt: null,
  rejectType: null,
  reapplyAvailableOn: null,
  appealStatus: null,
};
/** 소개팅을 켜 둔 회원 */
export const DATE_MODES: Modes = {
  friendEnabled: true,
  datingEnabled: true,
  datingAvailable: true,
  serviceMode: 'DATE',
  selectable: ['DATE', 'MATCH'],
  requirements: [
    { serviceMode: 'DATE', missingItems: [] },
    { serviceMode: 'MATCH', missingItems: [] },
  ],
};
export const MATCH_MODES: Modes = { ...DATE_MODES, serviceMode: 'MATCH', selectable: ['MATCH'] };
/** 새로 가입한 회원. 꺼져 있어도 `serviceMode` 는 온다 */
export const NEW_MEMBER_MODES: Modes = { ...DATE_MODES, datingEnabled: false };
export const NO_SANCTIONS: Sanctions = { currentPoints: 0, sanctions: [] };
export const NO_DISPLAYS: Displays = { popups: [], banners: [] };

export const EMPTY_PREFERENCE: Preference = {
  minAge: null,
  maxAge: null,
  minHeight: null,
  maxHeight: null,
  cities: [],
  mbtis: [],
  bloodTypes: [],
  educationLevels: [],
  jobCategories: [],
  religions: [],
  bodyTypes: [],
  incomeRanges: [],
  maritalStatuses: [],
  marriagePlans: [],
  siblingOrders: [],
  hobbies: [],
  smoker: null,
  drinker: null,
  hasChildren: null,
};

export const notification = (
  notificationId: number,
  type: string,
  change: Partial<AppNotification> = {},
): AppNotification => ({
  notificationId,
  type,
  mode: null,
  member: null,
  referenceId: null,
  read: false,
  notifiedAt: '2026-12-24 20:00:00',
  ...change,
});

export const INQUIRY: InquiryDetail = {
  summary: {
    inquiryId: 3,
    category: 'ERROR',
    title: '사진이 올라가지 않아요',
    status: 'ANSWERED',
    inquiredAt: '2026-12-23 10:00:00',
    answeredAt: '2026-12-24 09:30:00',
  },
  content: '사진을 고르면 오류가 납니다.',
  files: [],
  answer: 'JPEG 사진으로 다시 올려 주세요.',
};

export const NOTICE: NoticeDetail = {
  noticeId: 5,
  title: '연말 고객센터 운영 안내',
  pinned: true,
  publishAt: '2026-12-20 09:00:00',
  content: '12월 31일은 오후 3시까지 운영합니다.',
};

const surveyQuestion = (
  questionId: number,
  category: string,
  question: string,
  choices: string[],
): SurveyQuestion => ({
  questionId,
  category,
  question,
  choices: choices.map((text, index) => ({ choiceNo: index + 1, text })),
});
export const TODAY_SURVEY: TodaySurvey = {
  submitted: false,
  nextOpensAt: '2026-12-25 13:00:00',
  questions: [
    surveyQuestion(1, 'LEISURE', '주말은 어떻게 보내고 싶나요?', ['집에서 쉬기', '밖에서 놀기']),
    surveyQuestion(2, 'MONEY', '결혼하면 돈 관리는 어떻게 하고 싶나요?', [
      '함께 관리하기',
      '각자 관리하기',
      '한 사람이 맡기',
    ]),
  ],
};

/** 한 페이지짜리 목록 응답 */
export const onePage = <T>(content: T[]) => ({
  content,
  page: 0,
  size: 20,
  numberOfElements: content.length,
  totalElements: content.length,
  totalPages: 1,
  first: true,
  last: true,
  hasNext: false,
  hasPrevious: false,
});

/** 소개팅 회원이 모든 묶음을 다 정한 이상형 */
export const COMPLETE_PREFERENCE: Preference = {
  ...EMPTY_PREFERENCE,
  minAge: 26,
  maxAge: 30,
  minHeight: 160,
  maxHeight: 180,
  cities: ['서울'],
  hobbies: ['TRAVEL'],
  bodyTypes: ['NORMAL'],
  mbtis: ['INFP'],
  bloodTypes: ['A+'],
  jobCategories: ['OFFICE'],
  educationLevels: ['UNIVERSITY'],
  smoker: 'N',
  drinker: 'N',
  religions: ['NONE'],
};
