# เอกสารกระบวนการ

ดัชนีนี้เรียงตามกระดาน AI coding standard: BOS, PRD, Requirement, System Architecture, Design, Task, Test Case จากนั้นจึงเป็น compliance, guideline และ guardrail

BOS และ PRD เป็น **user-owned artifacts** ผู้ใช้เป็นเจ้าของเนื้อหา ขั้นถัดไปเป็นเอกสารที่ทีมพัฒนาต้องทำให้ตรงกับสองขั้นนั้น

## ลำดับขั้น

```mermaid
flowchart LR
  BOS["01 Business BOS"] --> PRD["02 Product PRD"]
  PRD --> REQ["03 Requirements"]
  REQ --> ARCH["04 Architecture"]
  ARCH --> DES["05 Design"]
  DES --> TASK["06 Tasks"]
  TASK --> TEST["07 Test cases"]
  TEST --> COMP["08 Compliance"]
  COMP --> CODE["Code and checks"]
```

| ขั้น | โฟลเดอร์ | เจ้าของ | สถานะ |
| --- | --- | --- | --- |
| 01 Business | [01-business](./01-business/README.md) | ผู้ใช้ | อนุมัติสำหรับ MVP |
| 02 Product | [02-product](./02-product/README.md) | ผู้ใช้ | อนุมัติสำหรับ MVP |
| 03 Requirements | [03-requirements](./03-requirements/README.md) | ทีมพัฒนา | ใช้กับ MVP |
| 04 Architecture | [04-architecture](./04-architecture/README.md) | ทีมพัฒนา | ใช้กับ MVP |
| 05 Design | [05-design](./05-design/README.md) | ทีมพัฒนา | ใช้กับ MVP |
| 06 Tasks | [06-tasks](./06-tasks/README.md) | ทีมพัฒนา | งาน MVP เป็น done |
| 07 Test cases | [07-test-cases](./07-test-cases/README.md) | ทีมพัฒนา | ผูกกับเทสต์อัตโนมัติ |
| 08 Compliance | [08-compliance](./08-compliance/README.md) | ทีมพัฒนา | partial ตามตาราง |

## เอกสารประกอบ

| โฟลเดอร์ | เนื้อหา |
| --- | --- |
| [guidelines](./guidelines/README.md) | ความปลอดภัย มาตรฐานโค้ด การเผยแพร่ และสรุปกติกา agent |
| [guardrails](./guardrails/README.md) | สิ่งที่ห้ามทำ |
| [ops](./ops/README.md) | บัญชีเดโมและการปฏิบัติการ |
| [templates](./templates/README.md) | แบบฟอร์มว่างสำหรับฟีเจอร์ถัดไป |
| [traceability-matrix.md](./traceability-matrix.md) | requirement ไปยัง design, task, test case และไฟล์เทสต์ |

## การติดตาม

ทุก requirement มีรหัส `FR` หรือ `NFR` งานใช้รหัส `T` และกรณีทดสอบใช้รหัส `TC` ตารางรวมอยู่ใน [traceability-matrix.md](./traceability-matrix.md)

ถ้าลิงก์ในเอกสารเสีย `npm test` จะไม่ผ่าน เพราะมี [tests/docs-links.test.ts](../tests/docs-links.test.ts)
