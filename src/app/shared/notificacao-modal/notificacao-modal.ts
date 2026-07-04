import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NotificacaoService } from '../../core/services/notificacao.service';

@Component({
  selector: 'app-notificacao-modal',
  templateUrl: './notificacao-modal.html',
  styleUrl: './notificacao-modal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificacaoModal {
  readonly notificacao = inject(NotificacaoService);
}
