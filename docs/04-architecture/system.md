# System Architecture

**อ้างอิง:** [functional requirements](../03-requirements/functional.md) และ [non-functional requirements](../03-requirements/non-functional.md)  
Data model อยู่ใน [data-model.md](./data-model.md) การตัดสินใจหลักอยู่ใน [adr/](./adr/README.md)

## 1. ภาพรวม

แอปเป็น Next.js App Router ตัวเดียว หน้าเว็บและ API ทำงานบน Vercel ตัวตนผู้ใช้มาจาก Auth.js ข้อมูลอยู่ใน Neon Postgres และไฟล์อยู่ใน Vercel Blob แบบ private

เมื่อรันในเครื่องโดยไม่มี `DATABASE_URL` และไม่มี Blob แอปใช้ PGlite และดิสก์ใน `.data/files` เพื่อให้พัฒนาและเทสต์ได้

```mermaid
flowchart LR
  Browser["Browser"] --> App["Next.js on Vercel"]
  App --> Auth["Auth.js"]
  Auth --> DB["Neon Postgres"]
  App --> Domain["DMS services"]
  Domain --> DB
  Domain --> Blob["Vercel Blob private"]
  Domain --> Extract["PDF text extraction"]
```

## 2. ส่วนประกอบ

| ส่วน | หน้าที่ |
| --- | --- |
| `app/` pages | UI ภาษาไทย อ่านข้อมูลผ่าน service ฝั่งเซิร์ฟเวอร์ |
| `app/api/` | JSON และไฟล์ สำหรับฟอร์ม การค้นหา preview และดาวน์โหลด |
| `auth.ts` | Auth.js ใช้ Google OAuth เมื่อมีค่า และ credentials ที่ตรวจรหัสผ่านด้วย bcrypt |
| `src/lib/session.ts` | อ่าน session แล้วโหลดบทบาทจากฐานข้อมูล |
| `src/lib/access.ts` | ตัดสินสิทธิ์โฟลเดอร์ |
| `src/lib/documents.ts` | อัปโหลด เวอร์ชัน ค้นหา ลบ กู้คืน legal hold และ disposition |
| `src/lib/storage.ts` | เขียนและอ่านไฟล์จาก Blob หรือดิสก์ในเครื่อง |
| `src/lib/audit.ts` | เขียน audit log แบบ hash chain และตรวจสายโซ่ |
| `src/lib/db.ts` | query ผ่าน `DATABASE_URL` และ PGlite เมื่อรันในเครื่อง |
| `migrations/` | schema แบบเพิ่มอย่างเดียว |
| `scripts/migrate.mjs` | รัน migration ตอน build เมื่อมีฐานข้อมูล |
| `scripts/seed.ts` | ใส่ผู้ดูแลเดโมและข้อมูลตัวอย่างเมื่อคลังยังว่าง |
| `src/lib/seed.ts` | เนื้อหา seed ที่ใช้ทั้งตอน build และตอนคำขอแรกในเครื่อง |

## 3. Data model

ดู [data-model.md](./data-model.md)

## 4. Storage

- Production database: Neon Postgres จาก Vercel Marketplace ผ่าน `DATABASE_URL`
- Production files: Vercel Blob แบบ private ไฟล์ถูกส่งออกผ่าน route ที่ตรวจสิทธิ์เท่านั้น
- Local และ test: PGlite และ `.data/files` ไม่ commit โฟลเดอร์เหล่านี้
- Full-text search ใช้ `tsvector` กับ configuration `simple` และมี `ILIKE` สำรอง เพราะภาษาไทยไม่ถูกตัดคำ

## 5. Auth และสิทธิ์

```mermaid
sequenceDiagram
  participant U as User
  participant L as Login
  participant A as Auth.js
  participant D as Database
  participant S as DMS service
  U->>L: email and password or Google
  L->>A: sign in
  A->>D: verify bcrypt or create OAuth user
  A-->>U: session cookie
  U->>S: page or API request
  S->>D: load role and folder grant
  S-->>U: data or 403
```

กฎ:

- session เป็น JWT ของ Auth.js บทบาทถูกอ่านใหม่จากฐานข้อมูลทุกคำขอ
- บัญชี credentials ถูกสร้างโดย seed หรือผู้ดูแล ไม่เปิดสมัครเอง
- ผู้ใช้ Google คนแรกได้บทบาท `admin` เมื่อยังไม่มี admin คนถัดไปได้ `viewer`
- `admin` ผ่านทุกโฟลเดอร์
- โฟลเดอร์ `open`: ทุกบทบาทดูได้ `editor` และ `admin` แก้ไขได้
- โฟลเดอร์ `restricted`: ต้องมี grant `view` หรือ `edit` และบทบาท `viewer` แก้ไขไม่ได้แม้มี grant `edit`
- สิทธิ์ของโฟลเดอร์ลูกไม่สืบทอดอัตโนมัติจากโฟลเดอร์แม่ใน MVP
- บน Vercel ต้องตั้ง `AUTH_SECRET` ห้ามใช้ค่าสำรองของเครื่องพัฒนา

## 6. การค้นหา

ค้นด้วย `search_vector @@ plainto_tsquery('simple', q)` และ `ILIKE` บน title, description, document_number, tags และ `extracted_text` ของเวอร์ชันปัจจุบัน การดึงข้อความใช้กับ PDF ที่มีชั้นข้อความ PDF สแกนจะค้นได้จาก metadata

## 7. Audit

ทุก action สำคัญเขียน `audit_events` พร้อม `prev_hash` และ `entry_hash` ถ้าเขียน audit ไม่สำเร็จ คำขอที่เปลี่ยนข้อมูลต้องล้ม ระบบไม่ลบ audit อัตโนมัติ และเก็บอย่างน้อย 90 วัน

## 8. ข้อจำกัดของโฮสต์

- ความลับอ่านจาก environment เท่านั้น รายชื่ออยู่ใน `.env.example`
- build รัน `scripts/migrate.mjs` แล้ว `scripts/seed.ts` ก่อน `next build`
- ขนาดอัปโหลดบน Vercel จำกัด 4 MB เพราะขีดจำกัด body ของ function ส่วนเครื่องพัฒนาจำกัด 8 MB
- Blob store ต้องเป็นแบบ private
