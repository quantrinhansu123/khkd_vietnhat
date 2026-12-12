import Image from "next/image";

export default function DealerDetect() {
  return (
    <section id="dealer-detect">
      <h2>Phát hiện đại lý</h2>
      <p>
        Minh họa comment chào hàng trên nhóm Facebook — app nhận diện đại lý /
        đối thủ (tên cửa hàng, địa chỉ, Zalo) để theo dõi và lọc khỏi luồng lead
        mua hàng.
      </p>
      <figure className="auto-post-figure">
        <Image
          src="/facebook-dealer-hong-duong.png"
          alt="Comment chào hàng Bao bì Hồng Dương — ví dụ phát hiện đại lý"
          width={900}
          height={520}
          className="auto-post-img"
          sizes="(max-width: 900px) 100vw, 720px"
        />
        <figcaption>
          Ví dụ: Bao bì Hồng Dương · 196 La Thành, Ô Chợ Dừa, Hà Nội · Zalo
          0982.711.998 — thùng carton, băng dính, xốp nổ, xốp foam, màng PE.
        </figcaption>
      </figure>
    </section>
  );
}
