import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { VeiculoService } from '../../../core/services/veiculo.service';
import { NotificacaoService } from '../../../core/services/notificacao.service';
import { CadastrarVeiculoRequest, MARCAS } from '../../../core/models/veiculo.model';

@Component({
  selector: 'app-veiculos-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './form.html',
  styleUrl: './form.scss',
})
export class VeiculosForm implements OnInit {
  private fb = inject(FormBuilder);
  private veiculoService = inject(VeiculoService);
  private notificacao = inject(NotificacaoService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  marcas = MARCAS;
  loading = signal(false);
  loadingDados = signal(false);
  error = signal('');
  id = signal<string | null>(null);

  form = this.fb.group({
    descricao: ['', [Validators.required]],
    marca: [null as number | null, [Validators.required]],
    modelo: ['', [Validators.required]],
    opcionais: [''],
    valor: [null as number | null],
  });

  get isEdicao(): boolean {
    return !!this.id();
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.id.set(id);
      this.loadingDados.set(true);
      this.veiculoService.obter(id).subscribe({
        next: (v) => {
          this.form.patchValue({
            descricao: v.descricao,
            marca: v.marca,
            modelo: v.modelo,
            opcionais: v.opcionais ?? '',
            valor: v.valor ?? null,
          });
          this.loadingDados.set(false);
        },
        error: () => {
          this.error.set('Erro ao carregar veículo.');
          this.loadingDados.set(false);
        },
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set('');

    const payload: CadastrarVeiculoRequest = {
      descricao: this.form.value.descricao!,
      marca: Number(this.form.value.marca),
      modelo: this.form.value.modelo!,
      opcionais: this.form.value.opcionais || undefined,
      valor: this.form.value.valor ?? undefined,
    };

    const editando = this.isEdicao;
    const op$ = editando
      ? this.veiculoService.atualizar(this.id()!, payload)
      : this.veiculoService.criar(payload);

    op$.subscribe({
      next: () => {
        this.notificacao.sucesso(
          editando ? 'Veículo atualizado com sucesso.' : 'Veículo cadastrado com sucesso.',
        );
        this.router.navigate(['/veiculos']);
      },
      error: (err) => {
        const mensagem = err.error?.detail || 'Erro ao salvar veículo.';
        this.error.set(mensagem);
        this.notificacao.erro(mensagem);
        this.loading.set(false);
      },
    });
  }
}
