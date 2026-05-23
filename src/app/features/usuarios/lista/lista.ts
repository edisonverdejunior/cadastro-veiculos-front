import { Component, inject, OnInit, signal } from '@angular/core';
import { UsuarioService } from '../../../core/services/usuario.service';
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

  usuarios = signal<ListarUsuarioResponse[]>([]);
  loading = signal(true);
  error = signal('');

  modalVisible = signal(false);
  modalErro = signal('');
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
    this.modalErro.set('');
    this.modalVisible.set(true);
  }

  confirmarExclusao(): void {
    const id = this.idParaExcluir();
    if (!id) return;
    this.usuarioService.excluir(id).subscribe({
      next: () => {
        this.modalVisible.set(false);
        this.carregar();
      },
      error: () => this.modalErro.set('Erro ao excluir usuário. Tente novamente.'),
    });
  }

  cancelarExclusao(): void {
    this.modalVisible.set(false);
    this.idParaExcluir.set(null);
    this.modalErro.set('');
  }
}
