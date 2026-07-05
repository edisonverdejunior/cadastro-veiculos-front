import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CadastrarUsuarioRequest,
  CadastrarUsuarioResponse,
  ListarUsuarioResponse,
  ObterUsuarioResponse,
  AtualizarUsuarioRequest,
  AtualizarUsuarioResponse,
} from '../models/usuario.model';

@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/api/Usuarios`;

  criar(request: CadastrarUsuarioRequest): Observable<CadastrarUsuarioResponse> {
    return this.http.post<CadastrarUsuarioResponse>(this.baseUrl, request);
  }

  listar(): Observable<ListarUsuarioResponse[]> {
    return this.http.get<ListarUsuarioResponse[]>(this.baseUrl);
  }

  obter(id: string): Observable<ObterUsuarioResponse> {
    return this.http.get<ObterUsuarioResponse>(`${this.baseUrl}/${id}`);
  }

  atualizar(id: string, request: AtualizarUsuarioRequest): Observable<AtualizarUsuarioResponse> {
    return this.http.put<AtualizarUsuarioResponse>(`${this.baseUrl}/${id}`, request);
  }

  excluir(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  /** Reset administrativo de MFA (permitido apenas ao usuário "admin"). */
  resetarMfa(id: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${id}/mfa/reset`, {});
  }
}
