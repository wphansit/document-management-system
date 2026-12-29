# Tech stack decision

## สิ่งที่เลือก

| ชั้น | เลือก | เหตุผล |
| --- | --- | --- |
| เว็บและ API | Next.js App Router และ TypeScript บน Vercel | โปรเจกต์เดียวมีทั้งหน้าและ route handler |
| UI | React และ CSS ของแอปเอง | ควบคุมภาษาไทยและโครงหน้าได้ |
| ฐานข้อมูล | Neon Postgres ผ่าน `DATABASE_URL` และ PGlite ตอนพัฒนา | ข้อมูลต้องอยู่หลังรีสตาร์ท และเทสต์ไม่ต้องมีเซิร์ฟเวอร์ฐานข้อมูล |
| ไฟล์ | Vercel Blob แบบ private และดิสก์ในเครื่องเมื่อไม่มี Blob | ไฟล์ต้องคงอยู่บนโฮสต์ และต้องไม่เปิดเป็นสาธารณะ |
| ตัวตน | Auth.js กับ Google OAuth และ credentials ที่ใช้ bcrypt | Grok Bot sign-in ใช้บน Vercel ไม่ได้ |
| ค้นหา | Postgres full-text `simple` และ `ILIKE` | ค้น metadata และข้อความ PDF ได้ และยังหาคำไทยแบบบางส่วนได้ |
| ข้อความใน PDF | `unpdf` | ดึงข้อความจาก PDF ที่มี text layer |
| เทสต์ | Vitest | รัน service กับ PGlite ในหน่วยความจำ |
| Lint | ESLint ของ Next.js | ตรวจ TypeScript และ React |

## สิ่งที่ไม่เลือก

- ไม่ใช้ SQLite เป็นที่เก็บหลักบน Vercel เพราะดิสก์ของ function ไม่คงอยู่
- ไม่เก็บไฟล์เป็น `bytea` ในรอบนี้ เพราะโจทย์กำหนดให้ใช้ Vercel Blob
- ไม่ใช้ `@vercel/postgres` เพราะแพ็กเกจนั้นเลิกใช้แล้ว แอปต่อ Neon ด้วย `pg` และ `DATABASE_URL`
- ไม่แยก backend อีกบริการใน MVP

## ข้อจำกัดที่ยอมรับ

- ไฟล์ละไม่เกิน 8 MB ในเครื่อง และ 4 MB บน Vercel
- ค้นหาข้อความได้ดีเมื่อ PDF มีชั้นข้อความ
- preview ในเบราว์เซอร์มีเฉพาะ PDF และรูปภาพ ไฟล์ Office ดาวน์โหลดได้อย่างเดียว
- การตรวจ PDF/A เป็นการอ่านการประกาศในไฟล์ ไม่ใช่การรับรอง conformance
