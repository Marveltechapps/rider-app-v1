declare module "expo-image-picker" {
  export interface ImagePickerResult {
    canceled: boolean;
    assets?: Array<{
      uri: string;
      width: number;
      height: number;
      type?: string;
    }>;
  }

  export interface ImagePickerOptions {
    mediaTypes?: "images" | "videos" | "all";
    allowsEditing?: boolean;
    aspect?: [number, number];
    quality?: number;
  }

  export function requestMediaLibraryPermissionsAsync(): Promise<{ status: string }>;
  export function requestCameraPermissionsAsync(): Promise<{ status: string }>;
  export function launchImageLibraryAsync(options?: ImagePickerOptions): Promise<ImagePickerResult>;
  export function launchCameraAsync(options?: ImagePickerOptions): Promise<ImagePickerResult>;

  export const MediaTypeOptions: {
    All: "all";
    Images: "images";
    Videos: "videos";
  };
}

