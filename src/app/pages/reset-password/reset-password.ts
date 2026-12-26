import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { PasswordResetService, ResetCheck } from '../../core/auth/password-reset.service';

type State = 'checking' | 'invalid' | 'form' | 'done';

/**
 * Nueva contraseña desde el enlace del correo (#/reset-password?token=...). Primero valida el token;
 * si venció o ya se usó, ofrece pedir otro. Las reglas (largo, espacios) vienen de la API.
 */
@Component({
  selector: 'app-reset-password',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [RouterLink],
  templateUrl: './reset-password.html',
  styles: `
    .toggle-password { font-size: 1.25rem; }
  `,
})
export class ResetPassword {
  private readonly api = inject(PasswordResetService);
  private readonly token = inject(ActivatedRoute).snapshot.queryParamMap.get('token') ?? '';

  protected readonly state = signal<State>('checking');
  protected readonly info = signal<ResetCheck | null>(null);
  protected readonly password = signal('');
  protected readonly confirm = signal('');
  protected readonly show = signal(false);
  protected readonly submitted = signal(false);
  protected readonly saving = signal(false);
  protected readonly errors = signal<Record<string, string>>({});
  protected readonly message = signal('');

  /** Errores en el navegador, con las mismas reglas que la API. */
  protected readonly localErrors = computed(() => {
    const rules = this.info();
    const errors: Record<string, string> = {};
    if (!rules) {
      return errors;
    }
    const value = this.password();
    if (!value.trim()) {
      errors['password'] = 'La contraseña nueva es obligatoria.';
    } else if (value.length < rules.min || value.length > rules.max) {
      errors['password'] = `La contraseña debe tener de ${rules.min} a ${rules.max} caracteres.`;
    } else if (!rules.spaces && /\s/.test(value)) {
      errors['password'] = 'La contraseña no puede llevar espacios.';
    }
    if (value !== this.confirm()) {
      errors['password_confirm'] = 'La confirmación no coincide con la contraseña nueva.';
    }
    return errors;
  });

  protected readonly shownErrors = computed(() => (this.submitted() ? { ...this.localErrors(), ...this.errors() } : this.errors()));

  constructor() {
    if (!/^[a-f0-9]{64}$/.test(this.token)) {
      this.state.set('invalid');
      return;
    }
    this.api.check(this.token).subscribe({
      next: (info) => {
        this.info.set(info);
        this.state.set('form');
      },
      error: (error: HttpErrorResponse) => {
        this.message.set(error.status === 429 ? error.error?.message : '');
        this.state.set('invalid');
      },
    });
  }

  protected setPassword(value: string): void {
    this.password.set(value);
    this.errors.set({});
  }

  protected setConfirm(value: string): void {
    this.confirm.set(value);
    this.errors.set({});
  }

  protected submit(): void {
    this.submitted.set(true);
    this.message.set('');
    if (Object.keys(this.localErrors()).length > 0 || this.saving()) {
      return;
    }
    this.saving.set(true);
    this.api
      .reset(this.token, this.password(), this.confirm())
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (message) => {
          this.message.set(message);
          this.state.set('done');
        },
        error: (error: HttpErrorResponse) => {
          if (error.status === 422 && error.error?.data) {
            this.errors.set(error.error.data as Record<string, string>);
          } else if (error.status === 410) {
            this.state.set('invalid');
          } else {
            this.message.set(error.error?.message || (error.status === 0 ? 'No hay conexión con el servidor' : 'No se pudo cambiar la contraseña'));
          }
        },
      });
  }
}
