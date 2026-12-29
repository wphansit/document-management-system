import { listTrash } from "../../../src/lib/documents";
import { requirePageActor } from "../../../src/lib/session";
import { RestoreButton } from "../../../src/components/RestoreButton";

export default async function TrashPage() {
  const actor = await requirePageActor();
  if (actor.role !== "admin") return <p className="error" role="alert">เฉพาะผู้ดูแลที่เปิดถังขยะได้</p>;
  const rows = await listTrash(actor);
  return (
    <>
      <h1>ถังขยะ <span className="muted">Trash</span></h1>
      <section className="card">
        {rows.length === 0 ? <p>ถังขยะว่าง</p> : (
          <table>
            <thead><tr><th>ชื่อ</th><th>เลขที่</th><th></th></tr></thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.title}</td>
                  <td>{row.document_number}</td>
                  <td><RestoreButton id={row.id} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
