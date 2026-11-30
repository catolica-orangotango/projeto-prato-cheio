import { BANCO_DE_TESTE } from './tests/banco-de-teste.js';

export default {
  test: {
    // Banco de teste separado: os testes apagam a tabela.
    env: { DATABASE_URL: BANCO_DE_TESTE },
    // `npm run test:cobertura` gera o relatório em coverage/ (abra coverage/index.html).
    coverage: {
      include: ['src/**/*.js'],
      exclude: ['src/server.js'],
      // json-summary e json alimentam o comentário de cobertura no PR (CI).
      reporter: ['text', 'html', 'json-summary', 'json'],
      reportOnFailure: true,
    },
  },
};
