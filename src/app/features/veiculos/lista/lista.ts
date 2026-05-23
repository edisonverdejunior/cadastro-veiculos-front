import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VeiculoService } from '../../../core/services/veiculo.service';
import { NotificacaoService } from '../../../core/services/notificacao.service';
import { ListarVeiculoResponse, MARCAS, BuscarVeiculoParams } from '../../../core/models/veiculo.model';

@Component({
  selector: 'app-veiculos-lista',
  imports: [RouterLink, CurrencyPipe, FormsModule],
  templateUrl: './lista.html',
  styleUrl: './lista.scss',
})
export class VeiculosLista implements OnInit {
  private veiculoService = inject(VeiculoService);
  private notificacao = inject(NotificacaoService);

  veiculos = signal<ListarVeiculoResponse[]>([]);
  loading = signal(true);
  error = signal('');

  modalVisible = signal(false);
  private idParaExcluir = signal<string | null>(null);

  filtroAtivo = signal(false);
  buscaAberta = signal(false);
  marcas = MARCAS;

  filtro: BuscarVeiculoParams = {
    descricao: '',
    marca: undefined,
    modelo: '',
    opcionais: '',
  };

  ngOnInit(): void {
    this.carregar();
  }

  carregar(): void {
    this.loading.set(true);
    this.error.set('');
    this.veiculoService.listar().subscribe({
      next: (data) => {
        this.veiculos.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Erro ao carregar veículos.');
        this.loading.set(false);
      },
    });
  }

  pesquisar(): void {
    this.loading.set(true);
    this.error.set('');
    this.veiculoService.buscar(this.filtro).subscribe({
      next: (data) => {
        this.veiculos.set(data);
        this.filtroAtivo.set(true);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Erro ao buscar veículos.');
        this.loading.set(false);
      },
    });
  }

  limparFiltro(): void {
    this.filtro = { descricao: '', marca: undefined, modelo: '', opcionais: '' };
    this.filtroAtivo.set(false);
    this.carregar();
  }

  getNomeMarca(id: number): string {
    return MARCAS.find((m) => m.id === id)?.nome ?? `Marca ${id}`;
  }

  excluir(id: string): void {
    this.idParaExcluir.set(id);
    this.modalVisible.set(true);
  }

  confirmarExclusao(): void {
    const id = this.idParaExcluir();
    if (!id) return;
    this.veiculoService.excluir(id).subscribe({
      next: () => {
        this.modalVisible.set(false);
        this.notificacao.sucesso('Veículo excluído com sucesso.');
        if (this.filtroAtivo()) {
          this.pesquisar();
        } else {
          this.carregar();
        }
      },
      error: () => {
        this.modalVisible.set(false);
        this.notificacao.erro('Não foi possível excluir o veículo. Tente novamente.');
      },
    });
  }

  cancelarExclusao(): void {
    this.modalVisible.set(false);
    this.idParaExcluir.set(null);
  }
}
