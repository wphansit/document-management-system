"use client";

import { useState } from "react";

export function PrivacyForm() {
  const [message, setMessage] = useState("");
  const [exportText, setExportText] = useState("");

  return (
    <section className="card">
      <h2>สิทธิของเจ้าของข้อมูล</h2>
      <p>
        <button
          type="button"
          onClick={async () => {
            const response = await fetch("/api/privacy");
            const body = await response.json();
            setExportText(JSON.stringify(body.data, null, 2));
          }}
        >
          ดาวน์โหลดข้อมูลของฉัน
        </button>
      </p>
      {exportText ? <pre>{exportText}</pre> : null}
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const response = await fetch("/api/privacy", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ requestType: form.get("requestType"), note: form.get("note") }),
          });
          setMessage(response.ok ? "ส่งคำขอแล้ว" : "ส่งคำขอไม่สำเร็จ");
        }}
      >
        <label htmlFor="requestType">ประเภทคำขอ</label>
        <select id="requestType" name="requestType" defaultValue="access">
          <option value="access">ขอเข้าถึงข้อมูล</option>
          <option value="erasure">ขอลบข้อมูล</option>
          <option value="withdraw_consent">ถอนความยินยอม</option>
        </select>
        <label htmlFor="note">รายละเอียด</label>
        <textarea id="note" name="note" />
        <p><button type="submit">ส่งคำขอ</button></p>
      </form>
      {message ? <p role="status">{message}</p> : null}
    </section>
  );
}
