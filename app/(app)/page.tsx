import Link from "next/link";
import { dashboard } from "../../src/lib/documents";
import { requirePageActor } from "../../src/lib/session";

export default async function DashboardPage() {
  const actor = await requirePageActor();
  const data = await dashboard(actor);
  return (
    <>
      <h1>ภาพรวม <span className="muted">Dashboard</span></h1>
      <div className="grid">
        <section className="card"><h2>เอกสาร</h2><p>{data.documentCount}</p></section>
        <section className="card"><h2>ถังขยะ</h2><p>{actor.role === "admin" ? data.trashCount : "เฉพาะผู้ดูแล"}</p></section>
        <section className="card"><h2>กิจกรรมล่าสุด</h2><p>{data.activity.length} รายการ</p></section>
      </div>
      <section className="card">
        <h2>เอกสารล่าสุด</h2>
        {data.recent.length === 0 ? <p>ยังไม่มีเอกสาร</p> : (
          <ul>
            {data.recent.map((doc) => (
              <li key={doc.id}><Link href={`/documents/${doc.id}`}>{doc.title}</Link> · {doc.document_number}</li>
            ))}
          </ul>
        )}
      </section>
      <section className="card">
        <h2>กิจกรรม</h2>
        <ul>
          {data.activity.map((item, index) => (
            <li key={index}>{String((item as { actor_name: string }).actor_name)} · {String((item as { action: string }).action)}</li>
          ))}
        </ul>
      </section>
    </>
  );
}
