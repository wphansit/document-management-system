# Coding standard

มาตรฐานนี้ใช้ตอนคนหรือ AI agent แก้คลังเอกสาร

## ลำดับงาน

ทำตามลำดับบนกระดาน AI coding standard:

1. BOS
2. PRD
3. Requirement / feature
4. System Architecture
5. Design
6. Task
7. Test Case แล้วจึงลงมือเขียนโค้ดให้ตรงเอกสาร

ถ้าโค้ดกับเอกสารไม่ตรง ให้แก้ให้ตรงกันก่อนถือว่างานเสร็จ

## กติกาโค้ด

- TypeScript แบบ strict
- business rule อยู่ใน `src/lib` ไม่กระจายในหน้า UI
- route handler ทำแค่รับคำขอ เรียก service และส่งคำตอบ
- ตั้งชื่อ requirement, task และ test case ด้วยรหัสเดิม เช่น `FR-07`, `T-05`, `TC-06`
- ข้อความที่ผู้ใช้เห็นเป็นภาษาไทย ข้อความ error ของ API มี `code` ภาษาอังกฤษและ `message` ภาษาไทย
- ห้ามเพิ่มฟีเจอร์นอก requirement โดยไม่ปรับ PRD และรายการ requirement ก่อน

## ข้อมูล

- เปลี่ยน schema ด้วยไฟล์ใหม่ใน `migrations/`
- ห้ามแก้ migration ที่อยู่ใน `main` แล้ว
- seed ต้องรันซ้ำได้โดยไม่สร้างเอกสารซ้ำ

## การตรวจก่อนจบงาน

- `npm test` ผ่าน
- `npm run lint` ผ่าน
- `npm run build` ผ่าน
- task ใน `docs/06-tasks/tasks.md` ตรงกับงานที่ทำแล้ว
