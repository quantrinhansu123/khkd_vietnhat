import Image from "next/image";

const samples = [
  {
    src: "/facebook-lead-xop.png",
    alt: "Bài hỏi mua bóng xốp trên nhóm Facebook — Gia Lâm, Hà Nội",
    caption:
      "Lead hỏi hàng: “E cần chục cây bóng xốp tại Gia Lâm Hà Nội” — app phát hiện và gợi ý phản hồi.",
  },
  {
    src: "/facebook-post-xop-hoi-dn.png",
    alt: "Bài chào bán xốp hơi trên nhóm Facebook — Đà Nẵng",
    caption:
      "Mẫu đăng bài bán: xốp hơi nhiều kích thước, PE, foam EVA — SĐT 0777431944 · 501 Điện Biên Phủ, Đà Nẵng.",
  },
  {
    src: "/facebook-ads-xop-no.png",
    alt: "Quảng cáo Facebook xốp nổ chống sốc — mẫu nội dung AI",
    caption:
      "Mẫu ads: xốp nổ chống sốc từ 236k/cây · ship HN, HCM · đặt lẻ / full xe — tham chiếu kịch bản đăng tự động.",
  },
];

export default function AutoPost() {
  return (
    <section id="auto-post">
      <h2>App tự động đăng bài</h2>
      <p>
        Minh họa trên nhóm Facebook ngành xốp: bài hỏi hàng (lead) và bài chào
        bán (kịch bản đăng tự động theo mẫu).
      </p>
      <div className="auto-post-gallery">
        {samples.map((s) => (
          <figure className="auto-post-figure" key={s.src}>
            <Image
              src={s.src}
              alt={s.alt}
              width={900}
              height={700}
              className="auto-post-img"
              sizes="(max-width: 900px) 100vw, 480px"
            />
            <figcaption>{s.caption}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
