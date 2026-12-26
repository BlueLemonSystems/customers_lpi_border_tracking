import { HttpErrorResponse } from '@angular/common/http';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { PasswordResetService } from '../../core/auth/password-reset.service';

/**
 * ¿Olvidaste tu contraseña? Pide el correo y la API manda un enlace (vence en 30 minutos).
 * Siempre muestra el mismo mensaje, exista o no la cuenta, para no revelar qué correos están registrados.
 * Diseño: forgot-password del template Admina.
 */
@Component({
  selector: 'app-forgot-password',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.html',
})
export class ForgotPassword {
  private readonly api = inject(PasswordResetService);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
  });
  protected readonly submitted = signal(false);
  protected readonly loading = signal(false);
  protected readonly errorMessage = signal('');
  /** Mensaje de la API cuando ya se pidió el enlace. */
  protected readonly sent = signal('');

  protected invalid(): boolean {
    return this.submitted() && this.form.controls.email.invalid;
  }

  protected submit(): void {
    this.submitted.set(true);
    this.errorMessage.set('');
    if (this.form.invalid || this.loading()) {
      return;
    }
    this.loading.set(true);
    this.api
      .forgot(this.form.getRawValue().email.trim())
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (message) => this.sent.set(message),
        error: (error: HttpErrorResponse) => {
          const detail = error.status === 422 ? Object.values((error.error?.data ?? {}) as Record<string, string>)[0] : '';
          this.errorMessage.set(
            detail || error.error?.message || (error.status === 0 ? 'No hay conexión con el servidor' : 'No se pudo enviar la solicitud'),
          );
        },
      });
  }

  protected again(): void {
    this.sent.set('');
    this.submitted.set(false);
  }
}
