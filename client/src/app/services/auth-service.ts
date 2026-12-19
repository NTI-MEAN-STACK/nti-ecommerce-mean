import { HttpClient, httpResource } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiAuthResponse, ApiUserResponse, JwtPayload } from '../models/iuser';

const TOKEN_KEY = 'token';
const PENDING_EMAIL_KEY = 'pendingEmail';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  readonly apiLink = `${environment.apiLink}/auth`;

  readonly token = signal<string | null>(localStorage.getItem(TOKEN_KEY));
  readonly loadProfile = signal<boolean>(false);

  readonly profile = httpResource<ApiUserResponse>(() =>
    this.loadProfile() && this.token() ? `${this.apiLink}/me` : undefined
  );

  getToken(): string | null {
    return this.token() ?? localStorage.getItem(TOKEN_KEY);
  }

  isLogged(): boolean {
    return !!this.getToken();
  }

  setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
    this.token.set(token);
  }

  setPendingEmail(email: string): void {
    sessionStorage.setItem(PENDING_EMAIL_KEY, email);
  }

  getPendingEmail(): string {
    return sessionStorage.getItem(PENDING_EMAIL_KEY) || '';
  }

  clearPendingEmail(): void {
    sessionStorage.removeItem(PENDING_EMAIL_KEY);
  }

  getPayloadFromToken(): JwtPayload | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const base64Payload = token.split('.')[1];
      if (!base64Payload) return null;
      return JSON.parse(atob(base64Payload)) as JwtPayload;
    } catch {
      return null;
    }
  }

  isAdmin(): boolean {
    return this.getPayloadFromToken()?.role === 'admin';
  }

  logout(redirectTo = '/auth/login'): void {
    localStorage.removeItem(TOKEN_KEY);
    this.token.set(null);
    this.loadProfile.set(false);
    this.router.navigateByUrl(redirectTo);
  }

  async signup(body: {
    name: string;
    email: string;
    password: string;
  }): Promise<ApiAuthResponse> {
    return firstValueFrom(
      this.http.post<ApiAuthResponse>(`${this.apiLink}/signup`, body)
    );
  }

  async confirmEmail(body: {
    email: string;
    confirmOTP: string;
  }): Promise<ApiAuthResponse> {
    return firstValueFrom(
      this.http.post<ApiAuthResponse>(`${this.apiLink}/confirm-email`, body)
    );
  }

  async resendOTP(body: { email: string }): Promise<ApiAuthResponse> {
    return firstValueFrom(
      this.http.post<ApiAuthResponse>(`${this.apiLink}/resend-otp`, body)
    );
  }

  async login(body: { email: string; password: string }): Promise<ApiAuthResponse> {
    const res = await firstValueFrom(
      this.http.post<ApiAuthResponse>(`${this.apiLink}/login`, body)
    );
    if (res.token) {
      this.setToken(res.token);
    }
    return res;
  }

  async forgetPassword(body: { email: string }): Promise<ApiAuthResponse> {
    return firstValueFrom(
      this.http.post<ApiAuthResponse>(`${this.apiLink}/forget-password`, body)
    );
  }

  async resetPassword(
    token: string,
    body: { password: string }
  ): Promise<ApiAuthResponse> {
    return firstValueFrom(
      this.http.post<ApiAuthResponse>(
        `${this.apiLink}/reset-password/${token}`,
        body
      )
    );
  }
}
