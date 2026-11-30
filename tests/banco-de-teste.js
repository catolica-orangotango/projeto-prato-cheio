// Banco usado pelos testes. Nunca é o de desenvolvimento: os testes apagam a tabela.
export const BANCO_DE_TESTE =
  process.env.DATABASE_URL_TESTE || 'postgres://pratocheio:pratocheio@localhost:5432/pratocheio_teste';
