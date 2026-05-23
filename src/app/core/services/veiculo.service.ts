import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CadastrarVeiculoRequest,
  AdicionarVeiculoResponse,
  ListarVeiculoResponse,
  ObterVeiculoResponse,
  AtualizarVeiculoRequest,
  AtualizarVeiculoResponse,
  BuscarVeiculoParams,
} from '../models/veiculo.model';

@Injectable({ providedIn: 'root' })
export class VeiculoService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/api/Veiculos`;

  criar(request: CadastrarVeiculoRequest): Observable<AdicionarVeiculoResponse> {
    return this.http.post<AdicionarVeiculoResponse>(this.baseUrl, request);
  }

  listar(): Observable<ListarVeiculoResponse[]> {
    return this.http.get<ListarVeiculoResponse[]>(this.baseUrl);
  }

  buscar(params: BuscarVeiculoParams): Observable<ListarVeiculoResponse[]> {
    let httpParams = new HttpParams();
    if (params.descricao) httpParams = httpParams.set('descricao', params.descricao);
    if (params.marca != null) httpParams = httpParams.set('marca', params.marca.toString());
    if (params.modelo) httpParams = httpParams.set('modelo', params.modelo);
    if (params.opcionais) httpParams = httpParams.set('opcionais', params.opcionais);
    return this.http.get<ListarVeiculoResponse[]>(`${this.baseUrl}/buscar`, { params: httpParams });
  }

  obter(id: string): Observable<ObterVeiculoResponse> {
    return this.http.get<ObterVeiculoResponse>(`${this.baseUrl}/${id}`);
  }

  atualizar(id: string, request: AtualizarVeiculoRequest): Observable<AtualizarVeiculoResponse> {
    return this.http.put<AtualizarVeiculoResponse>(`${this.baseUrl}/${id}`, request);
  }

  excluir(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
