import { business6P } from "@/lib/data";

export default function Business6P() {
  return (
    <section id="six-p">
      <h2>Phương án kinh doanh 6P</h2>
      <p>
        Khung vận hành thương mại: <b>Product · Price · Place · Promotion ·
        People · Process</b>.
      </p>
      <div className="sixp-grid">
        {business6P.map((p) => (
          <div
            className="sixp-card"
            key={p.code}
            style={{ borderTopColor: p.color }}
          >
            <small style={{ color: p.color }}>{p.code}</small>
            <h3>{p.name}</h3>
            <ul>
              {p.detail.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
