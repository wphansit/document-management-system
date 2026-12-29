# Non-functional requirements

**อ้างอิง:** [functional.md](./functional.md)  
รหัส `NFR` คือ non-functional requirement

| รหัส | ข้อกำหนด |
| --- | --- |
| NFR-01 | metadata อยู่ใน Neon Postgres และไฟล์อยู่ใน Vercel Blob และคงอยู่หลังรีสตาร์ทของแอปที่เผยแพร่ |
| NFR-02 | ทุก query ที่รับค่าจากผู้ใช้ใช้ parameterized query |
| NFR-03 | การตัดสินสิทธิ์ใช้ตัวตนที่เซิร์ฟเวอร์ยืนยันแล้วเท่านั้น ไม่ใช้ค่าที่เบราว์เซอร์ส่งมาเอง |
| NFR-04 | response ที่ขึ้นกับผู้ใช้ส่ง `Cache-Control: private, no-store` |
| NFR-05 | UI หลักเป็นภาษาไทย มีป้ายอังกฤษกำกับ และใช้ได้บนจอแคบ |
| NFR-06 | ไม่มีรหัสผ่าน API key หรือ `DATABASE_URL` ในซอร์สโค้ด |
| NFR-07 | การอัปโหลดจำกัดขนาดเพื่อลด resource exhaustion |
| NFR-08 | automated tests ครอบคลุมกรณีบวกและกรณีลบของสิทธิ์ การอัปโหลด การค้นหา เวอร์ชัน และถังขยะ |
| NFR-09 | migration เป็นแบบเพิ่มได้อย่างเดียว และห้ามแก้ไฟล์ migration ที่เผยแพร่แล้ว |
| NFR-10 | เนื้อหาที่ผู้ใช้กรอกแสดงเป็นข้อความ ไม่ถูกเรนเดอร์เป็น HTML |
| NFR-11 | ความลับอ่านจาก environment เท่านั้น และมีรายชื่อใน `.env.example` |
| NFR-12 | เมื่อไม่มี Postgres และ Blob แอปและเทสต์รันได้ด้วย PGlite และดิสก์ในเครื่อง |

## การติดตาม

- Task อยู่ใน [06-tasks/tasks.md](../06-tasks/tasks.md)
- Test case อยู่ใน [07-test-cases/test-cases.md](../07-test-cases/test-cases.md)
- ตารางรวมอยู่ใน [traceability-matrix.md](../traceability-matrix.md)
