import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

/**
 * Agrega "Authorization: Bearer <token>" a las peticiones a la API
 * y cierra la sesión (va al login) si la API responde "Bad Credentials" (x003),
 * también cuando el token ya venció con la página abierta.
 */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const isApi = request.url.startsWith(environment.apiUrl);
  const token = auth.token();

  if (isApi && token) {
    request = request.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      // Con token vencido isAuthenticated() ya es false: basta con que haya token para cerrar la sesión.
      if (isApi && error.error?.code === 'x003' && token) {
        auth.logout();
      }
      return throwError(() => error);
    }),
  );
};
