"use client";

import RowActions from "@/components/RowActions";
import { useMemo, useState } from "react";
import {
  crmCareSeed,
  crmCareStatuses,
  crmFeatureTabs,
  crmJourneyStages,
  crmModules,
  crmPipelineSeed,
  crmQuoteStatuses,
  crmQuotesSeed,
  crmScriptsSeed,
  crmTicketStatuses,
  crmTicketsSeed,
  type CrmCareEntry,
  type CrmCareStatus,
  type CrmFeatureTab,
  type CrmJourneyStage,
  type CrmPipelineEntry,
  type CrmQuote,
  type CrmQuoteStatus,
  type CrmScript,
  type CrmTicket,
  type CrmTicketStatus,
} from "@/lib/data";

type CareRow = CrmCareEntry & { id: string };
type ScriptRow = CrmScript & { id: string };
type QuoteRow = CrmQuote & { id: string };
type TicketRow = CrmTicket & { id: string };
type PipeRow = CrmPipelineEntry & { id: string };

function newId() {
  return `crm-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

const fmt = (n: number) => n.toLocaleString("vi-VN");

export default function CrmCare({ scriptsOnly = false }: { scriptsOnly?: boolean }) {
  const [tab, setTab] = useState<CrmFeatureTab>("queue");
  const [rows, setRows] = useState<CareRow[]>(() =>
    crmCareSeed.map((e) => ({ ...e, id: newId() }))
  );
  const [scripts, setScripts] = useState<ScriptRow[]>(() =>
    crmScriptsSeed.map((e) => ({ ...e, id: newId() }))
  );
  const [quotes, setQuotes] = useState<QuoteRow[]>(() =>
    crmQuotesSeed.map((e) => ({ ...e, id: newId() }))
  );
  const [tickets, setTickets] = useState<TicketRow[]>(() =>
    crmTicketsSeed.map((e) => ({ ...e, id: newId() }))
  );
  const [pipeline, setPipeline] = useState<PipeRow[]>(() =>
    crmPipelineSeed.map((e) => ({ ...e, id: newId() }))
  );
  const [filterSeg, setFilterSeg] = useState("Tất cả");
  const [filterStatus, setFilterStatus] = useState("Tất cả");

  const stats = useMemo(() => {
    const total = rows.length;
    const due = rows.filter(
      (r) =>
        r.nextDate <= today() &&
        r.status !== "Đã chốt" &&
        r.status !== "Tạm dừng"
    ).length;
    const won = rows.filter((r) => r.status === "Đã chốt").length;
    const replied = rows.filter((r) => r.status === "Có phản hồi").length;
    const quotePending = quotes.filter((q) => q.status === "Chờ duyệt").length;
    const ticketOpen = tickets.filter((t) => t.status !== "Đóng").length;
    const pipeValue = pipeline.reduce((s, p) => s + p.value, 0);
    return { total, due, won, replied, quotePending, ticketOpen, pipeValue };
  }, [rows, quotes, tickets, pipeline]);

  const visibleRows = useMemo(
    () =>
      rows.filter((r) => {
        const okSeg = filterSeg === "Tất cả" || r.segment === filterSeg;
        const okSt = filterStatus === "Tất cả" || r.status === filterStatus;
        return okSeg && okSt;
      }),
    [rows, filterSeg, filterStatus]
  );

  const segments = useMemo(() => {
    const set = new Set(rows.map((r) => r.segment));
    return ["Tất cả", ...Array.from(set)];
  }, [rows]);

  function updateCare<K extends keyof CrmCareEntry>(
    id: string,
    key: K,
    value: CrmCareEntry[K]
  ) {
    setRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [key]: value } : r))
    );
  }

  function addCare() {
    setRows((prev) => [
      {
        id: newId(),
        customer: "Khách hàng mới",
        segment: "Nhóm B",
        channel: "Zalo",
        nextDate: today(),
        owner: "CSKH",
        note: "",
        status: "Chưa liên hệ",
      },
      ...prev,
    ]);
  }

  function updateScript<K extends keyof CrmScript>(
    id: string,
    key: K,
    value: CrmScript[K]
  ) {
    setScripts((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [key]: value } : r))
    );
  }

  function updateQuote<K extends keyof CrmQuote>(
    id: string,
    key: K,
    value: CrmQuote[K]
  ) {
    setQuotes((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [key]: value } : r))
    );
  }

  function updateTicket<K extends keyof CrmTicket>(
    id: string,
    key: K,
    value: CrmTicket[K]
  ) {
    setTickets((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [key]: value } : r))
    );
  }

  function updatePipe<K extends keyof CrmPipelineEntry>(
    id: string,
    key: K,
    value: CrmPipelineEntry[K]
  ) {
    setPipeline((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [key]: value } : r))
    );
  }

  const scriptPanel = (
        <div className="crm-panel">
          <button
            type="button"
            onClick={() =>
              setScripts((prev) => [
                {
                  id: newId(),
                  name: "Kịch bản mới",
                  stage: "Hiểu",
                  channel: "Zalo",
                  content: "",
                },
                ...prev,
              ])
            }
          >
            + Thêm kịch bản
          </button>
          <div className="scroll" style={{ marginTop: 12 }}>
            <table className="kaizen-table crm-table">
              <thead>
                <tr>
                  <th>Tên</th>
                  <th>Giai đoạn</th>
                  <th>Kênh</th>
                  <th>Nội dung thoại</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {scripts.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <input
                        className="kaizen-input"
                        value={row.name}
                        onChange={(e) =>
                          updateScript(row.id, "name", e.target.value)
                        }
                      />
                    </td>
                    <td>
                      <select
                        className="kaizen-select"
                        value={row.stage}
                        onChange={(e) =>
                          updateScript(row.id, "stage", e.target.value)
                        }
                      >
                        {crmJourneyStages.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        className="kaizen-input"
                        value={row.channel}
                        onChange={(e) =>
                          updateScript(row.id, "channel", e.target.value)
                        }
                      />
                    </td>
                    <td>
                      <textarea
                        className="kaizen-area"
                        rows={3}
                        value={row.content}
                        onChange={(e) =>
                          updateScript(row.id, "content", e.target.value)
                        }
                      />
                    </td>
                    <td>
                      <RowActions>
                        <button
                          type="button"
                          className="bcg-del"
                          onClick={() =>
                            setScripts((prev) =>
                              prev.filter((r) => r.id !== row.id)
                            )
                          }
                          disabled={scripts.length <= 1}
                        >
                          Xóa
                        </button>
                      </RowActions>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
  );

  if (scriptsOnly) return scriptPanel;

  return (
    <section id="crm">
      <h2>Phần mềm CRM chăm sóc khách hàng</h2>
      <p>
        CRM Việt Nhật: hồ sơ, lịch chăm sóc, kịch bản, báo giá, ticket, pipeline
        Biết → Hiểu → Tin → Yêu — thống nhất Sales – CSKH.
      </p>

      <div className="crm-modules">
        {crmModules.map((m) => (
          <button
            type="button"
            className={`crm-module${tab === m.tab ? " active" : ""}`}
            key={m.title}
            onClick={() => setTab(m.tab)}
          >
            <b>{m.title}</b>
            <p>{m.detail}</p>
          </button>
        ))}
      </div>

      <div className="grid" style={{ marginBottom: 16 }}>
        <div className="tile">
          <small>Khách trong hàng</small>
          <div className="big">{stats.total}</div>
        </div>
        <div className="tile">
          <small>Đến hạn chăm</small>
          <div className="big">{stats.due}</div>
        </div>
        <div className="tile">
          <small>Báo giá chờ duyệt</small>
          <div className="big">{stats.quotePending}</div>
        </div>
        <div className="tile">
          <small>Ticket mở</small>
          <div className="big">{stats.ticketOpen}</div>
        </div>
        <div className="tile">
          <small>Giá trị pipeline (tr)</small>
          <div className="big">{fmt(stats.pipeValue)}</div>
        </div>
        <div className="tile">
          <small>Đã chốt</small>
          <div className="big">{stats.won}</div>
        </div>
      </div>

      <div className="crm-tabs" role="tablist" aria-label="Chức năng CRM">
        {crmFeatureTabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className={tab === t.key ? "crm-tab active" : "crm-tab"}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "queue" && (
        <div className="crm-panel">
          <div className="crm-filters">
            <label>
              Nhóm
              <select
                className="kaizen-select"
                value={filterSeg}
                onChange={(e) => setFilterSeg(e.target.value)}
              >
                {segments.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Trạng thái
              <select
                className="kaizen-select"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="Tất cả">Tất cả</option>
                {crmCareStatuses.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" onClick={addCare}>
              + Thêm khách
            </button>
          </div>
          <div className="scroll">
            <table className="kaizen-table crm-table">
              <thead>
                <tr>
                  <th>Khách hàng</th>
                  <th>Nhóm</th>
                  <th>Kênh</th>
                  <th>Ngày chăm</th>
                  <th>Phụ trách</th>
                  <th>Ghi chú</th>
                  <th>Trạng thái</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <input
                        type="text"
                        className="kaizen-input"
                        value={row.customer}
                        onChange={(e) =>
                          updateCare(row.id, "customer", e.target.value)
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className="kaizen-input"
                        value={row.segment}
                        onChange={(e) =>
                          updateCare(row.id, "segment", e.target.value)
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className="kaizen-input"
                        value={row.channel}
                        onChange={(e) =>
                          updateCare(row.id, "channel", e.target.value)
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="date"
                        value={row.nextDate}
                        onChange={(e) =>
                          updateCare(row.id, "nextDate", e.target.value)
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        className="kaizen-input"
                        value={row.owner}
                        onChange={(e) =>
                          updateCare(row.id, "owner", e.target.value)
                        }
                      />
                    </td>
                    <td>
                      <textarea
                        className="kaizen-area"
                        rows={2}
                        value={row.note}
                        onChange={(e) =>
                          updateCare(row.id, "note", e.target.value)
                        }
                      />
                    </td>
                    <td>
                      <select
                        className="kaizen-select"
                        value={row.status}
                        onChange={(e) =>
                          updateCare(
                            row.id,
                            "status",
                            e.target.value as CrmCareStatus
                          )
                        }
                      >
                        {crmCareStatuses.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <RowActions>
                        <button
                          type="button"
                          className="bcg-del"
                          onClick={() =>
                            setRows((prev) => prev.filter((r) => r.id !== row.id))
                          }
                          disabled={rows.length <= 1}
                        >
                          Xóa
                        </button>
                      </RowActions>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "scripts" && scriptPanel}

      {tab === "quotes" && (
        <div className="crm-panel">
          <button
            type="button"
            onClick={() =>
              setQuotes((prev) => [
                {
                  id: newId(),
                  customer: "Khách mới",
                  product: "Sản phẩm",
                  amount: 0,
                  discount: 0,
                  owner: "CSKH",
                  status: "Nháp",
                },
                ...prev,
              ])
            }
          >
            + Thêm báo giá
          </button>
          <div className="scroll" style={{ marginTop: 12 }}>
            <table className="kaizen-table crm-table">
              <thead>
                <tr>
                  <th>Khách</th>
                  <th>Sản phẩm</th>
                  <th>Giá trị (tr)</th>
                  <th>CK (%)</th>
                  <th>Sau CK (tr)</th>
                  <th>Phụ trách</th>
                  <th>Trạng thái</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {quotes.map((row) => {
                  const after =
                    row.amount * (1 - Math.min(Math.max(row.discount, 0), 100) / 100);
                  return (
                    <tr key={row.id}>
                      <td>
                        <input
                          className="kaizen-input"
                          value={row.customer}
                          onChange={(e) =>
                            updateQuote(row.id, "customer", e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <input
                          className="kaizen-input"
                          value={row.product}
                          onChange={(e) =>
                            updateQuote(row.id, "product", e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          step="any"
                          value={row.amount}
                          onChange={(e) =>
                            updateQuote(
                              row.id,
                              "amount",
                              Number(e.target.value) || 0
                            )
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          step="any"
                          value={row.discount}
                          onChange={(e) =>
                            updateQuote(
                              row.id,
                              "discount",
                              Number(e.target.value) || 0
                            )
                          }
                        />
                      </td>
                      <td>
                        <b>{fmt(Math.round(after * 10) / 10)}</b>
                      </td>
                      <td>
                        <input
                          className="kaizen-input"
                          value={row.owner}
                          onChange={(e) =>
                            updateQuote(row.id, "owner", e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <select
                          className="kaizen-select"
                          value={row.status}
                          onChange={(e) =>
                            updateQuote(
                              row.id,
                              "status",
                              e.target.value as CrmQuoteStatus
                            )
                          }
                        >
                          {crmQuoteStatuses.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <RowActions>
                          <button
                            type="button"
                            className="bcg-del"
                            onClick={() =>
                              setQuotes((prev) =>
                                prev.filter((r) => r.id !== row.id)
                              )
                            }
                            disabled={quotes.length <= 1}
                          >
                            Xóa
                          </button>
                        </RowActions>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "tickets" && (
        <div className="crm-panel">
          <button
            type="button"
            onClick={() =>
              setTickets((prev) => [
                {
                  id: newId(),
                  code: `TK-${100 + prev.length}`,
                  customer: "Khách mới",
                  topic: "",
                  priority: "Trung bình",
                  owner: "CSKH",
                  sla: today(),
                  status: "Mới",
                },
                ...prev,
              ])
            }
          >
            + Thêm ticket
          </button>
          <div className="scroll" style={{ marginTop: 12 }}>
            <table className="kaizen-table crm-table">
              <thead>
                <tr>
                  <th>Mã</th>
                  <th>Khách</th>
                  <th>Vấn đề</th>
                  <th>Ưu tiên</th>
                  <th>SLA</th>
                  <th>Phụ trách</th>
                  <th>Trạng thái</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {tickets.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <input
                        className="kaizen-input"
                        value={row.code}
                        onChange={(e) =>
                          updateTicket(row.id, "code", e.target.value)
                        }
                      />
                    </td>
                    <td>
                      <input
                        className="kaizen-input"
                        value={row.customer}
                        onChange={(e) =>
                          updateTicket(row.id, "customer", e.target.value)
                        }
                      />
                    </td>
                    <td>
                      <input
                        className="kaizen-input"
                        value={row.topic}
                        onChange={(e) =>
                          updateTicket(row.id, "topic", e.target.value)
                        }
                      />
                    </td>
                    <td>
                      <select
                        className="kaizen-select"
                        value={row.priority}
                        onChange={(e) =>
                          updateTicket(
                            row.id,
                            "priority",
                            e.target.value as CrmTicket["priority"]
                          )
                        }
                      >
                        <option value="Cao">Cao</option>
                        <option value="Trung bình">Trung bình</option>
                        <option value="Thấp">Thấp</option>
                      </select>
                    </td>
                    <td>
                      <input
                        type="date"
                        value={row.sla}
                        onChange={(e) =>
                          updateTicket(row.id, "sla", e.target.value)
                        }
                      />
                    </td>
                    <td>
                      <input
                        className="kaizen-input"
                        value={row.owner}
                        onChange={(e) =>
                          updateTicket(row.id, "owner", e.target.value)
                        }
                      />
                    </td>
                    <td>
                      <select
                        className="kaizen-select"
                        value={row.status}
                        onChange={(e) =>
                          updateTicket(
                            row.id,
                            "status",
                            e.target.value as CrmTicketStatus
                          )
                        }
                      >
                        {crmTicketStatuses.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <RowActions>
                        <button
                          type="button"
                          className="bcg-del"
                          onClick={() =>
                            setTickets((prev) =>
                              prev.filter((r) => r.id !== row.id)
                            )
                          }
                          disabled={tickets.length <= 1}
                        >
                          Xóa
                        </button>
                      </RowActions>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "pipeline" && (
        <div className="crm-panel">
          <div className="crm-pipe-board">
            {crmJourneyStages.map((stage) => {
              const cols = pipeline.filter((p) => p.stage === stage);
              const sum = cols.reduce((s, p) => s + p.value, 0);
              return (
                <div className="crm-pipe-col" key={stage}>
                  <div className="crm-pipe-head">
                    <b>{stage}</b>
                    <small>
                      {cols.length} KH · {fmt(sum)} tr
                    </small>
                  </div>
                  {cols.map((row) => (
                    <div className="crm-pipe-card" key={row.id}>
                      <input
                        className="kaizen-input"
                        value={row.customer}
                        aria-label="Khách pipeline"
                        onChange={(e) =>
                          updatePipe(row.id, "customer", e.target.value)
                        }
                      />
                      <div className="crm-pipe-meta">
                        <input
                          type="number"
                          step="any"
                          value={row.value}
                          aria-label="Giá trị"
                          onChange={(e) =>
                            updatePipe(
                              row.id,
                              "value",
                              Number(e.target.value) || 0
                            )
                          }
                        />
                        <select
                          className="kaizen-select"
                          value={row.stage}
                          onChange={(e) =>
                            updatePipe(
                              row.id,
                              "stage",
                              e.target.value as CrmJourneyStage
                            )
                          }
                        >
                          {crmJourneyStages.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                      <input
                        className="kaizen-input"
                        value={row.owner}
                        aria-label="Phụ trách"
                        onChange={(e) =>
                          updatePipe(row.id, "owner", e.target.value)
                        }
                      />
                      <RowActions>
                        <button
                          type="button"
                          className="bcg-del"
                          onClick={() =>
                            setPipeline((prev) =>
                              prev.filter((r) => r.id !== row.id)
                            )
                          }
                        >
                          Xóa
                        </button>
                      </RowActions>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
          <button
            type="button"
            style={{ marginTop: 12 }}
            onClick={() =>
              setPipeline((prev) => [
                ...prev,
                {
                  id: newId(),
                  customer: "Khách / lead mới",
                  stage: "Biết",
                  value: 10,
                  owner: "CSKH",
                },
              ])
            }
          >
            + Thêm vào pipeline
          </button>
        </div>
      )}
    </section>
  );
}
