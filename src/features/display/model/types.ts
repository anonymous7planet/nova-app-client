/** 팝업·배너 (nova-api `DisplayDto`) */
export interface DisplayItem {
  displayId: number;
  shape: string;
  title: string;
  content: string | null;
  buttonText: string | null;
  /** `/` 로 시작하는 앱 화면 주소 또는 https 주소 */
  linkUrl: string | null;
  /** `TEXT` 또는 `IMAGE` */
  contentType?: string;
  /** 이미지 종류일 때만. 앱 언어의 이미지이고, 없으면 한국어 이미지다 */
  imageUrl?: string | null;
}

/** 이미지로 보여 줄 항목이면 그 주소를 돌려준다. 이때 `title` 은 화면 읽기용 글이다 */
export const imageUrlOf = ({ contentType, imageUrl }: DisplayItem) =>
  contentType === 'IMAGE' && imageUrl ? imageUrl : null;

export interface Displays {
  /** 보여 줄 순서대로 온다 (최대 3개) */
  popups: DisplayItem[];
  /** 최대 2개 */
  banners: DisplayItem[];
}
