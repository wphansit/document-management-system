import { listAudit, verifyAuditChain } from "../../../src/lib/audit";
import { requirePageActor } from "../../../src/lib/session";

export default async function AuditPage() {
  const actor = await requirePageActor();
  if (actor.role !== "admin") return <p className="error" role="alert">เฉพาะผู้ดูแลที่ดูบันทึกทั้งระบบได้</p>;
  const [rows, chain] = await Promise.all([listAudit(80), verifyAuditChain()]);
  return (
    <>
      <h1>บันทึกการใช้งาน <span className="muted">Audit log</span></h1>
      <p className={chain.ok ? "ok" : "error"} role="status">
        ตรวจสายแฮช: {chain.ok ? "ตรงกัน" : "พบความไม่ต่อเนื่อง"} · {chain.checked} รายการ · เก็บอย่างน้อย 90 วัน
      </p>
      <section className="card">
        <table>
          <thead><tr><th>เวลา</th><th>ผู้ทำ</th><th>การกระทำ</th><th>รายการ</th></tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.seq}>
                <td>{new Date(row.created_at).toISOString()}</td>
                <td>{row.actor_name}</td>
                <td>{row.action}</td>
                <td>{row.entity_type} {row.entity_id}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
