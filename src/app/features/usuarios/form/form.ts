import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { UsuarioService } from '../../../core/services/usuario.service';
import { NotificacaoService } from '../../../core/services/notificacao.service';

@Component({
  selector: 'app-usuarios-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './form.html',
  styleUrl: './form.scss',
})
export class UsuariosForm implements OnInit {
  private fb = inject(FormBuilder);
  private usuarioService = inject(UsuarioService);
  private notificacao = inject(NotificacaoService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  loading = signal(false);
  loadingDados = signal(false);
  error = signal('');
  id = signal<string | null>(null);

  form = this.fb.group({
    nome: ['', [Validators.required]],
  });

  get isEdicao(): boolean {
    return !!this.id();
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.id.set(id);
      this.loadingDados.set(true);
      this.usuarioService.obter(id).subscribe({
        next: (u) => {
          this.form.patchValue({ nome: u.nome });
          this.loadingDados.set(false);
        },
        error: () => {
          this.error.set('Erro ao carregar usuário.');
          this.loadingDados.set(false);
        },
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');

    const payload = { nome: this.form.value.nome! };

    this.usuarioService.atualizar(this.id()!, payload).subscribe({
      next: () => {
        this.notificacao.sucesso('Usuário atualizado com sucesso.');
        this.router.navigate(['/usuarios']);
      },
      error: (err) => {
        const mensagem = err.error?.detail || 'Erro ao salvar usuário.';
        this.error.set(mensagem);
        this.notificacao.erro(mensagem);
        this.loading.set(false);
      },
    });
  }
}
