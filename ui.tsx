import React, { useEffect, useState } from 'react';

export const slot = 'chat.drawer';
export const viewId = 'sqlite-explorer';

interface DbQueryResult {
  columns: string[];
  rows: Array<Record<string, unknown>>;
  durationMs: number;
  error?: string;
}

const SQL_KEYWORDS = [
  'SELECT', 'FROM', 'WHERE', 'LIMIT', 'ORDER BY', 'GROUP BY', 'COUNT(*)', 'INSERT', 'UPDATE', 'DELETE', 'PRAGMA',
];

async function runDbQuery(sql: string): Promise<DbQueryResult> {
  const api = (window as unknown as { electron?: { dbQuery?: (q: string) => Promise<DbQueryResult> } }).electron;
  if (!api?.dbQuery) {
    return { columns: [], rows: [], durationMs: 0, error: 'SQLite IPC unavailable in browser mode.' };
  }
  return api.dbQuery(sql);
}

export default function SqliteExplorerView({
  drawerData,
}: {
  readonly drawerData?: { initialTable?: string };
}): JSX.Element {
  const [tables, setTables] = useState<string[]>([]);
  const [activeTable, setActiveTable] = useState('');
  const [schemaCols, setSchemaCols] = useState<Array<{ name: string; type: string }>>([]);
  const [sql, setSql] = useState("SELECT name FROM sqlite_master WHERE type='table';");
  const [result, setResult] = useState<DbQueryResult>({ columns: [], rows: [], durationMs: 0 });
  const [sidebarWidth, setSidebarWidth] = useState(210);
  const [editorHeight, setEditorHeight] = useState(160);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const selectTable = async (tableName: string): Promise<void> => {
    setActiveTable(tableName);
    const q = `SELECT * FROM "${tableName}" LIMIT 100;`;
    setSql(q);
    const [info, data] = await Promise.all([runDbQuery(`PRAGMA table_info("${tableName}");`), runDbQuery(q)]);
    setSchemaCols(info.rows.map((r) => ({ name: String(r.name ?? ''), type: String(r.type ?? 'TEXT') })));
    setResult(data);
  };

  const loadTables = async (): Promise<void> => {
    const res = await runDbQuery("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;");
    const names = res.rows.map((r) => String(r.name ?? '')).filter(Boolean);
    setTables(names);
    const initial = drawerData?.initialTable && names.includes(drawerData.initialTable) ? drawerData.initialTable : names[0];
    if (initial && !activeTable) await selectTable(initial);
  };

  useEffect(() => {
    void loadTables();
  }, []);

  const handleSqlChange = (val: string): void => {
    setSql(val);
    const lastWord = val.split(/\s+/).pop()?.toUpperCase() ?? '';
    if (!lastWord) {
      setSuggestions([]);
      return;
    }
    const pool = [...SQL_KEYWORDS, ...tables, ...schemaCols.map((c) => c.name)];
    setSuggestions(pool.filter((item) => item.toUpperCase().startsWith(lastWord)).slice(0, 6));
  };

  return (
    <div style={{ display: 'flex', height: '100%', width: '100%', overflow: 'hidden', background: 'var(--ostro-surface, #141519)', color: 'var(--ostro-text, #e2e8f0)', fontSize: 12 }}>
      <aside style={{ width: sidebarWidth, flexShrink: 0, display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--ostro-border, #252529)', background: 'var(--ostro-surface, #1b1c20)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', fontSize: 11, fontWeight: 600, color: 'var(--ostro-muted, #cbd5e1)', borderBottom: '1px solid var(--ostro-border, #252529)' }}>
          <span>Tables ({tables.length})</span>
          <button
            type="button"
            onClick={() => void loadTables()}
            style={{ background: 'transparent', border: 'none', color: 'var(--ostro-muted, #94a3b8)', cursor: 'pointer', fontSize: 11 }}
          >
            Refresh
          </button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: 6 }}>
          {tables.map((t) => {
            const active = activeTable === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => void selectTable(t)}
                style={{
                  display: 'block',
                  width: '100%',
                  textAlign: 'left',
                  padding: '6px 8px',
                  marginBottom: 2,
                  borderRadius: 6,
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: 11,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  background: active ? '#38bdf8' : 'transparent',
                  color: active ? '#020617' : '#cbd5e1',
                  fontWeight: active ? 600 : 400,
                }}
              >
                {t}
              </button>
            );
          })}
        </div>
      </aside>

      <div
        onMouseDown={(e) => {
          const startX = e.clientX;
          const startW = sidebarWidth;
          const onMove = (ev: MouseEvent): void => setSidebarWidth(Math.max(140, Math.min(380, startW + ev.clientX - startX)));
          const onUp = (): void => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onUp);
          };
          window.addEventListener('mousemove', onMove);
          window.addEventListener('mouseup', onUp);
        }}
        style={{ width: 4, cursor: 'col-resize', background: 'var(--ostro-elevated, #252529)' }}
      />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', borderBottom: '1px solid var(--ostro-border, #252529)', background: 'var(--ostro-surface, #18191e)', padding: '6px 10px' }}>
          {schemaCols.map((c) => (
            <span key={c.name} style={{ flexShrink: 0, borderRadius: 4, background: 'var(--ostro-elevated, #25262e)', padding: '2px 6px', fontFamily: 'monospace', fontSize: 10, color: 'var(--ostro-text, #e2e8f0)' }}>
              {c.name} <span style={{ color: 'var(--ostro-muted, #94a3b8)' }}>{c.type}</span>
            </span>
          ))}
        </div>

        <div style={{ height: editorHeight, display: 'flex', flexDirection: 'column', padding: 10, background: 'var(--ostro-surface, #141519)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--ostro-muted, #94a3b8)' }}>SQL Query</span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                onClick={() => setSql('')}
                style={{ borderRadius: 6, border: '1px solid var(--ostro-border, #2c2d35)', background: 'var(--ostro-elevated, #25262e)', color: 'var(--ostro-muted, #cbd5e1)', padding: '4px 10px', cursor: 'pointer', fontSize: 11 }}
              >
                Clear
              </button>
              <button
                type="button"
                onClick={async () => setResult(await runDbQuery(sql))}
                style={{ borderRadius: 6, border: 'none', background: 'var(--ostro-elevated, #38bdf8)', color: '#020617', padding: '4px 12px', cursor: 'pointer', fontSize: 11, fontWeight: 600 }}
              >
                Execute
              </button>
            </div>
          </div>
          <textarea
            value={sql}
            onChange={(e) => handleSqlChange(e.target.value)}
            spellCheck={false}
            style={{
              flex: 1,
              resize: 'none',
              borderRadius: 6,
              border: '1px solid var(--ostro-border, #2c2d35)',
              background: 'var(--ostro-surface, #0f1014)',
              padding: 8,
              fontFamily: 'monospace',
              fontSize: 12,
              color: '#7dd3fc',
              outline: 'none',
            }}
          />
          {suggestions.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    const parts = sql.split(/\s+/);
                    parts[parts.length - 1] = s;
                    setSql(`${parts.join(' ')} `);
                    setSuggestions([]);
                  }}
                  style={{ borderRadius: 4, border: 'none', background: 'var(--ostro-elevated, #25262e)', color: '#fcd34d', padding: '2px 6px', fontFamily: 'monospace', fontSize: 10, cursor: 'pointer' }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        <div
          onMouseDown={(e) => {
            const startY = e.clientY;
            const startH = editorHeight;
            const onMove = (ev: MouseEvent): void => setEditorHeight(Math.max(100, Math.min(360, startH + ev.clientY - startY)));
            const onUp = (): void => {
              window.removeEventListener('mousemove', onMove);
              window.removeEventListener('mouseup', onUp);
            };
            window.addEventListener('mousemove', onMove);
            window.addEventListener('mouseup', onUp);
          }}
          style={{ height: 4, cursor: 'row-resize', background: 'var(--ostro-elevated, #252529)' }}
        />

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: 'var(--ostro-surface, #16171a)' }}>
          <div style={{ borderBottom: '1px solid var(--ostro-border, #252529)', padding: '6px 10px', fontSize: 11, color: 'var(--ostro-muted, #94a3b8)' }}>
            <strong style={{ color: 'var(--ostro-text, #fff)' }}>Result</strong> · {result.rows.length} rows in {result.durationMs} ms
            {result.error && <span style={{ marginLeft: 10, color: '#fb7185' }}>{result.error}</span>}
          </div>
          <div style={{ flex: 1, overflow: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontFamily: 'monospace', fontSize: 11 }}>
              <thead style={{ position: 'sticky', top: 0, background: 'var(--ostro-surface, #1e1e22)', color: 'var(--ostro-muted, #cbd5e1)' }}>
                <tr>
                  {result.columns.map((col) => (
                    <th key={col} style={{ borderBottom: '1px solid var(--ostro-border, #2c2d35)', borderRight: '1px solid var(--ostro-border, #2c2d35)', padding: '5px 8px', fontWeight: 600 }}>
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid var(--ostro-border, #252529)' }}>
                    {result.columns.map((col) => (
                      <td
                        key={col}
                        style={{ maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', borderRight: '1px solid var(--ostro-border, #252529)', padding: '4px 8px', color: 'var(--ostro-muted, #cbd5e1)' }}
                      >
                        {row[col] === null || row[col] === undefined ? 'NULL' : String(row[col])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export const extraSlots = [
  { slot: 'settings.section', viewId, Component: SqliteExplorerView },
];
