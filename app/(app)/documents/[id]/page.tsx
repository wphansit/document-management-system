import Link from "next/link";
import { getDocument } from "../../../../src/lib/documents";
import { requirePageActor } from "../../../../src/lib/session";
import { DocumentActions } from "../../../../src/components/DocumentActions";
import { isAppError } from "../../../../src/lib/errors";

export default async function DocumentPage({ params }: { params: Promise<{ id: string }> }) {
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
  const doc = data.document;
  return (
    <>
      <h1>{doc.title}</h1>
      <section className="card">
        <p>เลขที่ {doc.document_number} · โฟลเดอร์ {doc.folder_name}</p>
        <p>{doc.description || "ไม่มีคำอธิบาย"}</p>
        <p>เจ้าของ {doc.owner_name} · วันที่มีผล {doc.effective_date || "-"}</p>
        <p>แท็ก {(doc.tags ?? []).join(", ") || "-"}</p>
        <p>SHA-256 {doc.sha256}</p>
        <p>PDF/A: {doc.pdfa_status === "declared" ? "พบการประกาศในไฟล์" : doc.pdfa_status === "not_declared" ? "เป็น PDF แต่ไม่พบการประกาศ PDF/A" : "ไม่ใช่ PDF"}</p>
        {doc.contains_pii ? <p className="badge">มีข้อมูลส่วนบุคคล: {(doc.pii_categories ?? []).join(", ")}</p> : null}
        {doc.legal_hold ? <p className="error">Legal hold: {doc.legal_hold_reason}</p> : null}
        <p className="row">
          {data.preview ? <Link className="button" href={`/documents/${doc.id}/preview`}>ดูตัวอย่าง</Link> : null}
          <a className="button" href={`/api/documents/${doc.id}/file?download=1`}>ดาวน์โหลด</a>
        </p>
      </section>
      <section className="card">
        <h2>ประวัติเวอร์ชัน</h2>
        <table>
          <thead><tr><th>เวอร์ชัน</th><th>ไฟล์</th><th>ผู้อัปโหลด</th><th>แฮช</th><th></th></tr></thead>
          <tbody>
            {(data.versions as Array<{ version_number: number; file_name: string; uploaded_by_name: string; sha256: string }>).map((version) => (
              <tr key={version.version_number}>
                <td>{version.version_number}</td>
                <td>{version.file_name}</td>
                <td>{version.uploaded_by_name}</td>
                <td><code>{version.sha256.slice(0, 12)}</code></td>
                <td><a href={`/api/documents/${doc.id}/file?version=${version.version_number}&download=1`}>ดาวน์โหลด</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <DocumentActions id={doc.id} role={actor.role} title={doc.title} description={doc.description} tags={(doc.tags ?? []).join(", ")} legalHold={doc.legal_hold} />
    </>
  );
}
