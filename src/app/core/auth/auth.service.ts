import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PORTAL } from '../../portal.config';
import { ApiResponse } from '../models/api-response';
import { LoginRequest, LoginResponse, MenuItem, PermissionsPayload, TokenPayload } from '../models/auth.models';
import { decodeJwt, isJwtExpired } from './jwt.util';

/**
 * Sesión del contacto: login, tokens y menú (AuthService + UserService del proyecto anterior).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly tokenSignal = signal<string | null>(localStorage.getItem(environment.tokenKey));
  private readonly permissionsSignal = signal<string | null>(localStorage.getItem(environment.permissionsKey));

  readonly token = this.tokenSignal.asReadonly();
  readonly payload = computed(() => decodeJwt<TokenPayload>(this.tokenSignal()));
  readonly permissions = computed(() => decodeJwt<PermissionsPayload>(this.permissionsSignal()));
  readonly user = computed(() => this.payload()?.data ?? null);
  readonly menu = computed<MenuItem[]>(() => this.permissions()?.menu ?? []);

  /** POST {loginPath}/login — guarda los tokens si la API responde con éxito. */
  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<ApiResponse<LoginResponse>>(`${environment.apiUrl}/${PORTAL.loginPath}/login`, request)
      .pipe(
        map((response) => {
          this.saveSession(response.data.token, response.data.owlpl);
          return response.data;
        }),
      );
  }

  /** Sesión válida y del portal de este frontend. */
  isAuthenticated(): boolean {
    return !isJwtExpired(this.tokenSignal()) && this.user()?.portal === PORTAL.key;
  }

  logout(): void {
    this.clearSession();
    this.router.navigate(['/login']);
  }

  clearSession(): void {
    localStorage.removeItem(environment.tokenKey);
    localStorage.removeItem(environment.permissionsKey);
    this.tokenSignal.set(null);
    this.permissionsSignal.set(null);
  }

  private saveSession(token: string, owlpl: string): void {
    localStorage.setItem(environment.tokenKey, token);
    localStorage.setItem(environment.permissionsKey, owlpl);
    this.tokenSignal.set(token);
    this.permissionsSignal.set(owlpl);
  }
}
