export interface SyncReleaseRequest {
  versionCode: number;
  minimumSupportedVersionCode: number;
  forceUpdate: boolean;
  sha256?: string | null;
}

export interface AppReleaseView {
  id: string;
  platform: string;
  versionCode: number;
  versionName: string;
  releaseName: string;
  publishedAt: string;
  assetName: string;
  fileSizeBytes: number;
  sha256: string | null;
  sha256Source: string | null;
  minimumSupportedVersionCode: number;
  forceUpdate: boolean;
  githubReleaseId: number;
  githubAssetId: number;
  githubDownloadUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface SyncReleaseResponse {
  created: boolean;
  release: AppReleaseView;
}
