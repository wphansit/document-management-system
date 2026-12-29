# API spec

**อ้างอิง:** [ui-flows.md](./ui-flows.md)

ทุก endpoint ยกเว้น `/api/auth/*` ต้องมี session ของ Auth.js คำตอบ JSON ใช้รูปแบบ `{ "data": ... }` หรือ `{ "error": { "code", "message" } }`

| Method | Path | ความหมาย | สำเร็จ | ล้มเหลวที่ต้องมี |
| --- | --- | --- | --- | --- |
| GET | `/api/me` | ผู้ใช้ปัจจุบัน | 200 | 401 |
| GET | `/api/dashboard` | ตัวเลข เอกสารล่าสุด กิจกรรม | 200 | 401 |
| GET | `/api/folders` | ต้นไม้โฟลเดอร์ที่ดูได้ | 200 | 401 |
| POST | `/api/folders` | สร้างโฟลเดอร์ | 201 | 400, 403 |
| PATCH | `/api/folders/:id` | แก้ชื่อหรือโหมด | 200 | 403, 404 |
| PUT | `/api/folders/:id/grants` | ตั้งสิทธิ์รายคน | 200 | 403 |
| GET | `/api/documents` | ค้นหาและกรอง | 200 | 401 |
| POST | `/api/documents` | อัปโหลด `multipart/form-data` | 201 | 400, 403, 409 |
| GET | `/api/documents/:id` | รายละเอียดและเวอร์ชัน | 200 | 403, 404 |
| PATCH | `/api/documents/:id` | แก้ metadata | 200 | 403, 409 |
| DELETE | `/api/documents/:id` | soft delete | 200 | 403, 404 |
| POST | `/api/documents/:id/versions` | เวอร์ชันใหม่ | 201 | 400, 403 |
| GET | `/api/documents/:id/file` | ไฟล์ปัจจุบัน `?download=1` เพื่อดาวน์โหลด และ `?version=` สำหรับฉบับเก่า | 200 | 403, 404 |
| POST | `/api/documents/:id/verify` | ตรวจ SHA-256 | 200 | 403, 404 |
| POST | `/api/documents/:id/hold` | ตั้งหรือปลด legal hold | 200 | 403 |
| GET | `/api/retention` | เอกสารที่ครบกำหนดทบทวน | 200 | 403 |
| POST | `/api/retention` | ตัดสิน retain, destroy หรือ transfer | 200 | 403, 409 |
| GET | `/api/privacy` | ส่งออกข้อมูลของผู้ใช้ | 200 | 401 |
| POST | `/api/privacy` | คำขอข้อมูลส่วนบุคคล หรือบันทึกเหตุละเมิดเมื่อเป็น admin | 200 | 400, 403 |
| GET | `/api/trash` | เอกสารที่ลบแล้ว | 200 | 403 |
| POST | `/api/trash/:id/restore` | กู้คืน | 200 | 403, 404 |
| GET | `/api/audit` | audit log | 200 | 403 |
| GET | `/api/users` | รายชื่อผู้ใช้ | 200 | 403 |
| PATCH | `/api/users/:id` | เปลี่ยนบทบาท | 200 | 400, 403 |

## Query ของรายการเอกสาร

- `q` คำค้น
- `folderId` กรองโฟลเดอร์
- `tag` กรองแท็ก
- `type` เป็น `pdf`, `office`, `image`
- `sort` เป็น `updated`, `title`, `effective`
- `order` เป็น `asc` หรือ `desc`
- `pii` เป็น `1` หรือ `0`

## ฟิลด์อัปโหลด

`file`, `title`, `description`, `folderId`, `tags`, `documentNumber`, `effectiveDate`, `ownerName`, `sourceName`, `containsPii`, `piiCategories`

`tags` ส่งเป็นข้อความคั่นด้วยจุลภาค เจ้าของเริ่มต้นคือผู้ที่อัปโหลด

## Schema โดยย่อ

เอกสารในรายการ:

```json
{
  "id": "uuid",
  "title": "นโยบายความปลอดภัยสารสนเทศ",
  "documentNumber": "IS-001",
  "folderId": "uuid",
  "folderName": "นโยบาย",
  "tags": ["ความปลอดภัย"],
  "ownerName": "ธนา ผู้จัดทำ",
  "effectiveDate": "2026-01-15",
  "mimeType": "application/pdf",
  "version": 2,
  "updatedAt": "2026-12-01T03:00:00.000Z"
}
```
