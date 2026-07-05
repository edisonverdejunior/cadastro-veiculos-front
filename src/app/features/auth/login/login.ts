import { Component, inject, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  error = signal('');

  form = this.fb.group({
    login: ['', [Validators.required]],
    senha: ['', [Validators.required, Validators.minLength(6)]],
  });

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');
    this.authService.login(this.form.value as any).subscribe({
      next: (response) => {
        if (response.mfaRequired) {
          this.router.navigate(['/mfa']);
        } else {
          this.router.navigate(['/veiculos']);
        }
      },
      error: (err) => {
        const mensagem =
          err?.error?.message ||
          err?.error?.erro ||
          err?.message ||
          'Login ou senha inválidos.';
        this.error.set(mensagem);
        this.loading.set(false);
      },
    });
  }
}
