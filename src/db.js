// Conexão e schema do banco: PostgreSQL (ADR 0001).
// A interface (`query` devolvendo `{ rows }`) mantém o resto do código sem saber do driver.
import pg from 'pg';

// Padrão igual ao do docker-compose.yml; em outro ambiente, defina DATABASE_URL.
const URL_LOCAL = 'postgres://pratocheio:pratocheio@localhost:5432/pratocheio';

let pool;

function conexao() {
  if (!pool) {
    pool = new pg.Pool({ connectionString: process.env.DATABASE_URL || URL_LOCAL });
    // Sem este ouvinte, a queda de uma conexão ociosa derruba o processo.
    pool.on('error', (erro) => console.error('conexão com o banco perdida:', erro.message));
  }
  return pool;
}

/**
 * Executa uma consulta e devolve { rows }.
 * Use `?` como marcador de parâmetro (evita injeção de SQL); aqui vira $1, $2...
 *   query('SELECT * FROM doacoes WHERE id = ?', [id])
 */
export async function query(sql, valores = []) {
  let n = 0;
  const { rows } = await conexao().query(
    sql.replace(/\?/g, () => `$${++n}`),
    valores,
  );
  return { rows };
}

/** Cria o schema, se ainda não existir. Rodado por `npm run db:migrar` e ao subir o servidor. */
export async function migrar() {
  // shortcut: datas em TEXT (UTC), como antes; passar a date/timestamptz quando houver fuso por cidade.
  await query(`
    CREATE TABLE IF NOT EXISTS doacoes (
      id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      tipo        TEXT NOT NULL,
      quantidade  INTEGER NOT NULL,
      unidade     TEXT NOT NULL,
      validade    TEXT NOT NULL,
      status      TEXT NOT NULL DEFAULT 'disponivel',
      ong         TEXT,
      criada_em   TEXT NOT NULL DEFAULT to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD HH24:MI:SS'),
      aceita_em   TEXT,
      coletada_em TEXT,
      doador      TEXT
    )
  `);
  // Tabelas criadas antes da história 6 não têm a coluna do doador.
  await query('ALTER TABLE doacoes ADD COLUMN IF NOT EXISTS doador TEXT');
}

/** Apaga todos os dados. Usado pelos testes. */
export async function limparBanco() {
  await query('DELETE FROM doacoes');
}

export async function encerrar() {
  if (pool) {
    const aberto = pool;
    pool = undefined;
    await aberto.end();
  }
}
