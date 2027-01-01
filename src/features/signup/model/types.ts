/**
 * 회원가입 요청 타입
 *
 * nova-api `MemberSignupDto.SignupRequest` 와 1:1 로 맞춘다. (필드 이름·필수 여부·코드 값)
 * 서버 DTO 가 바뀌면 이 파일과 `schema.ts` 를 함께 고친다.
 */
import type { Gender } from '@/features/auth';
import type { YesNo } from '@/shared/api/codes';
import type { PickedFile } from '@/shared/files';

/** 자기소개 한 개 (`MemberSignupDto.IntroductionRequest`). 제목 100자, 내용 1000자까지 */
export interface Introduction {
  title: string;
  content: string;
}

/** 계정 만들기 요청. 프로필은 따로 보낸다 ({@link ProfileCreateRequest}) */
export interface SignupRequest {
  // 계정·연락처
  email: string;
  password: string;
  passwordConfirm: string;
  name: string;
  /** 숫자만 (예: 01012345678). 서버 규칙에 하이픈이 없다 */
  phoneNumber: string;
  /** 본인인증 CI 값 */
  ci: string;
  /** 가입 이메일 인증 확인증 (`verifyEmailCode` 응답). 서버 설정(`email-verification-required`)을 켜면 필수 */
  emailVerificationToken: string | null;
  /** 시/도 (예: 서울특별시) */
  city: string;
  /** 구/군 (예: 강남구) */
  district: string;

  // 가입한 뒤에는 바꿀 수 없는 값
  /** YYYY-MM-DD */
  birthDate: string;
  gender: Gender;

  // 약관 동의
  isTermsAgreed: YesNo;
  isPrivacyAgreed: YesNo;
  isLocationAgreed: YesNo;
  isMarketingAgreed: YesNo;
}

/** 프로필 만들기 요청 (nova-api `MemberSignupDto.ProfileCreateRequest`, `multipart/form-data`) */
export interface ProfileCreateRequest {
  /** 2~10자, 한글·영문·숫자. 다른 회원과 같으면 409 MEMBER-409-01 */
  nickname: string;
  /** 3~5장. 첫 장이 대표 사진이다 */
  photos: PickedFile[];
  /** 관심사 (hobby 코드) 5개까지. 비워도 된다 */
  hobbies: string[];
}

/**
 * 프로필 요청 (nova-api `MemberProfileDto.ProfileUpdateRequest`). **전체 교체**라 비운 선택 항목은 지워진다.
 */
export interface ProfileRequest {
  city: string;
  district: string;
  /** 서버 코드 `mbti` 값 (`useEnumCodes('mbti')`) */
  mbti: string;
  /** 서버 코드 `bloodType` 값 (`useEnumCodes('bloodType')`) */
  bloodType: string;
  /** cm (예: 175.5) */
  height: number | null;
  /** 서버 코드 `educationLevel` 값 (`useEnumCodes('educationLevel')`) */
  educationLevel: string;
  /** 선택 */
  elementarySchool: string | null;
  /** 선택 */
  middleSchool: string | null;
  /** 선택 */
  highSchool: string | null;
  university: string | null;
  major: string | null;
  kindergarten: string | null;
  graduateSchool: string | null;
  graduateMajor: string | null;
  /** 유치원~대학원 이름과 전공을 다른 회원에게 보여 줄지 */
  schoolPublic: YesNo;
  /** 선택 */
  companyName: string | null;
  /** 회사명이 없으면 `Y` 를 보낼 수 없다 */
  companyPublic: YesNo;
  /** 특기 (`SPECIALTY_CODES`) 3개까지 */
  specialties: string[];
  /** 서버 코드 `jobCategory` 값 (`useEnumCodes('jobCategory')`) */
  jobCategory: string;
  jobDetail: string;
  /** 서버 코드 `religion` 값 (`useEnumCodes('religion')`) */
  religion: string;
  isSmoker: YesNo;
  smokingAmount: number | null;
  smokeType: string | null;
  isDrinker: YesNo;
  drinkingAmount: number | null;
  drinkingType: string | null;

  // 결혼·가족·관심사 (코드 값은 서버 GET /api/system/v1/codes/enums/{이름} 으로 받는다)
  /** 2~10자, 한글·영문·숫자. 다른 회원과 같으면 409 MEMBER-409-01 */
  nickname: string;
  /** 체형 (bodyType 코드) */
  bodyType: string;
  /** 소득 (incomeRange 코드) */
  incomeRange: string;
  /** 결혼 여부 (maritalStatus 코드) */
  maritalStatus: string;
  hasChildren: YesNo;
  /** 결혼 계획 (marriagePlan 코드) */
  marriagePlan: string;
  /** 형제 순서 (siblingOrder 코드) */
  siblingOrder: string;
  /** 관심사 (hobby 코드) 1~5개 */
  hobbies: string[];
  /** 자기소개 1~3개 */
  introductions: Introduction[];
}

/** 가입 인증번호 요청 (서버 `SignupEmailDto.CodeRequest`) */
export interface SignupEmailCodeRequest {
  email: string;
}

/** 가입 인증번호 확인 요청 (서버 `SignupEmailDto.VerifyRequest`) */
export interface SignupEmailVerifyRequest {
  email: string;
  /** 숫자 6자리 */
  code: string;
}

/** 가입 인증번호 확인 응답 (서버 `SignupEmailDto.VerifyResponse`) */
export interface SignupEmailVerifyResponse {
  /** 1시간 유효. 가입 요청의 `emailVerificationToken` 에 넣는다 */
  emailVerificationToken: string;
}

/**
 * 가입 가능 여부 (nova-api `SignupLimitDto.AvailabilityResponse`)
 * 정원·인원수는 알려 주지 않고, 지금 가입할 수 있는지만 준다.
 */
export interface SignupAvailability {
  /** 남성이 지금 가입할 수 있는지 */
  maleAvailable: boolean;
  /** 여성이 지금 가입할 수 있는지 */
  femaleAvailable: boolean;
  /** 오늘 가입자 수에 자리가 있는지. false 면 성별과 관계없이 오늘은 가입할 수 없다 */
  dailyAvailable: boolean;
}

/** 시/도 이름 → 구/군 이름 목록 (`GET /api/system/v1/codes/regions`) */
export type Regions = Record<string, string[]>;
