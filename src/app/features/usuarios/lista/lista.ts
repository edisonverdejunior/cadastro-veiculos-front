import { Component, inject, OnInit, signal } from '@angular/core';
import { UsuarioService } from '../../../core/services/usuario.service';
import { NotificacaoService } from '../../../core/services/notificacao.service';
import { ListarUsuarioResponse } from '../../../core/models/usuario.model';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-usuarios-lista',
  imports: [RouterLink],
  templateUrl: './lista.html',
  styleUrl: './lista.scss',
})
export class UsuariosLista implements OnInit {
  private usuarioService = inject(UsuarioService);
  private notificacao = inject(NotificacaoService);

  usuarios = signal<ListarUsuarioResponse[]>([]);
  loading = signal(true);
  error = signal('');

  modalVisible = signal(false);
  private idParaExcluir = signal<string | null>(null);

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    this.usuarioService.listar().subscribe({
      next: (data) => {
        this.usuarios.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Erro ao carregar usuários.');
        this.loading.set(false);
      },
    });
  }

  excluir(id: string): void {
    this.idParaExcluir.set(id);
    this.modalVisible.set(true);
  }

  confirmarExclusao(): void {
    const id = this.idParaExcluir();
    if (!id) return;
    this.usuarioService.excluir(id).subscribe({
      next: () => {
        this.modalVisible.set(false);
        this.notificacao.sucesso('Usuário excluído com sucesso.');
        this.carregar();
      },
      error: () => {
        this.modalVisible.set(false);
        this.notificacao.erro('Não foi possível excluir o usuário. Tente novamente.');
      },
    });
  }

  cancelarExclusao(): void {
    this.modalVisible.set(false);
    this.idParaExcluir.set(null);
  }

  resetarMfa(id: string): void {
    this.usuarioService.resetarMfa(id).subscribe({
      next: () => this.notificacao.sucesso('MFA do usuário resetado. Ele poderá cadastrar novamente.'),
      error: (err) => {
        const msg =
          err?.status === 403
            ? 'Apenas o administrador pode resetar o MFA de outro usuário.'
            : 'Não foi possível resetar o MFA.';
        this.notificacao.erro(msg);
      },
    });
  }
}
