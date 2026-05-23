export interface CadastrarVeiculoRequest {
  descricao: string;
  marca: number;
  modelo: string;
  opcionais?: string;
  valor?: number;
}

export interface AdicionarVeiculoResponse {
  id: string;
  descricao: string;
  marca: number;
  modelo: string;
}

export interface ListarVeiculoResponse {
  id: string;
  descricao: string;
  marca: number;
  modelo: string;
  opcionais?: string;
  valor?: number;
}

export interface ObterVeiculoResponse {
  id: string;
  descricao: string;
  marca: number;
  modelo: string;
  opcionais?: string;
  valor?: number;
}

export interface AtualizarVeiculoRequest {
  descricao: string;
  marca: number;
  modelo: string;
  opcionais?: string;
  valor?: number;
}

export interface AtualizarVeiculoResponse {
  id: string;
  descricao: string;
  marca: number;
  modelo: string;
}

export interface BuscarVeiculoParams {
  descricao?: string;
  marca?: number;
  modelo?: string;
  opcionais?: string;
}

export const MARCAS: { id: number; nome: string }[] = [
  { id: 1, nome: 'Toyota' },
  { id: 2, nome: 'Honda' },
  { id: 3, nome: 'Hyundai' },
  { id: 4, nome: 'Volkswagen' },
  { id: 5, nome: 'Chevrolet' },
  { id: 6, nome: 'Ford' },
  { id: 7, nome: 'BMW' },
  { id: 8, nome: 'Mercedes' },
  { id: 9, nome: 'Audi' },
  { id: 10, nome: 'Fiat' },
  { id: 11, nome: 'Renault' },
  { id: 12, nome: 'Peugeot' },
  { id: 13, nome: 'Nissan' },
  { id: 14, nome: 'Kia' },
  { id: 15, nome: 'Jeep' },
];
