import { Injectable, signal } from '@angular/core';

export type NotificacaoTipo = 'sucesso' | 'erro';

export interface NotificacaoEstado {
  tipo: NotificacaoTipo;
  titulo: string;
  mensagem: string;
}

const DURACAO_SUCESSO_MS = 2000;
const DURACAO_ERRO_MS = 3000;

@Injectable({ providedIn: 'root' })
export class NotificacaoService {
  readonly estado = signal<NotificacaoEstado | null>(null);

  private timerId: ReturnType<typeof setTimeout> | null = null;

  sucesso(mensagem: string, titulo = 'Sucesso'): void {
    this.exibir({ tipo: 'sucesso', titulo, mensagem }, DURACAO_SUCESSO_MS);
  }

  erro(mensagem: string, titulo = 'Erro'): void {
    this.exibir({ tipo: 'erro', titulo, mensagem }, DURACAO_ERRO_MS);
  }

  fechar(): void {
    this.cancelarTimer();
    this.estado.set(null);
  }

  private exibir(estado: NotificacaoEstado, duracaoMs: number): void {
    this.cancelarTimer();
    this.estado.set(estado);
    this.timerId = setTimeout(() => {
      this.estado.set(null);
      this.timerId = null;
    }, duracaoMs);
  }

  private cancelarTimer(): void {
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }
}
