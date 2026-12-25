/** 팝업·배너 (nova-api `DisplayDto`) */
export interface DisplayItem {
  displayId: number;
  shape: string;
  title: string;
  content: string | null;
  buttonText: string | null;
  /** `/` 로 시작하는 앱 화면 주소 또는 https 주소 */
  linkUrl: string | null;
}

export interface Displays {
  /** 보여 줄 순서대로 온다 (최대 3개) */
  popups: DisplayItem[];
  /** 최대 2개 */
  banners: DisplayItem[];
}
