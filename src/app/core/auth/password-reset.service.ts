import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response';
import { PORTAL } from '../../portal.config';

/** Datos del enlace vigente: a quién pertenece (correo enmascarado) y las reglas de la contraseña. */
export interface ResetCheck {
  name: string;
  email: string;
  min: number;
  max: number;
  spaces: boolean;
}

/**
 * ¿Olvidaste tu contraseña? (rutas públicas del API, ver docs/RESTABLECER_CONTRASENA.md del API):
 * pedir el enlace por correo, validar el token del enlace y guardar la contraseña nueva.
 */
@Injectable({ providedIn: 'root' })
export class PasswordResetService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/${PORTAL.loginPath}`;

  forgot(email: string): Observable<string> {
    return this.http
      .post<ApiResponse<{ mensaje: string }>>(`${this.base}/forgot_password`, { email })
      .pipe(map((r) => r.data.mensaje));
  }

  check(token: string): Observable<ResetCheck> {
    return this.http.post<ApiResponse<ResetCheck>>(`${this.base}/reset_password/check`, { token }).pipe(map((r) => r.data));
  }

  reset(token: string, password: string, passwordConfirm: string): Observable<string> {
    return this.http
      .post<ApiResponse<{ mensaje: string }>>(`${this.base}/reset_password`, { token, password, password_confirm: passwordConfirm })
      .pipe(map((r) => r.data.mensaje));
  }
}
