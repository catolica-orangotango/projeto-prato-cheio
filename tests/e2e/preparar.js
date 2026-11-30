// Esvazia o banco de teste antes dos testes de fluxo (o PostgreSQL guarda a execução anterior).
import { migrar, limparBanco, encerrar } from '../../src/db.js';
import { BANCO_DE_TESTE } from '../banco-de-teste.js';

export default async function preparar() {
  process.env.DATABASE_URL = BANCO_DE_TESTE;
  await migrar();
  await limparBanco();
  await encerrar();
}
