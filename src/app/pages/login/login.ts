import { HttpErrorResponse } from '@angular/common/http';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { ApiResponse } from '../../core/models/api-response';
import { PORTAL } from '../../portal.config';

/**
 * Login del portal con el usuario y contraseña del contacto. Diseño: sign-in del template Admina.
 * Igual que el proyecto anterior: el usuario no tiene que ser un correo.
 */
@Component({
  selector: 'app-login',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  protected readonly loading = signal(false);
  protected readonly submitted = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly showPassword = signal(false);
  protected readonly year = new Date().getFullYear();
  protected readonly portal = PORTAL;

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required]],
    password: ['', [Validators.required]],
  });

  protected isInvalid(field: 'email' | 'password'): boolean {
    return this.submitted() && this.form.controls[field].invalid;
  }

  protected isValid(field: 'email' | 'password'): boolean {
    return this.submitted() && this.form.controls[field].valid;
  }

  protected togglePassword(): void {
    this.showPassword.update((value) => !value);
  }

  protected submit(): void {
    this.submitted.set(true);
    this.errorMessage.set('');
    if (this.form.invalid || this.loading()) {
      return;
    }

    const { email, password } = this.form.getRawValue();

    this.loading.set(true);
    this.auth
      .login({ email: email.trim(), password })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          this.router.navigate(['/starter']);
        },
        error: (error: HttpErrorResponse) => {
          const body = error.error as Partial<ApiResponse> | null;
          this.errorMessage.set(
            body?.message ||
              (error.status === 0 ? 'No hay conexión con el servidor' : 'No fue posible iniciar sesión'),
          );
        },
      });
  }
}
