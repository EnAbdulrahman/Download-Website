import { Injectable } from '@angular/core';
import { API_BASE_URL } from './api-config';

export interface AppRelease {
  versionName: string;
  releaseName: string;
  publishedAt: string;
  assetName: string;
  fileSizeBytes: number;
  sha256: string;
  versionCode: number;
  minimumSupportedVersionCode: number;
  forceUpdate: boolean;
}

export interface UpdateCheck {
  updateAvailable: boolean;
  forceUpdate: boolean;
  platform: string;
  latestVersion: string | null;
  latestVersionCode: number | null;
  minimumSupportedVersionCode: number | null;
  releaseNotes: string | null;
  downloadUrl: string | null;
  fileSizeBytes: number | null;
  sha256: string | null;
  publishedAt: string | null;
}

export interface SyncReleaseRequest {
  versionCode: number;
  minimumSupportedVersionCode: number;
  forceUpdate: boolean;
  sha256?: string;
}

export interface SyncReleaseResponse {
  created: boolean;
  release: AppRelease;
}

interface LoginResponse {
  accessToken: string;
}

@Injectable({ providedIn: 'root' })
export class ReleaseApi {
  private readonly baseUrl = API_BASE_URL.replace(/\/$/, '');

  async loginAsAdmin(email: string, password: string): Promise<string> {
    const response = await this.request<LoginResponse>('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.accessToken) {
      throw new Error('The login response did not include an access token.');
    }

    await this.verifyAdmin(response.accessToken);
    return response.accessToken;
  }

  async verifyAdmin(accessToken: string): Promise<void> {
    await this.request('/api/admin/me', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
  }

  async syncRelease(accessToken: string, request: SyncReleaseRequest): Promise<SyncReleaseResponse> {
    return this.request<SyncReleaseResponse>('/api/admin/app-updates/sync', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });
  }

  async getLatestRelease(): Promise<UpdateCheck> {
    const query = new URLSearchParams({ platform: 'ANDROID', currentVersionCode: '0' });
    return this.request<UpdateCheck>(`/api/app-updates/check?${query.toString()}`);
  }

  getDownloadUrl(path: string): string {
    const url = new URL(path, `${this.baseUrl}/`);
    const apiOrigin = new URL(this.baseUrl).origin;
    if (url.origin !== apiOrigin || url.pathname !== '/api/app-updates/download') {
      throw new Error('The API returned an invalid release download link.');
    }

    return url.toString();
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, options);
    const body = await response.text();
    let payload: unknown;

    try {
      payload = body ? JSON.parse(body) : null;
    } catch {
      payload = null;
    }

    if (!response.ok) {
      throw new Error(this.errorMessage(payload) ?? `Request failed with status ${response.status}.`);
    }

    if (payload === null) {
      throw new Error('The API returned an empty or invalid response.');
    }

    return payload as T;
  }

  private errorMessage(payload: unknown): string | null {
    if (typeof payload !== 'object' || payload === null || !('message' in payload)) {
      return null;
    }

    const message = payload.message;
    return typeof message === 'string' && message.length > 0 ? message : null;
  }
}
