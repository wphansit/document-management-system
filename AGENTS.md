# AGENTS.md

กติกาสำหรับ AI coding agent ที่ทำงานในคลังนี้ สรุปอยู่ใน [docs/guidelines/AGENTS.md](docs/guidelines/AGENTS.md)

## ก่อนแก้โค้ด

1. อ่าน [docs/README.md](docs/README.md) แล้วอ่านขั้น [01-business](docs/01-business/README.md) ถึง [07-test-cases](docs/07-test-cases/README.md)
2. อ่าน [docs/guardrails/GUARDRAIL.md](docs/guardrails/GUARDRAIL.md), [docs/guidelines/SECURITY.md](docs/guidelines/SECURITY.md) และ [docs/08-compliance/compliance.md](docs/08-compliance/compliance.md)
3. หางานใน [docs/06-tasks/tasks.md](docs/06-tasks/tasks.md) และ requirement ที่งานนั้นอ้างถึง
4. ถ้าคำขออยู่นอก requirement ให้ปรับเอกสารตามลำดับ BOS, PRD, Requirement, Architecture, Design, Task, Test Case ก่อนเขียนโค้ด

## ระหว่างทำ

- ทำตาม [docs/guidelines/STANDARD.md](docs/guidelines/STANDARD.md) และ [docs/guidelines/CODE_STYLE.md](docs/guidelines/CODE_STYLE.md)
- ธุรกิจของเอกสาร สิทธิ์ และ audit อยู่ใน `src/lib`
- ทุกการอ่านไฟล์และ metadata ต้องผ่านการตรวจสิทธิ์ฝั่งเซิร์ฟเวอร์
- เพิ่มเทสต์กรณีบวกและกรณีลบเมื่อเปลี่ยนพฤติกรรม
- อัปเดตสถานะ task และ [docs/traceability-matrix.md](docs/traceability-matrix.md) เมื่อทำงานนั้นเสร็จ

## ก่อนส่งงาน

- รัน `npm test`, `npm run lint`, `npm run build` และ `npx vercel build` เมื่อแก้ส่วนที่เกี่ยวกับการเผยแพร่
- ตรวจว่าไม่มี secret ใน diff
- ตรวจว่า migration ใหม่ไม่ลบและไม่เปลี่ยนชื่อของเดิม
- บอกช่องว่างที่ยังเหลือ อย่าเขียนว่าครบถ้าเทสต์หรือ requirement ยังไม่ผ่าน

## ห้ามทำ

ดูรายการเต็มใน [docs/guardrails/GUARDRAIL.md](docs/guardrails/GUARDRAIL.md) ข้อที่พบบ่อยคือการใส่ความลับในโค้ด การข้ามเทสต์ และการใช้ migration ที่ยังไม่ถูกรีวิว
