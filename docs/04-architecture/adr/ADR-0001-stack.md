# ADR-0001: Next.js App Router และ TypeScript

- สถานะ: accepted
- ขั้น: [04 Architecture](../README.md)

## บริบท

คลังเอกสารต้องมีทั้งหน้าเว็บและ API ในโปรเจกต์เดียว และต้องตรวจชนิดข้อมูลของโค้ด

## การตัดสินใจ

ใช้ Next.js App Router, React และ TypeScript แบบ strict ธุรกิจของเอกสารอยู่ใน `src/lib`

## ผลที่ตามมา

หน้าและ route handler ใช้ service ชุดเดียวกัน การตรวจสิทธิ์ไม่กระจายใน UI ดู [TECH.md](../../guidelines/TECH.md)
