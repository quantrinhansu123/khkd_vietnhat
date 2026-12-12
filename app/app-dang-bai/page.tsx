import AutoPost from "@/components/AutoPost";
import DealerDetect from "@/components/DealerDetect";

export default function AutoPostPage() {
  return (
    <>
      <section id="app-kinh-doanh">
        <h2>App kinh doanh</h2>
        <p>
          Bộ công cụ số: đăng bài / phản hồi hỏi hàng tự động và phát hiện đại
          lý trên nhóm Facebook ngành.
        </p>
      </section>
      <AutoPost />
      <DealerDetect />
    </>
  );
}
