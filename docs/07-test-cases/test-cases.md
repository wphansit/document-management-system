# Test Cases

เครื่องหมาย `+` คือกรณีที่ควรสำเร็จ `-` คือกรณีที่ต้องถูกปฏิเสธหรือไม่พบข้อมูล  
เทสต์อัตโนมัติอยู่ใน `tests/dms.test.ts` และรันด้วย `npm test`  
การตรวจลิงก์ในเอกสารอยู่ใน `tests/docs-links.test.ts`

| รหัส | +/- | Requirement | กรณี | ผลที่คาด | เทสต์อัตโนมัติ |
| --- | --- | --- | --- | --- | --- |
| TC-01 | + | FR-02 | seed สร้างผู้ดูแลเดโม | เข้าสู่ระบบด้วยบัญชีเดโมได้บทบาท admin | `tests/dms.test.ts` |
| TC-02 | + | FR-02 | สร้างผู้ใช้ใหม่เป็น viewer | ได้บทบาท viewer | `tests/dms.test.ts` |
| TC-03 | - | FR-23 | รหัสผ่านผิด | ไม่ได้ตัวตนผู้ใช้ | `tests/dms.test.ts` |
| TC-04 | + | FR-03 | admin เปลี่ยน viewer เป็น editor | บทบาทเปลี่ยน | `tests/dms.test.ts` |
| TC-05 | - | FR-03, FR-22 | viewer เปลี่ยนบทบาทคนอื่น | 403 | `tests/dms.test.ts` |
| TC-06 | + | FR-07 | editor อัปโหลด PDF พร้อม metadata | ได้เอกสารและเวอร์ชัน 1 | `tests/dms.test.ts` |
| TC-07 | - | FR-08 | อัปโหลดไฟล์ `.exe` | 400 | `tests/dms.test.ts` |
| TC-08 | - | FR-08, NFR-07 | อัปโหลดไฟล์ใหญ่เกินขีดจำกัด | 400 | `tests/dms.test.ts` |
| TC-09 | - | FR-24 | ใช้เลขที่เอกสารซ้ำ | 409 | `tests/dms.test.ts` |
| TC-10 | - | FR-22 | viewer อัปโหลดเอกสาร | 403 | `tests/dms.test.ts` |
| TC-11 | + | FR-09 | ค้นหาจากชื่อ แท็ก เลขที่ และข้อความใน PDF | เจอเอกสารที่ตรง | `tests/dms.test.ts` |
| TC-12 | - | FR-09 | ค้นหาคำที่ไม่มี | ได้รายการว่าง | `tests/dms.test.ts` |
| TC-13 | + | FR-10 | กรองโฟลเดอร์และเรียงตามชื่อ | ลำดับและชุดผลถูกต้อง | `tests/dms.test.ts` |
| TC-14 | + | FR-13, FR-14 | อัปโหลดเวอร์ชัน 2 | ประวัติมี 2 เวอร์ชัน และฉบับปัจจุบันเป็น 2 | `tests/dms.test.ts` |
| TC-15 | + | FR-12 | ดาวน์โหลดเวอร์ชัน 1 หลังมีเวอร์ชัน 2 | ได้เนื้อหาของเวอร์ชัน 1 | `tests/dms.test.ts` |
| TC-16 | - | FR-12, FR-06 | ผู้ใช้ไม่มีสิทธิ์โฟลเดอร์ restricted ดาวน์โหลดไฟล์ | 403 | `tests/dms.test.ts` |
| TC-17 | + | FR-05, FR-06 | ให้ grant view บนโฟลเดอร์ restricted | ผู้ใช้เห็นเอกสารในโฟลเดอร์นั้น | `tests/dms.test.ts` |
| TC-18 | - | FR-06 | ผู้ใช้ไม่มี grant เปิดโฟลเดอร์ restricted | ไม่เห็นเอกสาร | `tests/dms.test.ts` |
| TC-19 | + | FR-16 | editor ลบเอกสาร | หายจากรายการปกติ | `tests/dms.test.ts` |
| TC-20 | + | FR-17 | admin กู้คืนเอกสาร | กลับมาในรายการ | `tests/dms.test.ts` |
| TC-21 | - | FR-17 | viewer กู้คืนเอกสาร | 403 | `tests/dms.test.ts` |
| TC-22 | + | FR-18 | ดูรายละเอียด | มี audit ของ view | `tests/dms.test.ts` |
| TC-23 | - | FR-19 | viewer ถูกตรวจสิทธิ์ audit | ถูกปฏิเสธ | `tests/dms.test.ts` |
| TC-24 | + | FR-15 | editor แก้ชื่อเอกสาร | ชื่อใหม่ถูกบันทึก | `tests/dms.test.ts` |
| TC-25 | - | FR-15, FR-22 | viewer แก้ metadata | 403 | `tests/dms.test.ts` |
| TC-26 | + | FR-20 | เปิด dashboard หลังมีข้อมูล | มีจำนวน เอกสารล่าสุด และกิจกรรม | `tests/dms.test.ts` |
| TC-27 | + | FR-11 | ขอไฟล์ PDF แบบ inline | content type เป็น PDF | `tests/dms.test.ts` |
| TC-28 | - | FR-08 | อัปโหลดโดยไม่มีไฟล์ | 400 | `tests/dms.test.ts` |
| TC-29 | + | FR-04 | editor สร้างโฟลเดอร์ | โฟลเดอร์ถูกสร้าง | `tests/dms.test.ts` |
| TC-30 | - | FR-04 | viewer สร้างโฟลเดอร์ | 403 | `tests/dms.test.ts` |
| TC-31 | + | FR-25, FR-26 | เอกสารครบกำหนดและ legal hold | ทบทวนได้ และ hold กันการลบ | `tests/dms.test.ts` |
| TC-32 | + | FR-27 | ตรวจ SHA-256 ของไฟล์ที่เก็บ | hash ตรง | `tests/dms.test.ts` |
| TC-33 | + | FR-28, FR-29 | PDF ที่ประกาศ PDF/A และเอกสาร PII | ได้สถานะ declared และกรอง PII ได้ | `tests/dms.test.ts` |
| TC-34 | + | NFR-05 | ภาษา หน้า skip link และ contrast | ผ่านเกณฑ์ที่เทสต์ตรวจ | `tests/dms.test.ts` |
| TC-35 | + | FR-30 | ส่งออกข้อมูลและส่งคำขอเข้าถึง | ได้ข้อมูลของตนเอง | `tests/dms.test.ts` |
| TC-36 | + | FR-31 | นโยบายเก็บ audit และ hash chain | อย่างน้อย 90 วัน ไม่ลบ และสายโซ่ถูกต้อง | `tests/dms.test.ts` |

## ช่องว่างที่เทสต์อัตโนมัติยังไม่ครอบ

- การแสดงผล preview ในเบราว์เซอร์ตรวจด้วยการเปิดหน้าแอป
- PDF ที่เป็นภาพสแกนไม่มีข้อความให้ค้น ระบบค้นจาก metadata แทน
- คำขอ HTTP ที่ไม่มี session ตรวจตอนรันแอป เพราะ Auth.js ต้องมี request
