import { getDocument } from "../../../../../src/lib/documents";
import { isAppError } from "../../../../../src/lib/errors";
import { requirePageActor } from "../../../../../src/lib/session";

export default async function PreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requirePageActor();
  const { id } = await params;
  let data: Awaited<ReturnType<typeof getDocument>> | null = null;
  let failure = "";
  try {
    data = await getDocument(actor, id);
  } catch (error) {
    if (!isAppError(error)) throw error;
    failure = error.message;
  }
  if (!data) return <p className="error" role="alert">{failure}</p>;
  const src = `/api/documents/${id}/file`;
  return (
    <>
      <h1>ดูตัวอย่าง <span className="muted">Preview</span></h1>
      <p>{data.document.title}</p>
      {!data.preview ? (
        <p>ไฟล์นี้ไม่มีตัวอย่างในเบราว์เซอร์ <a href={`${src}?download=1`}>ดาวน์โหลด</a></p>
      ) : data.document.mime_type?.startsWith("image/") ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={`ตัวอย่าง ${data.document.title}`} style={{ maxWidth: "100%" }} />
      ) : (
        <iframe title={`ตัวอย่าง ${data.document.title}`} src={src} style={{ width: "100%", height: "75vh", border: "1px solid #d5ccba" }} />
      )}
    </>
  );
}
