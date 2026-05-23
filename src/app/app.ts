import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './shared/navbar/navbar';
import { NotificacaoModal } from './shared/notificacao-modal/notificacao-modal';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, NotificacaoModal],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
