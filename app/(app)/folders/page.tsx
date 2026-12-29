import { listFolders } from "../../../src/lib/folders";
import { requirePageActor } from "../../../src/lib/session";
import { FolderForm } from "../../../src/components/FolderForm";

export default async function FoldersPage() {
  const actor = await requirePageActor();
  const folders = await listFolders(actor);
  return (
    <>
      <h1>โฟลเดอร์ <span className="muted">Folders</span></h1>
      <section className="card">
        <table>
          <thead><tr><th>ชื่อ</th><th>การเข้าถึง</th><th>เก็บรักษา</th><th>การจำหน่าย</th></tr></thead>
          <tbody>
            {folders.map((folder) => (
              <tr key={folder.id}>
                <td>{folder.name}</td>
                <td>{folder.access_mode === "restricted" ? "จำกัด" : "เปิด"}</td>
                <td>{folder.retention_days} วัน</td>
                <td>{folder.disposition_action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {actor.role !== "viewer" ? <FolderForm admin={actor.role === "admin"} /> : null}
    </>
  );
}
