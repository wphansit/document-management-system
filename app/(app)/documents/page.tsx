import Link from "next/link";
import { listDocuments } from "../../../src/lib/documents";
import { listFolders } from "../../../src/lib/folders";
import { requirePageActor } from "../../../src/lib/session";

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const actor = await requirePageActor();
  const params = await searchParams;
  const [documents, folders] = await Promise.all([
    listDocuments(actor, {
      q: params.q,
      folderId: params.folderId,
      tag: params.tag,
      type: params.type,
      sort: params.sort,
      order: params.order,
      pii: params.pii,
    }),
    listFolders(actor),
  ]);

  return (
    <>
      <h1>เอกสาร <span className="muted">Documents</span></h1>
      <form className="card" method="get">
        <label htmlFor="q">ค้นหา</label>
        <input id="q" name="q" defaultValue={params.q ?? ""} placeholder="ชื่อ แท็ก เลขที่ หรือข้อความใน PDF" />
        <div className="grid">
          <div>
            <label htmlFor="folderId">โฟลเดอร์</label>
            <select id="folderId" name="folderId" defaultValue={params.folderId ?? ""}>
              <option value="">ทั้งหมด</option>
              {folders.map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="type">ชนิดไฟล์</label>
            <select id="type" name="type" defaultValue={params.type ?? ""}>
              <option value="">ทั้งหมด</option>
              <option value="pdf">PDF</option>
              <option value="office">Office</option>
              <option value="image">รูปภาพ</option>
            </select>
          </div>
          <div>
            <label htmlFor="sort">เรียงตาม</label>
            <select id="sort" name="sort" defaultValue={params.sort ?? "updated"}>
              <option value="updated">วันที่แก้ไข</option>
              <option value="title">ชื่อ</option>
              <option value="effective">วันที่มีผล</option>
            </select>
          </div>
        </div>
        <label htmlFor="tag">แท็ก</label>
        <input id="tag" name="tag" defaultValue={params.tag ?? ""} />
        <p><button type="submit">ค้นหา</button></p>
      </form>
      <section className="card">
        {documents.length === 0 ? <p>ไม่พบเอกสารที่ตรงเงื่อนไข</p> : (
          <table>
            <thead>
              <tr><th>ชื่อ</th><th>เลขที่</th><th>โฟลเดอร์</th><th>เวอร์ชัน</th><th>สถานะ</th></tr>
            </thead>
            <tbody>
              {documents.map((doc) => (
                <tr key={doc.id}>
                  <td><Link href={`/documents/${doc.id}`}>{doc.title}</Link></td>
                  <td>{doc.document_number}</td>
                  <td>{doc.folder_name}</td>
                  <td>{doc.current_version}</td>
                  <td>
                    {doc.contains_pii ? <span className="badge">มีข้อมูลส่วนบุคคล</span> : null}
                    {doc.legal_hold ? <span className="badge"> legal hold</span> : null}
                    {doc.pdfa_status === "declared" ? <span className="badge"> PDF/A</span> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
