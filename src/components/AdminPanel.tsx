"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminPanel(props: {
  users: Array<{ id: string; email: string; name: string; role: string }>;
  folders: Array<{ id: string; name: string; accessMode: string }>;
  due: Array<{ id: string; title: string; documentNumber: string }>;
  requests: Array<{ id: string; email: string; request_type: string; status: string }>;
  breaches: Array<{ id: string; summary: string; severity: string }>;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function post(url: string, body: unknown, method = "POST") {
    const response = await fetch(url, {
      method,
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    setMessage(response.ok ? "บันทึกแล้ว" : data.error?.message ?? "ไม่สำเร็จ");
    router.refresh();
  }

  return (
    <>
      <section className="card">
        <h2>บทบาทผู้ใช้</h2>
        <table>
          <thead><tr><th>ชื่อ</th><th>อีเมล</th><th>บทบาท</th></tr></thead>
          <tbody>
            {props.users.map((user) => (
              <tr key={user.id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>
                  <label className="muted" htmlFor={`role-${user.id}`}>บทบาทของ {user.name}</label>
                  <select
                    id={`role-${user.id}`}
                    defaultValue={user.role}
                    onChange={(event) => post(`/api/users/${user.id}`, { role: event.target.value }, "PATCH")}
                  >
                    <option value="admin">admin</option>
                    <option value="editor">editor</option>
                    <option value="viewer">viewer</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="card">
        <h2>สิทธิ์โฟลเดอร์จำกัด</h2>
        {props.folders.filter((folder) => folder.accessMode === "restricted").map((folder) => (
          <form
            key={folder.id}
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const userId = String(form.get("userId") ?? "");
              const permission = String(form.get("permission") ?? "view") as "view" | "edit";
              post(`/api/folders/${folder.id}/grants`, { grants: userId ? [{ userId, permission }] : [] }, "PUT");
            }}
          >
            <p>{folder.name}</p>
            <label htmlFor={`user-${folder.id}`}>ผู้ใช้</label>
            <select id={`user-${folder.id}`} name="userId">
              <option value="">ไม่ให้สิทธิ์</option>
              {props.users.map((user) => <option key={user.id} value={user.id}>{user.email}</option>)}
            </select>
            <label htmlFor={`perm-${folder.id}`}>สิทธิ์</label>
            <select id={`perm-${folder.id}`} name="permission" defaultValue="view">
              <option value="view">view</option>
              <option value="edit">edit</option>
            </select>
            <p><button type="submit">บันทึกสิทธิ์</button></p>
          </form>
        ))}
      </section>
      <section className="card">
        <h2>ทบทวนการจำหน่าย</h2>
        {props.due.length === 0 ? <p>ยังไม่มีเอกสารที่ครบกำหนด</p> : props.due.map((doc) => (
          <p key={doc.id} className="row">
            <span>{doc.title} · {doc.documentNumber}</span>
            <button type="button" onClick={() => post("/api/retention", { id: doc.id, decision: "retain", note: "เก็บต่อ" })}>เก็บต่อ</button>
            <button className="danger" type="button" onClick={() => post("/api/retention", { id: doc.id, decision: "destroy", note: "ทำลายตามกำหนด" })}>ทำลาย</button>
          </p>
        ))}
      </section>
      <section className="card">
        <h2>คำขอข้อมูลส่วนบุคคล</h2>
        {props.requests.length === 0 ? <p>ยังไม่มีคำขอ</p> : (
          <ul>{props.requests.map((item) => <li key={item.id}>{item.email} · {item.request_type} · {item.status}</li>)}</ul>
        )}
      </section>
      <section className="card">
        <h2>บันทึกเหตุละเมิด</h2>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            post("/api/privacy", { kind: "breach", summary: form.get("summary"), severity: form.get("severity") });
          }}
        >
          <label htmlFor="summary">รายละเอียด</label>
          <textarea id="summary" name="summary" required />
          <label htmlFor="severity">ระดับ</label>
          <select id="severity" name="severity" defaultValue="medium">
            <option value="low">ต่ำ</option>
            <option value="medium">กลาง</option>
            <option value="high">สูง</option>
          </select>
          <p><button type="submit">บันทึกเหตุ</button></p>
        </form>
        <ul>{props.breaches.map((item) => <li key={item.id}>{item.severity}: {item.summary}</li>)}</ul>
      </section>
      {message ? <p role="status">{message}</p> : null}
    </>
  );
}
