const pool = require("./pool");

const MAX_RETRIES = 10;
const RETRY_DELAY_MS = 3000;

const initDB = async (attempt = 1) => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id           SERIAL PRIMARY KEY,
        title        VARCHAR(255) NOT NULL,
        description  TEXT,
        completed    BOOLEAN      NOT NULL DEFAULT FALSE,
        created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Trigger para atualizar updated_at automaticamente
    await pool.query(`
      CREATE OR REPLACE FUNCTION update_updated_at()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);

    await pool.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_trigger WHERE tgname = 'set_updated_at'
        ) THEN
          CREATE TRIGGER set_updated_at
          BEFORE UPDATE ON tasks
          FOR EACH ROW EXECUTE FUNCTION update_updated_at();
        END IF;
      END;
      $$;
    `);

    console.log("✅ Banco de dados inicializado com sucesso.");
  } catch (err) {
    console.error(`❌ Tentativa ${attempt}/${MAX_RETRIES} falhou:`, err.message);

    if (attempt >= MAX_RETRIES) {
      console.error("❌ Número máximo de tentativas atingido. Encerrando.");
      process.exit(1); // Falha explícita em vez de loop infinito
    }

    await new Promise((res) => setTimeout(res, RETRY_DELAY_MS));
    return initDB(attempt + 1);
  }
};

module.exports = initDB;
