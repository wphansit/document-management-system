"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function FolderForm({ admin }: { admin: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  return (
    <form
      className="card"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const response = await fetch("/api/folders", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            name: form.get("name"),
            accessMode: form.get("accessMode") || "open",
            retentionDays: Number(form.get("retentionDays") || 365),
            dispositionAction: form.get("dispositionAction") || "review",
          }),
        });
        const body = await response.json();
        if (!response.ok) {
          setError(body.error?.message ?? "สร้างโฟลเดอร์ไม่สำเร็จ");
          return;
        }
        router.refresh();
      }}
    >
      <h2>สร้างโฟลเดอร์</h2>
      <label htmlFor="folder-name">ชื่อ</label>
      <input id="folder-name" name="name" required />
      {admin ? (
        <>
          <label htmlFor="accessMode">การเข้าถึง</label>
          <select id="accessMode" name="accessMode" defaultValue="open">
            <option value="open">เปิด</option>
            <option value="restricted">จำกัด</option>
          </select>
        </>
      ) : null}
      <label htmlFor="retentionDays">ระยะเก็บรักษา (วัน)</label>
      <input id="retentionDays" name="retentionDays" type="number" min={1} defaultValue={365} />
      <label htmlFor="dispositionAction">เมื่อครบกำหนด</label>
      <select id="dispositionAction" name="dispositionAction" defaultValue="review">
        <option value="review">ทบทวน</option>
        <option value="destroy">ทำลายหลังทบทวน</option>
        <option value="transfer">โอนย้าย</option>
      </select>
      {error ? <p className="error" role="alert">{error}</p> : null}
      <p><button type="submit">สร้าง</button></p>
    </form>
  );
}
