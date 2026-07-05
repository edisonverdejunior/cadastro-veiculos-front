import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  LoginRequest,
  LoginResponse,
  MfaSetupResponse,
  MfaStatusResponse,
  RecoveryCodesResponse,
} from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private readonly TOKEN_KEY = 'auth_token';
  private readonly apiUrl = `${environment.apiUrl}/api/Auth`;

  /** Token de pré-autenticação MFA — mantido apenas em memória (não persiste no localStorage). */
  private readonly mfaToken = signal<string | null>(null);

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, request).pipe(
      tap((response) => {
        if (response.mfaRequired) {
          this.mfaToken.set(response.mfaToken ?? null);
        } else {
          this.storeToken(response.token);
        }
      })
    );
  }

  /** Etapa 2: valida o código TOTP (ou de recuperação) usando o pré-auth token em memória. */
  verifyMfa(code: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.apiUrl}/login/mfa`, { mfaToken: this.mfaToken(), code })
      .pipe(
        tap((response) => {
          this.storeToken(response.token);
          this.mfaToken.set(null);
        })
      );
  }

  hasPendingMfa(): boolean {
    return this.mfaToken() !== null;
  }

  // ---- Cadastro / gestão do MFA (usuário autenticado) ----

  mfaStatus(): Observable<MfaStatusResponse> {
    return this.http.get<MfaStatusResponse>(`${this.apiUrl}/mfa/status`);
  }

  setupMfa(): Observable<MfaSetupResponse> {
    return this.http.post<MfaSetupResponse>(`${this.apiUrl}/mfa/setup`, {});
  }

  enableMfa(code: string): Observable<RecoveryCodesResponse> {
    return this.http.post<RecoveryCodesResponse>(`${this.apiUrl}/mfa/enable`, { code });
  }

  disableMfa(code: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/mfa/disable`, { code });
  }

  regenerateRecoveryCodes(code: string): Observable<RecoveryCodesResponse> {
    return this.http.post<RecoveryCodesResponse>(
      `${this.apiUrl}/mfa/recovery-codes/regenerate`,
      { code }
    );
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    this.mfaToken.set(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 > Date.now();
    } catch {
      return false;
    }
  }

  private storeToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }
}
