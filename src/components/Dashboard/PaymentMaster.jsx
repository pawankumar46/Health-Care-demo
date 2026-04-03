import { useState, useMemo, useEffect, useCallback } from "react";

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const DATA = [
  { month: "Mar'2026", yr: 2026, bk: 0, inv: 0, col: 0, gpay: 0, pp: 0, card: 0, cash: 0, chq: 0, daily: {} },
  { month: "Feb'2026", yr: 2026, bk: 0, inv: 0, col: 0, gpay: 0, pp: 0, card: 0, cash: 0, chq: 0, daily: {} },
  { month: "Jan'2026", yr: 2026, bk: 0, inv: 0, col: 0, gpay: 0, pp: 0, card: 0, cash: 0, chq: 0, daily: {} },
  {
    month: "Dec'2025", yr: 2025, bk: 500, inv: 5500000, col: 5408960,
    gpay: 1200000, pp: 980000, card: 750000, cash: 1478960, chq: 1000000,
    daily: {
      1: 326000, 2: 465000, 3: 326200, 4: 227500, 5: 238200,
      6: 152000, 7: 139600, 8: 210000, 9: 180000, 10: 395600,
      11: 333500, 12: 143500, 13: 153500,
    },
  },
  { month: "Nov'2025", yr: 2025, bk: 0, inv: 0, col: 0, gpay: 0, pp: 0, card: 0, cash: 0, chq: 0, daily: {} },
  { month: "Oct'2025", yr: 2025, bk: 0, inv: 0, col: 0, gpay: 0, pp: 0, card: 0, cash: 0, chq: 0, daily: {} },
  { month: "Sep'2025", yr: 2025, bk: 0, inv: 0, col: 0, gpay: 0, pp: 0, card: 0, cash: 0, chq: 0, daily: {} },
];

const MODES = [
  { key: "gpay", label: "GPAY", color: "#0052cc" },
  { key: "pp", label: "Phone Pe", color: "#6c4ecb" },
  { key: "card", label: "Card", color: "#00875a" },
  { key: "cash", label: "Cash", color: "#b45309" },
  { key: "chq", label: "Cheque", color: "#9b1c1c" },
];

const fmt = (v) =>
  v ? "₹" + Number(v).toLocaleString("en-IN") : "—";
const pct = (a, b) =>
  b ? (((a / b) * 100).toFixed(1) + "%") : "—";

function StatusBadge({ inv, col }) {
  if (!inv) return <span style={badge("gray")}>No data</span>;
  const r = col / inv;
  if (r >= 1) return <span style={badge("green")}>Settled</span>;
  if (r >= 0.9) return <span style={badge("amber")}>Partial</span>;
  return <span style={badge("red")}>Pending</span>;
}

function badge(c) {
  const map = {
    green: { bg: "#d1fae5", color: "#065f46" },
    amber: { bg: "#fef3c7", color: "#92400e" },
    red: { bg: "#fee2e2", color: "#991b1b" },
    gray: { bg: "#f1f5f9", color: "#475569" },
    blue: { bg: "#dbeafe", color: "#1e40af" },
  };
  const { bg, color } = map[c] || map.gray;
  return {
    background: bg, color, fontSize: 10, padding: "2px 8px",
    borderRadius: 20, fontWeight: 500, whiteSpace: "nowrap",
  };
}

function KpiCard({ label, value, sub, accent }) {
  const accents = {
    blue: "#1d4ed8", green: "#15803d", amber: "#b45309", red: "#b91c1c", default: "#334155",
  };
  return (
    <div style={{
      background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12,
      padding: "9px 10px", minWidth: 112,
    }}>
      <div style={{ fontSize: 10, color: "#94a3b8", marginBottom: 4, fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" }}>{label}</div>
      <div style={{ fontSize: 15, fontWeight: 700, color: accents[accent] || accents.default }}>{value}</div>
      {sub && <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

function MonthlySummary({ monthsData = DATA, selectedMonthKey, onSelectMonthKey }) {
  const data = monthsData.length ? monthsData : DATA;
  const selectedIdx = Math.max(0, data.findIndex((d) => d.month === selectedMonthKey));
  const row = data[selectedIdx] ?? data[0];
  const [showAllMonths, setShowAllMonths] = useState(false);
  if (!row) {
    return (
      <div style={{ padding: 24, textAlign: "center", color: "#94a3b8", background: "#fff", borderRadius: 14, border: "1px solid #e2e8f0" }}>
        No months in this range.
      </div>
    );
  }

  const kpiBk = Number(row.bk) || 0;
  const kpiInv = Number(row.inv) || 0;
  const kpiCol = Number(row.col) || 0;
  const kpiBal = kpiCol - kpiInv;

  const rowsToShow = useMemo(() => (showAllMonths ? data : [row]), [showAllMonths, data, row]);

  const totBk = rowsToShow.reduce((s, r) => s + (r.bk || 0), 0);
  const totInv = rowsToShow.reduce((s, r) => s + (r.inv || 0), 0);
  const totCol = rowsToShow.reduce((s, r) => s + (r.col || 0), 0);
  const bal = totCol - totInv;

  return (
    <div>
      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: "8px 10px", marginBottom: 10 }}>
        <div style={{ fontSize: 12, color: "#64748b", fontWeight: 600, marginBottom: 8, letterSpacing: "0.04em", textTransform: "uppercase" }}>Select months</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {data.map((d, i) => (
            <button
              key={d.month}
              type="button"
              onClick={() => {
                onSelectMonthKey(d.month);
                setShowAllMonths(false);
              }}
              style={{
                padding: "5px 12px",
                borderRadius: 20,
                border: "1px solid",
                borderColor: i === selectedIdx ? "#1d4ed8" : "#e2e8f0",
                background: i === selectedIdx ? "#1d4ed8" : "#fff",
                color: i === selectedIdx ? "#fff" : "#64748b",
                fontSize: 11,
                cursor: "pointer",
                fontWeight: i === selectedIdx ? 600 : 400,
              }}
            >
              {d.month}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 10 }}>
        <button
          type="button"
          onClick={() => setShowAllMonths((prev) => !prev)}
          style={{
            padding: "5px 10px",
            borderRadius: 7,
            border: "1px solid #cbd5e1",
            background: showAllMonths ? "#eff6ff" : "#fff",
            color: showAllMonths ? "#1d4ed8" : "#334155",
            fontSize: 11,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {showAllMonths ? "Show Selected Month Only" : "Show All Months"}
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(112px,1fr))", gap: 8, marginBottom: 12 }}>
        <KpiCard label="Total Bookings" value={kpiBk.toLocaleString("en-IN") || "—"} sub={`${row.month.replace("'", " ")} · Fulfilled`} accent="blue" />
        <KpiCard label="Total Invoice" value={fmt(kpiInv)} sub="Billed amount" accent="default" />
        <KpiCard label="Amt Collected" value={fmt(kpiCol)} sub={kpiInv ? `${pct(kpiCol, kpiInv)} of invoice` : "—"} accent="green" />
        <KpiCard
          label="Balance"
          value={kpiInv || kpiCol ? fmt(Math.abs(kpiBal)) : "—"}
          sub={!kpiInv && !kpiCol ? "—" : kpiBal >= 0 ? "Surplus" : "Shortfall"}
          accent={!kpiInv && !kpiCol ? "default" : kpiBal >= 0 ? "green" : "red"}
        />
        <KpiCard label="Avg / Booking" value={kpiBk ? fmt(Math.round(kpiInv / kpiBk)) : "—"} sub="Invoice avg" accent="amber" />
      </div>

      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, overflow: "hidden" }}>
        <div style={{ padding: "8px 10px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontWeight: 600, fontSize: 13 }}>Month-wise performance</span>
          <span style={badge("blue")}>Auto-calculated</span>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ background: "#f8fafc" }}>
                {["Month", "# Bookings", "Invoice Value", "Amt Collected", "Balance", "Collection %", "Pending Invoices"].map(h => (
                  <th key={h} style={{ padding: "7px 10px", textAlign: h === "Month" ? "left" : "right", color: "#64748b", fontWeight: 600, fontSize: 10, letterSpacing: "0.04em", textTransform: "uppercase", borderBottom: "1px solid #f1f5f9", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rowsToShow.map((r, i) => {
                const b = r.col - r.inv;
                const isSel = r.month === row.month;
                const bookingCount = Number(r.bk) || 0;
                const pendingInvoices = r.inv > 0 && bookingCount > 0
                  ? Math.max(0, Math.round(bookingCount * (1 - (Number(r.col || 0) / Number(r.inv || 1)))))
                  : 0;
                return (
                  <tr
                    key={r.month}
                    style={{
                      borderBottom: "1px solid #f8fafc",
                      background: isSel ? "#eff6ff" : undefined,
                    }}
                    onMouseEnter={(e) => {
                      if (!isSel) e.currentTarget.style.background = "#f8fafc";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = isSel ? "#eff6ff" : "";
                    }}
                  >
                    <td style={{ padding: "6px 8px", fontWeight: 600, color: "#1e293b" }}>{r.month}</td>
                    <Td>{r.bk || "—"}</Td>
                    <Td>{fmt(r.inv)}</Td>
                    <Td>{fmt(r.col)}</Td>
                    <Td color={r.inv ? (b >= 0 ? "#15803d" : "#b91c1c") : undefined}>{r.inv ? fmt(Math.abs(b)) : "—"}</Td>
                    <Td>{pct(r.col, r.inv)}</Td>
                    <Td>{pendingInvoices}</Td>
                  </tr>
                );
              })}
              <tr style={{ background: "#f8fafc", fontWeight: 700 }}>
                <td style={{ padding: "6px 8px" }}>Total (period)</td>
                <Td bold>{totBk || "—"}</Td>
                <Td bold>{fmt(totInv)}</Td>
                <Td bold>{fmt(totCol)}</Td>
                <Td bold color={bal >= 0 ? "#15803d" : "#b91c1c"}>{totInv ? fmt(Math.abs(bal)) : "—"}</Td>
                <Td bold>{pct(totCol, totInv)}</Td>
                <Td bold>{
                  rowsToShow.reduce((sum, r) => {
                    const bookingCount = Number(r.bk) || 0;
                    const pending = r.inv > 0 && bookingCount > 0
                      ? Math.max(0, Math.round(bookingCount * (1 - (Number(r.col || 0) / Number(r.inv || 1)))))
                      : 0;
                    return sum + pending;
                  }, 0)
                }</Td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Td({ children, color, bold }) {
  return (
    <td style={{ padding: "6px 8px", textAlign: "right", color: color || "#334155", fontWeight: bold ? 700 : 400, fontVariantNumeric: "tabular-nums" }}>
      {children}
    </td>
  );
}

const MONTH_START_DAYS = { "Dec'2025": 2 };
const MONTH_DAYS = { "Dec'2025": 31 };

const MONTH_ABBREV = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };

function monthLabelToYMD(monthLabel) {
  const m = /^([A-Za-z]{3})'(\d{4})$/.exec(String(monthLabel || ""));
  if (!m) return { y: 2025, mIdx: 0 };
  return { y: +m[2], mIdx: MONTH_ABBREV[m[1]] ?? 0 };
}

function DailyBreakup({ monthsData = DATA, selectedMonthKey, onSelectMonthKey }) {
  const data = monthsData.length ? monthsData : DATA;
  const row = data.find((d) => d.month === selectedMonthKey) ?? data[0];
  const startDay = MONTH_START_DAYS[row.month] ?? 0;
  const daysInMonth = MONTH_DAYS[row.month] ?? 30;
  const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div>
      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, overflow: "hidden", marginBottom: 10 }}>
        <div style={{ padding: "8px 10px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontWeight: 600, fontSize: 13 }}>Daily collection calendar</span>
          <span style={badge("green")}>Day-wise view</span>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", padding: "8px 10px", borderBottom: "1px solid #f1f5f9" }}>
          {data.map((d) => (
            <button key={d.month} type="button" onClick={() => onSelectMonthKey(d.month)} style={{
              padding: "5px 14px", borderRadius: 20, border: "1px solid",
              borderColor: d.month === selectedMonthKey ? "#1d4ed8" : "#e2e8f0",
              background: d.month === selectedMonthKey ? "#1d4ed8" : "#fff",
              color: d.month === selectedMonthKey ? "#fff" : "#64748b",
              fontSize: 12, cursor: "pointer", fontWeight: d.month === selectedMonthKey ? 600 : 400,
            }}>{d.month}</button>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", padding: "4px 8px 0", gap: 3 }}>
          {WEEK.map(w => <div key={w} style={{ textAlign: "center", fontSize: 11, color: "#94a3b8", fontWeight: 600, padding: "4px 0" }}>{w}</div>)}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 4, padding: "4px 8px 8px" }}>
          {Array.from({ length: startDay }).map((_, i) => <div key={"e" + i} />)}
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(d => {
            const v = row.daily[d];
            return (
              <div key={d} style={{
                border: "1px solid", borderColor: v ? "#bfdbfe" : "#f1f5f9",
                background: v ? "#eff6ff" : "#f8fafc",
                borderRadius: 8, padding: "5px 2px", textAlign: "center", cursor: v ? "pointer" : "default",
                minHeight: 44,
              }}>
                <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 3 }}>{d}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: v ? "#1d4ed8" : "#cbd5e1" }}>
                  {v ? "₹" + (v / 1000).toFixed(0) + "K" : "·"}
                </div>
                {v ? (
                  <div style={{ fontSize: 9, color: "#64748b", marginTop: 2, lineHeight: 1.1 }}>
                    Mixed
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 10, padding: "0 10px 8px", flexWrap: "wrap" }}>
          <Legend color="#eff6ff" border="#bfdbfe" label="Has data" />
          <Legend color="#f8fafc" border="#f1f5f9" label="No data" />
          <Legend color="#eef2ff" border="#c7d2fe" label="Mode: Mixed" />
        </div>
      </div>
    </div>
  );
}

function Legend({ color, border, label }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#64748b" }}>
      <span style={{ width: 12, height: 12, borderRadius: 3, background: color, border: `1px solid ${border}`, display: "inline-block" }} />
      {label}
    </div>
  );
}

function PaymentModes({ monthsData = DATA, selectedMonthKey, onSelectMonthKey }) {
  const months = monthsData.length ? monthsData : DATA;
  const selectedIdx = Math.max(0, months.findIndex((d) => d.month === selectedMonthKey));
  const row = months[selectedIdx] ?? months[0];
  if (!row) {
    return (
      <div style={{ padding: 24, textAlign: "center", color: "#94a3b8", background: "#fff", borderRadius: 14, border: "1px solid #e2e8f0" }}>
        No months in this range.
      </div>
    );
  }

  const total = MODES.reduce((s, m) => s + (Number(row[m.key]) || 0), 0);
  const digital = (Number(row.gpay) || 0) + (Number(row.pp) || 0) + (Number(row.card) || 0);
  const periodLabel = row.month.replace("'", " ");

  return (
    <div>
      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: "8px 10px", marginBottom: 10 }}>
        <div style={{ fontSize: 12, color: "#64748b", fontWeight: 600, marginBottom: 8, letterSpacing: "0.04em", textTransform: "uppercase" }}>Select month</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {months.map((d, i) => (
            <button
              key={d.month}
              type="button"
              onClick={() => onSelectMonthKey(d.month)}
              style={{
                padding: "4px 10px",
                borderRadius: 20,
                border: "1px solid",
                borderColor: i === selectedIdx ? "#1d4ed8" : "#e2e8f0",
                background: i === selectedIdx ? "#1d4ed8" : "#fff",
                color: i === selectedIdx ? "#fff" : "#64748b",
                fontSize: 11,
                cursor: "pointer",
                fontWeight: i === selectedIdx ? 600 : 400,
              }}
            >
              {d.month}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(112px,1fr))", gap: 8, marginBottom: 12 }}>
        <KpiCard label="Digital Payments" value={fmt(digital)} sub={total ? `${pct(digital, total)} of total` : "—"} accent="blue" />
        <KpiCard label="Cash Payments" value={fmt(row.cash)} sub={total ? `${pct(row.cash, total)} of total` : "—"} accent="amber" />
        <KpiCard label="Cheque" value={fmt(row.chq)} sub={total ? `${pct(row.chq, total)} of total` : "—"} accent="red" />
        <KpiCard label="Total Collected" value={fmt(total)} sub={periodLabel} accent="green" />
      </div>

      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, overflow: "hidden", marginBottom: 12 }}>
        <div style={{ padding: "8px 10px", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontWeight: 600, fontSize: 13 }}>Payment mode split — {periodLabel}</span>
          <span style={badge("gray")}>Sample data</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(112px,1fr))", gap: 8, padding: "10px 10px" }}>
          {MODES.map(m => (
            <div key={m.key} style={{ background: "#f8fafc", border: "1px solid #f1f5f9", borderRadius: 8, padding: "8px 9px" }}>
              <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 6, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>{m.label}</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: m.color }}>{fmt(row[m.key])}</div>
              <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 3 }}>{pct(row[m.key], total)}</div>
            </div>
          ))}
        </div>
        <div style={{ borderTop: "1px solid #f1f5f9", padding: "2px 10px 10px" }}>
          <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 8, marginTop: 8 }}>Share of total collected</div>
          {MODES.map(m => (
            <div key={m.key} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <div style={{ width: 72, fontSize: 11, color: "#64748b", flexShrink: 0 }}>{m.label}</div>
              <div style={{ flex: 1, height: 6, background: "#f1f5f9", borderRadius: 4, overflow: "hidden" }}>
                <div style={{ width: `${((row[m.key] / total) * 100).toFixed(1)}%`, height: "100%", background: m.color, borderRadius: 4, transition: "width 0.6s ease" }} />
              </div>
              <div style={{ width: 42, fontSize: 11, textAlign: "right", color: "#64748b" }}>{pct(row[m.key], total)}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, overflow: "hidden" }}>
        <div style={{ padding: "8px 10px", borderBottom: "1px solid #f1f5f9" }}>
          <span style={{ fontWeight: 600, fontSize: 13 }}>Month-wise mode trend</span>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ background: "#f8fafc" }}>
                {["Month", "GPAY", "Phone Pe", "Card", "Cash", "Cheque", "Total"].map(h => (
                  <th key={h} style={{ padding: "7px 10px", textAlign: h === "Month" ? "left" : "right", color: "#64748b", fontWeight: 600, fontSize: 10, textTransform: "uppercase", letterSpacing: "0.04em", borderBottom: "1px solid #f1f5f9" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {months.filter(d => d.col > 0).length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: "2rem", textAlign: "center", color: "#94a3b8" }}>
                    No collection data for months in this filter.
                  </td>
                </tr>
              ) : (
                months.filter(d => d.col > 0).map((d, i) => (
                  <tr
                    key={d.month}
                    style={{
                      borderBottom: "1px solid #f8fafc",
                      background: d.month === row.month ? "#eff6ff" : undefined,
                    }}
                    onMouseEnter={(e) => {
                      if (d.month !== row.month) e.currentTarget.style.background = "#f8fafc";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = d.month === row.month ? "#eff6ff" : "";
                    }}
                  >
                    <td style={{ padding: "6px 8px", fontWeight: 600 }}>{d.month}</td>
                    {["gpay", "pp", "card", "cash", "chq"].map(k => (
                      <Td key={k}>{fmt(d[k])}</Td>
                    ))}
                    <Td bold>{fmt(d.col)}</Td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const TABS = [
  { id: "monthly", label: "Monthly Summary" },
  { id: "daily", label: "Daily Breakup" },
  { id: "modes", label: "Payment Modes" },
];

const tabLabel = (id) => TABS.find((t) => t.id === id)?.label ?? id;

const collectionStatusText = (inv, col) => {
  if (!inv) return "No data";
  const r = col / inv;
  if (r >= 1) return "Settled";
  if (r >= 0.9) return "Partial";
  return "Pending";
};

function pickDefaultMonthKey(list) {
  if (!list?.length) return "";
  const idx = list.findIndex((d) => d.inv > 0 || d.col > 0 || d.bk > 0);
  return list[idx >= 0 ? idx : 0].month;
}

export default function PaymentMaster() {
  const [activeTab, setActiveTab] = useState("monthly");
  const [year, setYear] = useState("all");
  const [selectedMonthKey, setSelectedMonthKey] = useState(() => pickDefaultMonthKey(DATA));

  const filteredData = useMemo(() =>
    year === "all" ? DATA : DATA.filter(d => d.yr === +year),
    [year]);

  useEffect(() => {
    const list = filteredData.length ? filteredData : DATA;
    if (!list.length) return;
    if (!list.some((d) => d.month === selectedMonthKey)) {
      setSelectedMonthKey(pickDefaultMonthKey(list));
    }
  }, [filteredData]);

  const yearLabel = year === "all" ? "All years" : `FY ${year}`;

  const exportPaymentPdf = useCallback(() => {
    const list = filteredData;
    const selRow = list.find((d) => d.month === selectedMonthKey) ?? list[0];
    const monthSuffix = selRow?.month ? ` — ${selRow.month}` : "";
    const title = `Payment Master — ${yearLabel} — ${tabLabel(activeTab)}${monthSuffix}`;
    const sub = `Generated ${new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}`;

    let body = "";

    if (activeTab === "monthly") {
      if (!selRow) {
        body = "<p>No data for this filter.</p>";
      } else {
        const b = selRow.col - selRow.inv;
        const status = collectionStatusText(selRow.inv, selRow.col);
        body = `
        <h2>Month-wise performance (${esc(selRow.month)})</h2>
        <table>
          <thead>
            <tr>
              <th>Month</th>
              <th># Bookings</th>
              <th>Invoice Value</th>
              <th>Amt Collected</th>
              <th>Balance</th>
              <th>Collection %</th>
              <th>Avg / Booking</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
          <tr>
            <td>${esc(selRow.month)}</td>
            <td>${selRow.bk || "—"}</td>
            <td>${esc(fmt(selRow.inv))}</td>
            <td>${esc(fmt(selRow.col))}</td>
            <td>${selRow.inv ? esc(fmt(Math.abs(b))) : "—"}</td>
            <td>${esc(pct(selRow.col, selRow.inv))}</td>
            <td>${selRow.bk ? esc(fmt(Math.round(selRow.inv / selRow.bk))) : "—"}</td>
            <td>${esc(status)}</td>
          </tr>
          </tbody>
        </table>`;
      }
    } else if (activeTab === "daily") {
      if (!selRow?.daily || Object.keys(selRow.daily).length === 0) {
        body = `<p>No daily breakdown for ${esc(selRow?.month ?? "this month")}.</p>`;
      } else {
        const dayRows = Object.keys(selRow.daily)
          .sort((a, b) => Number(a) - Number(b))
          .map(
            (day) =>
              `<tr><td>${esc(day)}</td><td>${esc(fmt(selRow.daily[day]))}</td><td>Mixed</td></tr>`
          )
          .join("");
        body = `<h2>${esc(selRow.month)} — daily collections</h2>
          <table>
            <thead><tr><th>Day</th><th>Collected (₹)</th><th>Mode</th></tr></thead>
            <tbody>${dayRows}</tbody>
          </table>`;
      }
    } else {
      const r = selRow;
      const totalModes = MODES.reduce((s, m) => s + (Number(r?.[m.key]) || 0), 0);
      const modeSplitRows = MODES.map((m) => {
        const amt = Number(r?.[m.key]) || 0;
        return `<tr><td>${esc(m.label)}</td><td>${esc(fmt(amt))}</td><td>${esc(pct(amt, totalModes))}</td></tr>`;
      }).join("");

      const trendRows = list
        .filter((d) => d.col > 0)
        .map(
          (d) =>
            `<tr>
            <td>${esc(d.month)}</td>
            <td>${esc(fmt(d.gpay))}</td>
            <td>${esc(fmt(d.pp))}</td>
            <td>${esc(fmt(d.card))}</td>
            <td>${esc(fmt(d.cash))}</td>
            <td>${esc(fmt(d.chq))}</td>
            <td>${esc(fmt(d.col))}</td>
          </tr>`
        )
        .join("");

      body = `
        <h2>Payment modes — ${esc(r?.month ?? "—")}</h2>
        <table>
          <thead><tr><th>Mode</th><th>Amount</th><th>Share</th></tr></thead>
          <tbody>
            ${modeSplitRows}
            <tr style="font-weight:bold;background:#f3f4f6">
              <td>Total</td>
              <td>${esc(fmt(totalModes))}</td>
              <td></td>
            </tr>
          </tbody>
        </table>
        <h2>Month-wise mode trend</h2>
        <table>
          <thead>
            <tr>
              <th>Month</th>
              <th>GPAY</th>
              <th>Phone Pe</th>
              <th>Card</th>
              <th>Cash</th>
              <th>Cheque</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>${trendRows || `<tr><td colspan="7">No data</td></tr>`}</tbody>
        </table>`;
    }

    const printHtml = `
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${esc(title)}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 16px; color: #111827; }
            h1 { margin: 0 0 8px; font-size: 18px; }
            h2 { margin: 16px 0 8px; font-size: 15px; }
            h3 { margin: 12px 0 6px; font-size: 13px; }
            p { margin: 0 0 12px; color: #4b5563; font-size: 12px; }
            table { width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 16px; }
            th, td { border: 1px solid #d1d5db; padding: 6px; text-align: left; }
            th { background: #f3f4f6; }
          </style>
        </head>
        <body>
          <h1>${esc(title)}</h1>
          <p>${esc(sub)}</p>
          ${body}
        </body>
      </html>
    `;

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(printHtml);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 200);
  }, [activeTab, filteredData, yearLabel, selectedMonthKey]);

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", fontFamily: "'Inter', system-ui, sans-serif" }}>
      <div style={{ maxWidth: 1300, margin: "0 auto", padding: "16px 14px" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12, flexWrap: "wrap", gap: 8 }}>
          <div>
            <h1 style={{ fontSize: 17, fontWeight: 700, color: "#0f172a", margin: 0 }}>Payment Master</h1>
            <p style={{ fontSize: 12, color: "#64748b", margin: "2px 0 0" }}>Api's Development is under process</p>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <select value={year} onChange={e => setYear(e.target.value)} style={{
              padding: "6px 10px", borderRadius: 7, border: "1px solid #e2e8f0",
              background: "#fff", fontSize: 12, color: "#334155", cursor: "pointer",
            }}>
              <option value="all">All years</option>
              <option value="2026">FY 2026</option>
              <option value="2025">FY 2025</option>
            </select>
            <button
              type="button"
              onClick={exportPaymentPdf}
              style={{
                padding: "6px 12px",
                borderRadius: 7,
                border: "1px solid #1d4ed8",
                background: "#1d4ed8",
                color: "#fff",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Export PDF
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 2, background: "#e2e8f0", borderRadius: 10, padding: 3, marginBottom: 12, width: "fit-content" }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
              padding: "6px 14px", borderRadius: 7, border: "none",
              background: activeTab === t.id ? "#fff" : "transparent",
              color: activeTab === t.id ? "#0f172a" : "#64748b",
              fontSize: 12, cursor: "pointer", fontWeight: activeTab === t.id ? 600 : 400,
              boxShadow: activeTab === t.id ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
              transition: "all 0.15s",
            }}>{t.label}</button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === "monthly" && (
          <MonthlySummary monthsData={filteredData} selectedMonthKey={selectedMonthKey} onSelectMonthKey={setSelectedMonthKey} />
        )}
        {activeTab === "daily" && (
          <DailyBreakup monthsData={filteredData} selectedMonthKey={selectedMonthKey} onSelectMonthKey={setSelectedMonthKey} />
        )}
        {activeTab === "modes" && (
          <PaymentModes monthsData={filteredData} selectedMonthKey={selectedMonthKey} onSelectMonthKey={setSelectedMonthKey} />
        )}
      </div>
    </div>
  );
}