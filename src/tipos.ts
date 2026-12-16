// Tipos que os motores copiados do Fuseco usam (src/tipos.ts e src/orquestra/contratos.ts de lá).
export interface ModeloIa {
  id: string;
  nome: string;
  esforcos: string[];
  padrao?: boolean;
}

export interface ConfigMcp {
  command: string;
  args: string[];
  env?: Record<string, string>;
}
