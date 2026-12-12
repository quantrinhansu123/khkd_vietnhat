import { customerApproach } from "@/lib/data";

export default function CustomerApproach() {
  return (
    <section id="approach">
      <h2>Phương án tiếp cận khách hàng</h2>
      <p>
        Hành trình <b>Biết → Hiểu → Tin → Yêu</b>: từ lần đầu biết đến gắn bó
        lâu dài.
      </p>

      <div className="approach-flow">
        {customerApproach.map((s, i) => (
          <span key={s.step} style={{ display: "contents" }}>
            {i > 0 && <div className="approach-arrow">→</div>}
            <div
              className="approach-card"
              style={{ borderTopColor: s.color }}
            >
              <div className="approach-step" style={{ color: s.color }}>
                {s.step}
              </div>
              <b>{s.title}</b>
              <ul>
                {s.detail.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
          </span>
        ))}
      </div>
    </section>
  );
}
