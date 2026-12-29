# คลังเอกสารองค์กร

Document Management System สำหรับเก็บ ค้นหา ดูตัวอย่าง และควบคุมเวอร์ชันเอกสารในองค์กร

เอกสารกระบวนการอยู่ใน [docs/README.md](docs/README.md) ตามลำดับ BOS, PRD, Requirement, System Architecture, Design, Task และ Test Case BOS และ PRD เป็นเอกสารที่ผู้ใช้เป็นเจ้าของ

โฮสต์ที่ตั้งใจใช้คือ Vercel ฐานข้อมูลคือ Neon Postgres ไฟล์คือ Vercel Blob แบบ private และการเข้าสู่ระบบใช้ Auth.js

## เริ่มใช้งาน

```bash
npm install
npm test
npm run dev
```

เปิด [http://127.0.0.1:3000/login](http://127.0.0.1:3000/login)

เมื่อไม่มี `DATABASE_URL` และ Blob ระบบใช้ PGlite และดิสก์ในเครื่อง บัญชีเดโมอยู่ใน [docs/ops/DEMO_LOGIN.md](docs/ops/DEMO_LOGIN.md) ซึ่งใช้สำหรับเดโมเท่านั้น

## ความสามารถ MVP

- อัปโหลด PDF, ไฟล์ Office และรูปภาพ พร้อม metadata
- โฟลเดอร์ ค้นหา กรอง และเรียงลำดับ รวมข้อความใน PDF เมื่อดึงได้
- เวอร์ชัน ประวัติ และดาวน์โหลดทุกฉบับ
- ดูตัวอย่าง PDF และรูปภาพ
- บทบาท `admin`, `editor`, `viewer` และสิทธิ์รายโฟลเดอร์
- audit log แบบ hash chain
- ถังขยะและกู้คืน
- dashboard
- retention, legal hold, SHA-256 และธงข้อมูลส่วนบุคคล

## เอกสาร

| ไฟล์ | เนื้อหา |
| --- | --- |
| [docs/README.md](docs/README.md) | ดัชนีกระบวนการและแผนภาพลำดับขั้น |
| [docs/01-business/bos.md](docs/01-business/bos.md) | วัตถุประสงค์และขอบเขต |
| [docs/02-product/prd.md](docs/02-product/prd.md) | ความต้องการผลิตภัณฑ์ |
| [docs/03-requirements/functional.md](docs/03-requirements/functional.md) | functional requirement |
| [docs/03-requirements/non-functional.md](docs/03-requirements/non-functional.md) | non-functional requirement |
| [docs/04-architecture/system.md](docs/04-architecture/system.md) | สถาปัตยกรรม |
| [docs/05-design/ui-flows.md](docs/05-design/ui-flows.md) | หน้าจอและ flow |
| [docs/05-design/api.md](docs/05-design/api.md) | สเปก API |
| [docs/06-tasks/tasks.md](docs/06-tasks/tasks.md) | งานที่แตกจาก requirement |
| [docs/07-test-cases/test-cases.md](docs/07-test-cases/test-cases.md) | กรณีทดสอบ |
| [docs/08-compliance/compliance.md](docs/08-compliance/compliance.md) | การจับคู่มาตรฐาน |
| [docs/traceability-matrix.md](docs/traceability-matrix.md) | ตารางติดตาม requirement |
| [docs/ops/DEMO_LOGIN.md](docs/ops/DEMO_LOGIN.md) | บัญชีเดโมเท่านั้น |
| [docs/guidelines/SECURITY.md](docs/guidelines/SECURITY.md) | ความปลอดภัย |
| [docs/guidelines/STANDARD.md](docs/guidelines/STANDARD.md) | มาตรฐานการเขียน |
| [docs/guidelines/CODE_STYLE.md](docs/guidelines/CODE_STYLE.md) | สไตล์และ lint |
| [docs/guidelines/DEPLOYMENT.md](docs/guidelines/DEPLOYMENT.md) | การรันและเผยแพร่บน Vercel |
| [docs/guidelines/TECH.md](docs/guidelines/TECH.md) | เหตุผลของ tech stack |
| [docs/guardrails/GUARDRAIL.md](docs/guardrails/GUARDRAIL.md) | สิ่งที่ห้ามทำ |
| [docs/templates/README.md](docs/templates/README.md) | แบบฟอร์มสำหรับฟีเจอร์ถัดไป |
| [AGENTS.md](AGENTS.md) | กติกาสำหรับ AI agent |
| [.env.example](.env.example) | ชื่อ environment variables |

## คำสั่ง

| คำสั่ง | ความหมาย |
| --- | --- |
| `npm run dev` | รันแอปในเครื่อง |
| `npm test` | รัน automated tests รวมการตรวจลิงก์เอกสาร |
| `npm run lint` | ตรวจสไตล์ |
| `npm run build` | migrate และ seed เมื่อมีฐานข้อมูล แล้วจึง `next build` |
