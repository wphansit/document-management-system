# Security guideline

แนวทางนี้ใช้กับคลังเอกสารองค์กร และสอดคล้องกับ [GUARDRAIL.md](../guardrails/GUARDRAIL.md)

## ตัวตน

- ใช้ Auth.js หน้า `/login`
- credentials ตรวจรหัสผ่านด้วย bcrypt และไม่คืน hash ให้เบราว์เซอร์
- Google OAuth เปิดเมื่อมี `AUTH_GOOGLE_ID` และ `AUTH_GOOGLE_SECRET`
- session เป็น cookie ของ Auth.js บทบาทอ่านจากฐานข้อมูล ไม่รับบทบาทจากฟอร์ม
- บน Vercel ต้องมี `AUTH_SECRET`
- ห้าม log รหัสผ่าน token หรือ cookie

## สิทธิ์

- ตรวจบทบาท DMS และสิทธิ์โฟลเดอร์ทุกครั้งที่อ่านหรือเขียนเอกสาร
- การซ่อนปุ่มใน UI ไม่ใช่การควบคุมสิทธิ์
- ไฟล์ preview และดาวน์โหลดต้องผ่านการตรวจสิทธิ์เดียวกับ metadata
- ผู้ใช้ต้องไม่เดา id แล้วเปิดเอกสารในโฟลเดอร์ `restricted` ได้
- Blob เป็น private ไฟล์ออกจากระบบผ่าน route ที่ตรวจ session เท่านั้น

## ข้อมูลและการ query

- ใช้ parameterized query ทุกครั้ง
- ห้ามต่อ SQL จากข้อความผู้ใช้ ยกเว้นชื่อคอลัมน์เรียงลำดับที่อยู่ในรายการที่อนุญาต
- จำกัดความยาว title, description, tags และคำค้น
- แสดงข้อมูลผู้ใช้เป็นข้อความ ให้ React escape ให้

## ไฟล์

- อนุญาตเฉพาะนามสกุลในรายการของระบบ และตรวจ magic bytes
- จำกัดขนาด 8 MB ในเครื่อง และ 4 MB บน Vercel
- เก็บไฟล์ด้วย storage key ที่ระบบสร้าง ไม่ใช้ path ที่ผู้ใช้ส่งมา
- ส่ง `Content-Type` จากชนิดที่ระบบบันทึก และ `X-Content-Type-Options: nosniff`
- ไม่รัน macro หรือสคริปต์ในไฟล์ Office
- เก็บ SHA-256 และปฏิเสธไฟล์เมื่อ hash ไม่ตรง

## ความลับ

- ห้ามใส่รหัสผ่าน token หรือ `DATABASE_URL` ในโค้ด production, README หรือ log
- รหัสผ่านเดโมอยู่ใน `docs/ops/DEMO_LOGIN.md` และถูกทำเครื่องหมายว่าใช้เดโมเท่านั้น
- ห้ามสร้าง `.env` ที่มีค่าจริงของระบบที่เผยแพร่
- ค่าที่โฮสต์ให้มาอ่านจาก environment เท่านั้น รายชื่ออยู่ใน `.env.example`

## Audit และความพร้อมใช้

- การเปลี่ยนข้อมูลต้องมี audit log แบบ hash chain
- ลบเอกสารแบบ soft delete
- legal hold กันการลบและทำลาย
- เก็บบันทึกอย่างน้อย 90 วัน และไม่ลบอัตโนมัติ
- migration ใหม่ต้องไม่ทำลายข้อมูลเดิม
