"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function UploadForm({ folders }: { folders: Array<{ id: string; name: string }> }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <form
      className="card"
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        setError("");
        const form = new FormData(event.currentTarget);
        form.set("containsPii", form.get("containsPii") ? "true" : "false");
        const response = await fetch("/api/documents", { method: "POST", body: form });
        const body = await response.json();
        setPending(false);
        if (!response.ok) {
          setError(body.error?.message ?? "อัปโหลดไม่สำเร็จ");
          return;
        }
        router.push(`/documents/${body.data.document.id}`);
        router.refresh();
      }}
    >
      <label htmlFor="file">ไฟล์</label>
      <input id="file" name="file" type="file" required accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.png,.jpg,.jpeg,.gif,.webp" />
      <label htmlFor="title">ชื่อเอกสาร</label>
      <input id="title" name="title" required maxLength={200} />
      <label htmlFor="documentNumber">เลขที่เอกสาร</label>
      <input id="documentNumber" name="documentNumber" required maxLength={40} />
      <label htmlFor="folderId">โฟลเดอร์</label>
      <select id="folderId" name="folderId" required>
        {folders.map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
      </select>
      <label htmlFor="description">คำอธิบาย</label>
      <textarea id="description" name="description" rows={3} />
      <label htmlFor="tags">แท็ก คั่นด้วยจุลภาค</label>
      <input id="tags" name="tags" />
      <label htmlFor="ownerName">เจ้าของ</label>
      <input id="ownerName" name="ownerName" />
      <label htmlFor="effectiveDate">วันที่มีผล</label>
      <input id="effectiveDate" name="effectiveDate" type="date" />
      <label htmlFor="sourceName">แหล่งที่มา</label>
      <input id="sourceName" name="sourceName" />
      <label htmlFor="containsPii"><input id="containsPii" name="containsPii" type="checkbox" /> มีข้อมูลส่วนบุคคล</label>
      <label htmlFor="piiCategories">ประเภทข้อมูลส่วนบุคคล</label>
      <input id="piiCategories" name="piiCategories" placeholder="เช่น ชื่อ, อีเมล" />
      {error ? <p className="error" role="alert">{error}</p> : null}
      <p><button type="submit" disabled={pending}>{pending ? "กำลังอัปโหลด" : "บันทึกเอกสาร"}</button></p>
    </form>
  );
}
