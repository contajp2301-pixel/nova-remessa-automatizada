export type Cargo =
  | "administrador"
  | "gerente"
  | "funcionario"
  | "visualizador";

/** Lista ordenada para selects e validação. */
export const CARGOS_ORDEM: Cargo[] = [
  "administrador",
  "gerente",
  "funcionario",
  "visualizador",
];

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  cargo: Cargo;
  /** Iniciais ou monograma quando não há foto */
  avatar?: string;
  /** URL da foto de perfil (ex.: Google) */
  imagemUrl?: string | null;
}

export interface Venda {
  id: number;
  nomeCliente: string;
  valorTotal: number;
  dataVenda: string;
  status: "Pago" | "Pendente" | "Cancelado";
  formaPagamento: "PIX" | "Cartão" | "Dinheiro" | "Boleto";
  observacoes: string;
  usuarioId: string;
  usuarioNome: string;
}

export interface Reinvestimento {
  id: number;
  descricao: string;
  valor: number;
  data: string;
  observacoes: string;
  usuarioId: string;
  usuarioNome: string;
}

export interface DadosUsuario {
  vendas: Venda[];
  reinvestimentos: Reinvestimento[];
  creditosBase: number;
}

export type TipoNotificacao = "inicio_operacoes" | "fim_operacoes";

export interface Notificacao {
  id: string;
  tipo: TipoNotificacao;
  usuarioId: string;
  usuarioNome: string;
  cargo: Cargo;
  timestamp: string;
  data: string;
  totalVendas?: number;
  quantidadeVendas?: number;
  totalReinvestido?: number;
  quantidadeReinvestimentos?: number;
  lucroFinal?: number;
  lida: boolean;
}

export interface StatusOperacao {
  usuarioId: string;
  ativo: boolean;
  inicioTimestamp?: string;
}

export interface HistoricoOperacao {
  id: string;
  usuarioId: string;
  usuarioNome: string;
  data: string;
  inicioTimestamp: string;
  fimTimestamp: string;
  vendas: Venda[];
  reinvestimentos: Reinvestimento[];
  totalVendas: number;
  quantidadeVendas: number;
  totalReinvestido: number;
  quantidadeReinvestimentos: number;
  lucroFinal: number;
}
