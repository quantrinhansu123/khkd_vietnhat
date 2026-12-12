"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  competitorAds,
  competitorFactors,
  competitorNames,
  competitorWatch,
  fiveForces,
} from "@/lib/data";

export default function CompetitorAnalysis() {
  const [names, setNames] = useState<string[]>(() => [...competitorNames]);
  const [rows, setRows] = useState(() =>
    competitorFactors.map((f) => ({ ...f, scores: [...f.scores] }))
  );

  const { totals, weightSum, bestIdx } = useMemo(() => {
    const sum = rows.reduce((s, r) => s + r.weight, 0);
    const t = names.map((_, c) =>
      sum === 0
        ? 0
        : rows.reduce((s, r) => s + (r.weight / sum) * r.scores[c], 0)
    );
    return {
      totals: t,
      weightSum: sum,
      bestIdx: t.indexOf(Math.max(...t)),
    };
  }, [rows, names]);

  function setWeight(i: number, v: string) {
    setRows((prev) =>
      prev.map((r, idx) => (idx === i ? { ...r, weight: Number(v) } : r))
    );
  }

  function setScore(i: number, c: number, v: string) {
    const n = Math.min(4, Math.max(1, Number(v) || 1));
    setRows((prev) =>
      prev.map((r, idx) =>
        idx === i
          ? { ...r, scores: r.scores.map((s, k) => (k === c ? n : s)) }
          : r
      )
    );
  }

  return (
    <section id="doi-thu">
      <h2>Phân tích đối thủ</h2>
      <p>
        Ma trận hồ sơ cạnh tranh (CPM): chấm từng yếu tố từ 1 (yếu) đến 4
        (mạnh) và gán trọng số. <b>Điểm và trọng số đang nhập là minh họa</b>,
        chưa phải khảo sát thật. Đội sales điền lại theo thực tế; đổi được cả
        tên đối thủ.
      </p>

      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Yếu tố cạnh tranh</th>
              <th>Trọng số (%)</th>
              {names.map((n, c) => (
                <th key={c}>
                  <input
                    type="text"
                    aria-label={`Tên đối thủ ${c + 1}`}
                    value={n}
                    onChange={(e) =>
                      setNames((prev) =>
                        prev.map((x, k) => (k === c ? e.target.value : x))
                      )
                    }
                    style={{ width: 130 }}
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.name}>
                <td>{r.name}</td>
                <td>
                  <input
                    type="number"
                    step="any"
                    aria-label={`Trọng số ${r.name}`}
                    value={r.weight}
                    onChange={(e) => setWeight(i, e.target.value)}
                  />
                </td>
                {r.scores.map((s, c) => (
                  <td key={c}>
                    <input
                      type="number"
                      min={1}
                      max={4}
                      step={1}
                      aria-label={`${r.name} – ${names[c]}`}
                      value={s}
                      onChange={(e) => setScore(i, c, e.target.value)}
                    />
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td>
                <b>Điểm có trọng số</b>
              </td>
              <td>
                <b>{weightSum}%</b>
              </td>
              {totals.map((t, c) => (
                <td
                  key={c}
                  style={c === bestIdx ? { color: "#219653" } : undefined}
                >
                  <b>{t.toFixed(2)}</b>
                  {c === bestIdx ? " ▲" : ""}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      {weightSum !== 100 && (
        <p style={{ color: "#d65a5a" }}>
          Tổng trọng số đang là {weightSum}%, không phải 100%. Điểm vẫn được quy
          về 100% để so sánh.
        </p>
      )}
      <p className="temple-note">
        Điểm cao nhất được đánh dấu ▲. Điểm của &quot;{names[0]}&quot; so với đối
        thủ cho biết vị thế cạnh tranh; chênh lệch từng yếu tố chỉ ra chỗ cần cải
        thiện. Số thị phần tương đối cho ma trận BCG có thể lấy từ đây khi có số
        thật.
      </p>

      <h3 style={{ marginTop: 24 }}>Quảng cáo đối thủ thu thập</h3>
      <p>
        Ảnh / mẫu ads theo dõi trên Meta — dùng để đối chiếu nội dung, ưu đãi và
        kênh bán.
      </p>
      <div className="competitor-ads">
        {competitorAds.map((ad) => (
          <article className="competitor-ad" key={ad.src}>
            <figure className="auto-post-figure">
              <Image
                src={ad.src}
                alt={ad.alt}
                width={900}
                height={1400}
                className="auto-post-img"
                sizes="(max-width: 900px) 100vw, 560px"
              />
              <figcaption>
                <b>{ad.name}</b> · {ad.channel}
              </figcaption>
            </figure>
            <div className="competitor-ad-meta">
              <p>
                <b>Ưu đãi:</b> {ad.offer}
              </p>
              <p>
                <b>Góc đánh:</b> {ad.focus}
              </p>
              <p>
                <b>Liên hệ / kênh:</b> {ad.contacts}
              </p>
              <p className="temple-note">{ad.insight}</p>
            </div>
          </article>
        ))}
      </div>

      <h3 style={{ marginTop: 24 }}>5 lực lượng cạnh tranh của ngành</h3>
      <div className="grid">
        {fiveForces.map((f) => (
          <div className="tile" key={f.name}>
            <b>{f.name}</b>
            <p>{f.note}</p>
          </div>
        ))}
      </div>

      <h3 style={{ marginTop: 24 }}>Danh sách theo dõi đối thủ</h3>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th>Hạng mục theo dõi</th>
              <th>Nguồn dữ liệu</th>
              <th>Tần suất</th>
            </tr>
          </thead>
          <tbody>
            {competitorWatch.map((w) => (
              <tr key={w.item}>
                <td>{w.item}</td>
                <td>{w.source}</td>
                <td>{w.cycle}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
