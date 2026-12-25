/**
 * 사진·파일 고르기와 업로드 준비
 *
 * 휴대폰에서는 파일을 메모리에 올리지 않고 주소(`uri`)만 넘긴다. React Native 가 보낼 때 읽는다.
 * 웹 미리보기에서는 그 방법이 없어 브라우저의 `File` 을 그대로 넣는다.
 *
 * @example
 * const images = await pickImages(3);
 * const form = new FormData();
 * images.forEach((image) => appendFile(form, 'files', image));
 */
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

export interface PickedFile {
  uri: string;
  name: string;
  /** MIME 타입 (예: image/jpeg) */
  type: string;
  /** 바이트. 기기가 알려 주지 않으면 0 (크기 검사는 서버가 다시 한다) */
  size: number;
  /** 웹에서만 있다 */
  file?: File;
}

/** 서버가 받는 파일 하나의 최대 크기 (10MB) */
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
/** 서버가 받는 사진 형식 (프로필·채팅) */
export const PHOTO_TYPES: readonly string[] = ['image/jpeg', 'image/png'];

/** 앨범에서 사진을 고른다. 취소하면 빈 배열 */
export async function pickImages(limit: number): Promise<PickedFile[]> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: limit > 1,
    orderedSelection: true,
    selectionLimit: limit,
    // iOS 의 HEIC 사진은 서버가 받지 않으므로 JPEG 로 바꿔 달라고 한다
    preferredAssetRepresentationMode:
      ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
  });
  if (result.canceled) return [];
  // 일부 기기는 고를 수 있는 개수를 지키지 않으므로 여기서 한 번 더 자른다
  return result.assets.slice(0, limit).map((asset, index) => ({
    uri: asset.uri,
    name: asset.fileName ?? `photo-${index + 1}.jpg`,
    type: asset.mimeType ?? 'image/jpeg',
    size: asset.fileSize ?? 0,
    file: asset.file,
  }));
}

/** 파일 앱에서 고른다 (녹음·영상·PDF 등). 취소하면 빈 배열 */
export async function pickDocuments(limit: number): Promise<PickedFile[]> {
  const result = await DocumentPicker.getDocumentAsync({ multiple: limit > 1 });
  if (result.canceled) return [];
  return result.assets.slice(0, limit).map((asset) => ({
    uri: asset.uri,
    name: asset.name,
    type: asset.mimeType ?? 'application/octet-stream',
    size: asset.size ?? 0,
    file: asset.file,
  }));
}

export function appendFile(form: FormData, field: string, { file, uri, name, type }: PickedFile) {
  if (file) form.append(field, file, name);
  // React Native 의 FormData 는 { uri, name, type } 을 파일로 보내지만, 타입 정의는 Blob 만 받는다
  else form.append(field, { uri, name, type } as unknown as Blob);
}
