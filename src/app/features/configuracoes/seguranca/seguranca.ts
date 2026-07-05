import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import QRCode from 'qrcode';
import { AuthService } from '../../../core/services/auth.service';
import { NotificacaoService } from '../../../core/services/notificacao.service';
import { MfaStatusResponse } from '../../../core/models/auth.model';

@Component({
  selector: 'app-seguranca',
  imports: [ReactiveFormsModule],
  templateUrl: './seguranca.html',
  styleUrl: './seguranca.scss',
})
export class Seguranca implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private notificacao = inject(NotificacaoService);

  loading = signal(true);
  processando = signal(false);
  status = signal<MfaStatusResponse | null>(null);

  // Dados do enrollment em andamento
  setupSecret = signal<string | null>(null);
  qrCodeDataUrl = signal<string | null>(null);

  // Códigos de recuperação exibidos uma única vez após ativar/regerar
  recoveryCodes = signal<string[] | null>(null);

  enrollForm = this.fb.group({ code: ['', [Validators.required]] });
  manageForm = this.fb.group({ code: ['', [Validators.required]] });

  ngOnInit(): void {
    this.carregarStatus();
  }

  private carregarStatus(): void {
    this.loading.set(true);
    this.authService.mfaStatus().subscribe({
      next: (s) => {
        this.status.set(s);
        this.loading.set(false);
      },
      error: () => {
        this.notificacao.erro('Não foi possível carregar o status do MFA.');
        this.loading.set(false);
      },
    });
  }

  iniciarCadastro(): void {
    this.processando.set(true);
    this.recoveryCodes.set(null);
    this.authService.setupMfa().subscribe({
      next: async (resp) => {
        this.setupSecret.set(resp.secret);
        this.qrCodeDataUrl.set(await QRCode.toDataURL(resp.otpAuthUri, { margin: 1, width: 240 }));
        this.processando.set(false);
      },
      error: (err) => {
        this.notificacao.erro(err?.error?.message || 'Não foi possível iniciar o cadastro do MFA.');
        this.processando.set(false);
      },
    });
  }

  confirmarAtivacao(): void {
    if (this.enrollForm.invalid) return;
    this.processando.set(true);
    this.authService.enableMfa(this.enrollForm.value.code!.trim()).subscribe({
      next: (resp) => {
        this.recoveryCodes.set(resp.recoveryCodes);
        this.limparEnrollment();
        this.enrollForm.reset();
        this.processando.set(false);
        this.notificacao.sucesso('MFA ativado com sucesso.');
        this.carregarStatus();
      },
      error: (err) => {
        this.notificacao.erro(err?.error?.message || 'Código inválido.');
        this.processando.set(false);
      },
    });
  }

  cancelarCadastro(): void {
    this.limparEnrollment();
    this.enrollForm.reset();
  }

  regenerar(): void {
    if (this.manageForm.invalid) return;
    this.processando.set(true);
    this.authService.regenerateRecoveryCodes(this.manageForm.value.code!.trim()).subscribe({
      next: (resp) => {
        this.recoveryCodes.set(resp.recoveryCodes);
        this.manageForm.reset();
        this.processando.set(false);
        this.notificacao.sucesso('Novos códigos de recuperação gerados.');
        this.carregarStatus();
      },
      error: (err) => {
        this.notificacao.erro(err?.error?.message || 'Código inválido.');
        this.processando.set(false);
      },
    });
  }

  desativar(): void {
    if (this.manageForm.invalid) return;
    this.processando.set(true);
    this.authService.disableMfa(this.manageForm.value.code!.trim()).subscribe({
      next: () => {
        this.manageForm.reset();
        this.recoveryCodes.set(null);
        this.processando.set(false);
        this.notificacao.sucesso('MFA desativado.');
        this.carregarStatus();
      },
      error: (err) => {
        this.notificacao.erro(err?.error?.message || 'Código inválido.');
        this.processando.set(false);
      },
    });
  }

  copiarCodigos(): void {
    const codes = this.recoveryCodes();
    if (!codes) return;
    navigator.clipboard.writeText(codes.join('\n')).then(
      () => this.notificacao.sucesso('Códigos copiados.'),
      () => this.notificacao.erro('Não foi possível copiar.')
    );
  }

  private limparEnrollment(): void {
    this.setupSecret.set(null);
    this.qrCodeDataUrl.set(null);
  }
}
