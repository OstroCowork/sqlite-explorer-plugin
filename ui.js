"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// extensions/plugins/sqlite-explorer-plugin/ui.tsx
var ui_exports = {};
__export(ui_exports, {
  default: () => SqliteExplorerView,
  extraSlots: () => extraSlots,
  slot: () => slot,
  viewId: () => viewId
});
module.exports = __toCommonJS(ui_exports);
var import_react = require("react");
var import_jsx_runtime = require("react/jsx-runtime");
var slot = "chat.drawer";
var viewId = "sqlite-explorer";
var SQL_KEYWORDS = [
  "SELECT",
  "FROM",
  "WHERE",
  "LIMIT",
  "ORDER BY",
  "GROUP BY",
  "COUNT(*)",
  "INSERT",
  "UPDATE",
  "DELETE",
  "PRAGMA"
];
async function runDbQuery(sql) {
  const api = window.electron;
  if (!api?.dbQuery) {
    return { columns: [], rows: [], durationMs: 0, error: "SQLite IPC unavailable in browser mode." };
  }
  return api.dbQuery(sql);
}
function SqliteExplorerView({
  drawerData
}) {
  const [tables, setTables] = (0, import_react.useState)([]);
  const [activeTable, setActiveTable] = (0, import_react.useState)("");
  const [schemaCols, setSchemaCols] = (0, import_react.useState)([]);
  const [sql, setSql] = (0, import_react.useState)("SELECT name FROM sqlite_master WHERE type='table';");
  const [result, setResult] = (0, import_react.useState)({ columns: [], rows: [], durationMs: 0 });
  const [sidebarWidth, setSidebarWidth] = (0, import_react.useState)(210);
  const [editorHeight, setEditorHeight] = (0, import_react.useState)(160);
  const [suggestions, setSuggestions] = (0, import_react.useState)([]);
  const selectTable = async (tableName) => {
    setActiveTable(tableName);
    const q = `SELECT * FROM "${tableName}" LIMIT 100;`;
    setSql(q);
    const [info, data] = await Promise.all([runDbQuery(`PRAGMA table_info("${tableName}");`), runDbQuery(q)]);
    setSchemaCols(info.rows.map((r) => ({ name: String(r.name ?? ""), type: String(r.type ?? "TEXT") })));
    setResult(data);
  };
  const loadTables = async () => {
    const res = await runDbQuery("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;");
    const names = res.rows.map((r) => String(r.name ?? "")).filter(Boolean);
    setTables(names);
    const initial = drawerData?.initialTable && names.includes(drawerData.initialTable) ? drawerData.initialTable : names[0];
    if (initial && !activeTable) await selectTable(initial);
  };
  (0, import_react.useEffect)(() => {
    void loadTables();
  }, []);
  const handleSqlChange = (val) => {
    setSql(val);
    const lastWord = val.split(/\s+/).pop()?.toUpperCase() ?? "";
    if (!lastWord) {
      setSuggestions([]);
      return;
    }
    const pool = [...SQL_KEYWORDS, ...tables, ...schemaCols.map((c) => c.name)];
    setSuggestions(pool.filter((item) => item.toUpperCase().startsWith(lastWord)).slice(0, 6));
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", height: "100%", width: "100%", overflow: "hidden", background: "var(--ostro-surface, #141519)", color: "var(--ostro-text, #e2e8f0)", fontSize: 12 }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", { style: { width: sidebarWidth, flexShrink: 0, display: "flex", flexDirection: "column", borderRight: "1px solid var(--ostro-border, #252529)", background: "var(--ostro-surface, #1b1c20)" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 10px", fontSize: 11, fontWeight: 600, color: "var(--ostro-muted, #cbd5e1)", borderBottom: "1px solid var(--ostro-border, #252529)" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
          "Tables (",
          tables.length,
          ")"
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            onClick: () => void loadTables(),
            style: { background: "transparent", border: "none", color: "var(--ostro-muted, #94a3b8)", cursor: "pointer", fontSize: 11 },
            children: "Refresh"
          }
        )
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { flex: 1, overflowY: "auto", padding: 6 }, children: tables.map((t) => {
        const active = activeTable === t;
        return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            onClick: () => void selectTable(t),
            style: {
              display: "block",
              width: "100%",
              textAlign: "left",
              padding: "6px 8px",
              marginBottom: 2,
              borderRadius: 6,
              border: "none",
              cursor: "pointer",
              fontSize: 11,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              background: active ? "#38bdf8" : "transparent",
              color: active ? "#020617" : "#cbd5e1",
              fontWeight: active ? 600 : 400
            },
            children: t
          },
          t
        );
      }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "div",
      {
        onMouseDown: (e) => {
          const startX = e.clientX;
          const startW = sidebarWidth;
          const onMove = (ev) => setSidebarWidth(Math.max(140, Math.min(380, startW + ev.clientX - startX)));
          const onUp = () => {
            window.removeEventListener("mousemove", onMove);
            window.removeEventListener("mouseup", onUp);
          };
          window.addEventListener("mousemove", onMove);
          window.addEventListener("mouseup", onUp);
        },
        style: { width: 4, cursor: "col-resize", background: "var(--ostro-elevated, #252529)" }
      }
    ),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { flex: 1, display: "flex", flexDirection: "column", minWidth: 0, overflow: "hidden" }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", gap: 6, overflowX: "auto", borderBottom: "1px solid var(--ostro-border, #252529)", background: "var(--ostro-surface, #18191e)", padding: "6px 10px" }, children: schemaCols.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { style: { flexShrink: 0, borderRadius: 4, background: "var(--ostro-elevated, #25262e)", padding: "2px 6px", fontFamily: "monospace", fontSize: 10, color: "var(--ostro-text, #e2e8f0)" }, children: [
        c.name,
        " ",
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { color: "var(--ostro-muted, #94a3b8)" }, children: c.type })
      ] }, c.name)) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { height: editorHeight, display: "flex", flexDirection: "column", padding: 10, background: "var(--ostro-surface, #141519)" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 11, fontWeight: 600, color: "var(--ostro-muted, #94a3b8)" }, children: "SQL Query" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: 6 }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                type: "button",
                onClick: () => setSql(""),
                style: { borderRadius: 6, border: "1px solid var(--ostro-border, #2c2d35)", background: "var(--ostro-elevated, #25262e)", color: "var(--ostro-muted, #cbd5e1)", padding: "4px 10px", cursor: "pointer", fontSize: 11 },
                children: "Clear"
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                type: "button",
                onClick: async () => setResult(await runDbQuery(sql)),
                style: { borderRadius: 6, border: "none", background: "var(--ostro-elevated, #38bdf8)", color: "#020617", padding: "4px 12px", cursor: "pointer", fontSize: 11, fontWeight: 600 },
                children: "Execute"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "textarea",
          {
            value: sql,
            onChange: (e) => handleSqlChange(e.target.value),
            spellCheck: false,
            style: {
              flex: 1,
              resize: "none",
              borderRadius: 6,
              border: "1px solid var(--ostro-border, #2c2d35)",
              background: "var(--ostro-surface, #0f1014)",
              padding: 8,
              fontFamily: "monospace",
              fontSize: 12,
              color: "#7dd3fc",
              outline: "none"
            }
          }
        ),
        suggestions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { display: "flex", flexWrap: "wrap", gap: 4, marginTop: 4 }, children: suggestions.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            onClick: () => {
              const parts = sql.split(/\s+/);
              parts[parts.length - 1] = s;
              setSql(`${parts.join(" ")} `);
              setSuggestions([]);
            },
            style: { borderRadius: 4, border: "none", background: "var(--ostro-elevated, #25262e)", color: "#fcd34d", padding: "2px 6px", fontFamily: "monospace", fontSize: 10, cursor: "pointer" },
            children: s
          },
          s
        )) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "div",
        {
          onMouseDown: (e) => {
            const startY = e.clientY;
            const startH = editorHeight;
            const onMove = (ev) => setEditorHeight(Math.max(100, Math.min(360, startH + ev.clientY - startY)));
            const onUp = () => {
              window.removeEventListener("mousemove", onMove);
              window.removeEventListener("mouseup", onUp);
            };
            window.addEventListener("mousemove", onMove);
            window.addEventListener("mouseup", onUp);
          },
          style: { height: 4, cursor: "row-resize", background: "var(--ostro-elevated, #252529)" }
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--ostro-surface, #16171a)" }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { borderBottom: "1px solid var(--ostro-border, #252529)", padding: "6px 10px", fontSize: 11, color: "var(--ostro-muted, #94a3b8)" }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { style: { color: "var(--ostro-text, #fff)" }, children: "Result" }),
          " \xB7 ",
          result.rows.length,
          " rows in ",
          result.durationMs,
          " ms",
          result.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { marginLeft: 10, color: "#fb7185" }, children: result.error })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { flex: 1, overflow: "auto" }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", { style: { width: "100%", borderCollapse: "collapse", textAlign: "left", fontFamily: "monospace", fontSize: 11 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { style: { position: "sticky", top: 0, background: "var(--ostro-surface, #1e1e22)", color: "var(--ostro-muted, #cbd5e1)" }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: result.columns.map((col) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { style: { borderBottom: "1px solid var(--ostro-border, #2c2d35)", borderRight: "1px solid var(--ostro-border, #2c2d35)", padding: "5px 8px", fontWeight: 600 }, children: col }, col)) }) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: result.rows.map((row, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { style: { borderBottom: "1px solid var(--ostro-border, #252529)" }, children: result.columns.map((col) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "td",
            {
              style: { maxWidth: 260, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", borderRight: "1px solid var(--ostro-border, #252529)", padding: "4px 8px", color: "var(--ostro-muted, #cbd5e1)" },
              children: row[col] === null || row[col] === void 0 ? "NULL" : String(row[col])
            },
            col
          )) }, idx)) })
        ] }) })
      ] })
    ] })
  ] });
}
var extraSlots = [
  { slot: "settings.section", viewId, Component: SqliteExplorerView }
];
