"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function DocumentActions(props: {
  id: string;
  role: string;
  title: string;
  description: string;
  tags: string;
  legalHold: boolean;
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const canEdit = props.role === "admin" || props.role === "editor";

  async function send(url: string, init: RequestInit) {
    const response = await fetch(url, init);
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      setMessage(body.error?.message ?? "ทำรายการไม่สำเร็จ");
      return;
    }
    setMessage("บันทึกแล้ว");
    router.refresh();
  }

  return (
    <section className="card">
      <h2>การทำงาน</h2>
      <p>
        <button type="button" onClick={() => send(`/api/documents/${props.id}/verify`, { method: "POST" })}>ตรวจ SHA-256</button>
      </p>
      {canEdit ? (
        <>
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              await send(`/api/documents/${props.id}`, {
                method: "PATCH",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({
                  title: form.get("title"),
                  description: form.get("description"),
                  tags: form.get("tags"),
                }),
              });
            }}
          >
            <label htmlFor="title">ชื่อ</label>
            <input id="title" name="title" defaultValue={props.title} />
            <label htmlFor="description">คำอธิบาย</label>
            <textarea id="description" name="description" defaultValue={props.description} />
            <label htmlFor="tags">แท็ก</label>
            <input id="tags" name="tags" defaultValue={props.tags} />
            <p><button type="submit">บันทึก metadata</button></p>
          </form>
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              await send(`/api/documents/${props.id}/versions`, { method: "POST", body: form });
            }}
          >
            <label htmlFor="version-file">ไฟล์เวอร์ชันใหม่</label>
            <input id="version-file" name="file" type="file" required />
            <label htmlFor="note">หมายเหตุ</label>
            <input id="note" name="note" />
            <p><button type="submit">อัปโหลดเวอร์ชัน</button></p>
          </form>
          <button className="danger" type="button" onClick={() => send(`/api/documents/${props.id}`, { method: "DELETE" })}>ย้ายไปถังขยะ</button>
        </>
      ) : null}
      {props.role === "admin" ? (
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            await send(`/api/documents/${props.id}/hold`, {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ hold: !props.legalHold, reason: form.get("reason") }),
            });
          }}
        >
          <label htmlFor="reason">เหตุผล legal hold</label>
          <input id="reason" name="reason" />
          <p><button className="secondary" type="submit">{props.legalHold ? "ปลด legal hold" : "ตั้ง legal hold"}</button></p>
        </form>
      ) : null}
      {message ? <p role="status">{message}</p> : null}
    </section>
  );
}
