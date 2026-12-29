import { listDueDispositions } from "../../../src/lib/documents";
import { listFolders } from "../../../src/lib/folders";
import { listAccessRequests, listBreaches } from "../../../src/lib/privacy";
import { requirePageActor } from "../../../src/lib/session";
import { listUsers } from "../../../src/lib/users";
import { AdminPanel } from "../../../src/components/AdminPanel";

export default async function AdminPage() {
  const actor = await requirePageActor();
  if (actor.role !== "admin") return <p className="error" role="alert">เฉพาะผู้ดูแลระบบ</p>;
  const [users, folders, due, requests, breaches] = await Promise.all([
    listUsers(actor),
    listFolders(actor),
    listDueDispositions(actor),
    listAccessRequests(actor),
    listBreaches(actor),
  ]);
  return (
    <>
      <h1>บริหารระบบ <span className="muted">Admin</span></h1>
      <AdminPanel
        users={users.map((user) => ({ id: user.id, email: user.email, name: user.name, role: user.role }))}
        folders={folders.map((folder) => ({ id: folder.id, name: folder.name, accessMode: folder.access_mode }))}
        due={due.map((doc) => ({ id: doc.id, title: doc.title, documentNumber: doc.document_number }))}
        requests={requests as Array<{ id: string; email: string; request_type: string; status: string }>}
        breaches={breaches as Array<{ id: string; summary: string; severity: string }>}
      />
    </>
  );
}
