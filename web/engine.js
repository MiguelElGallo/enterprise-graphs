import { AsyncDuckDB, VoidLogger } from "@duckdb/duckdb-wasm";

// One cached binary per tab. A worker is disposable, including during an unbounded query.
let moduleURL;
async function binaryURL() {
  if (moduleURL) return moduleURL;
  const response = await fetch(
    new URL("engine.gz?v=" + __ENGINE__, import.meta.url),
  );
  if (!response.ok)
    throw Error("Could not download DuckDB (" + response.status + ").");
  const bytes = new Uint8Array(await response.arrayBuffer());
  const raw = new Blob([bytes]);
  const data =
    bytes[0] === 31 && bytes[1] === 139
      ? await new Response(
          raw.stream().pipeThrough(new DecompressionStream("gzip")),
        ).arrayBuffer()
      : bytes;
  moduleURL = URL.createObjectURL(
    new Blob([data], { type: "application/wasm" }),
  );
  return moduleURL;
}

export class Engine {
  worker = null;
  stop() {
    this.worker?.terminate();
    this.worker = null;
    this.abort?.(
      Error("Stopped. Your next run will start with the original tables."),
    );
  }
  async start() {
    const url = await binaryURL();
    const worker = (this.worker = new Worker(
      new URL("worker.js?v=" + __ENGINE__, import.meta.url),
    ));
    worker.onerror = (e) =>
      this.abort?.(Error(e.message || "DuckDB worker failed to start."));
    this.db = new AsyncDuckDB(new VoidLogger(), worker);
    await this.db.instantiate(url);
    await this.db.open({ query: { castBigIntToDouble: false } });
    return this.db.getVersion();
  }
  async guard(action, timeout) {
    let timer;
    try {
      return await Promise.race([
        new Promise((_, reject) => {
          this.abort = reject;
          timer = setTimeout(
            () =>
              reject(
                Error(
                  "Time limit reached. Try a smaller query or reset the SQL.",
                ),
              ),
            timeout,
          );
        }),
        action(),
      ]);
    } catch (error) {
      this.stop();
      throw error;
    } finally {
      clearTimeout(timer);
      this.abort = null;
    }
  }
  async execute(lesson, sql) {
    // Reset on every run. Edits to the sample data cannot leak into another run.
    const conn = await this.db.connect();
    try {
      await conn.query(
        "SET memory_limit='256MB'; SET enable_external_access=false;",
      );
      await conn.query("BEGIN TRANSACTION");
      await conn.query(lesson.setup);
      const table = await conn.query(sql);
      const cols = table.schema.fields.map((f) => f.name);
      const vectors = cols.map((_, i) => table.getChildAt(i));
      const data = Array.from(
        { length: Math.min(table.numRows, 100) },
        (_, row) =>
          vectors.map((col) => {
            const v = col.get(row);
            return v == null ? null : String(v);
          }),
      );
      await conn.query("ROLLBACK");
      return { cols, data, count: table.numRows };
    } finally {
      await conn.close();
    }
  }
}
