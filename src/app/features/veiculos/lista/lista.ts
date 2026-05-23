import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VeiculoService } from '../../../core/services/veiculo.service';
import { ListarVeiculoResponse, MARCAS, BuscarVeiculoParams } from '../../../core/models/veiculo.model';

@Component({
  selector: 'app-veiculos-lista',
  imports: [RouterLink, CurrencyPipe, FormsModule],
  templateUrl: './lista.html',
  styleUrl: './lista.scss',
})
export class VeiculosLista implements OnInit {
  private veiculoService = inject(VeiculoService);

  veiculos = signal<ListarVeiculoResponse[]>([]);
  loading = signal(true);
  error = signal('');

  modalVisible = signal(false);
  private idParaExcluir = signal<string | null>(null);

  resultadoExclusao = signal<'sucesso' | 'erro' | null>(null);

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
        this.resultadoExclusao.set('sucesso');
        setTimeout(() => {
          this.resultadoExclusao.set(null);
          if (this.filtroAtivo()) {
            this.pesquisar();
          } else {
            this.carregar();
          }
        }, 2000);
      },
      error: () => {
        this.modalVisible.set(false);
        this.resultadoExclusao.set('erro');
      },
    });
  }

  cancelarExclusao(): void {
    this.modalVisible.set(false);
    this.idParaExcluir.set(null);
  }

  fecharResultado(): void {
    this.resultadoExclusao.set(null);
  }
}
