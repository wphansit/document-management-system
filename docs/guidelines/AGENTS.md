# Agent rules summary

กติกาฉบับเต็มอยู่ที่ [AGENTS.md](../../AGENTS.md) ในรากของรีโป ไฟล์นี้เป็นสรุปสำหรับคนที่อ่านเอกสารจาก `docs/`

## ก่อนแก้โค้ด

1. อ่านขั้น [01](../01-business/README.md) ถึง [07](../07-test-cases/README.md)
2. อ่าน [SECURITY.md](./SECURITY.md), [GUARDRAIL.md](../guardrails/GUARDRAIL.md) และ [compliance.md](../08-compliance/compliance.md)
3. หางานใน [tasks.md](../06-tasks/tasks.md) และ requirement ที่งานนั้นอ้างถึง

## ระหว่างทำและก่อนส่ง

- ทำตาม [STANDARD.md](./STANDARD.md) และ [CODE_STYLE.md](./CODE_STYLE.md)
- รัน `npm test`, `npm run lint` และ `npm run build`
- ถ้าลิงก์เอกสารเสีย เทสต์ [docs-links.test.ts](../../tests/docs-links.test.ts) จะไม่ผ่าน

## ขั้นก่อนหน้าและขั้นถัดไป

- ก่อนหน้า: [guidelines](./README.md)
- ถัดไป: [guardrails](../guardrails/README.md)
