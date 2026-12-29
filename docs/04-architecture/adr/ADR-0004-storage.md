# ADR-0004: Neon Postgres และ Vercel Blob

- สถานะ: accepted
- ขั้น: [04 Architecture](../README.md)

## บริบท

metadata และไฟล์ต้องคงอยู่หลังรีสตาร์ทบน Vercel และเทสต์ต้องรันได้โดยไม่มีบริการภายนอก

## การตัดสินใจ

metadata อยู่ใน Neon Postgres ผ่าน `DATABASE_URL` ไฟล์อยู่ใน Vercel Blob แบบ private และถูกอ่านผ่าน route ที่ตรวจสิทธิ์ เมื่อไม่มีฐานข้อมูลและ Blob แอปใช้ PGlite และดิสก์ใน `.data/files`

## ผลที่ตามมา

แต่ละเวอร์ชันเก็บ `storage_key`, `storage_backend` และ SHA-256 ดู [data-model.md](../data-model.md)
