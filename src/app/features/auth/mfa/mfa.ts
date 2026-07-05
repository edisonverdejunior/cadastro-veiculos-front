import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-mfa',
  imports: [ReactiveFormsModule],
  templateUrl: './mfa.html',
  styleUrl: './mfa.scss',
})
export class Mfa implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  error = signal('');
  usarRecovery = signal(false);

  form = this.fb.group({
    code: ['', [Validators.required]],
  });

  ngOnInit(): void {
    // Sem pré-auth token em memória (ex.: refresh de página) não há como validar: volta ao login.
    if (!this.authService.hasPendingMfa()) {
      this.router.navigate(['/login']);
    }
  }

  alternarRecovery(): void {
    this.usarRecovery.update((v) => !v);
    this.error.set('');
    this.form.reset();
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');

    this.authService.verifyMfa(this.form.value.code!.trim()).subscribe({
      next: () => this.router.navigate(['/veiculos']),
      error: (err) => {
        this.error.set(err?.error?.message || 'Código inválido. Tente novamente.');
        this.loading.set(false);
        this.form.reset();
      },
    });
  }

  voltar(): void {
    this.authService.logout();
  }
}
