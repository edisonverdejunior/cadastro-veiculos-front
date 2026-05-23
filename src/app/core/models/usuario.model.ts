export interface CadastrarUsuarioRequest {
  nome: string;
  login: string;
  senha: string;
}

export interface CadastrarUsuarioResponse {
  id: string;
  nome: string;
  login: string;
}

export interface ListarUsuarioResponse {
  id: string;
  nome: string;
  login: string;
}

export interface ObterUsuarioResponse {
  id: string;
  nome: string;
  login: string;
}

export interface AtualizarUsuarioRequest {
  nome: string;
}

export interface AtualizarUsuarioResponse {
  id: string;
  nome: string;
}
