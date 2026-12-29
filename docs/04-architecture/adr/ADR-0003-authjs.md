# ADR-0003: Auth.js

- สถานะ: accepted
- ขั้น: [04 Architecture](../README.md)

## บริบท

Grok Bot sign-in ใช้บน Vercel ไม่ได้ แอปยังต้องมีบทบาท `admin`, `editor`, `viewer`

## การตัดสินใจ

ใช้ Auth.js กับ session แบบ JWT เปิด Google OAuth เมื่อมี `AUTH_GOOGLE_ID` และ `AUTH_GOOGLE_SECRET` และมี credentials ที่ตรวจรหัสผ่านด้วย bcrypt บทบาทอ่านจากฐานข้อมูลทุกคำขอ

## ผลที่ตามมา

ต้องตั้ง `AUTH_SECRET` บน Vercel บัญชีเดโมสร้างจาก seed และมีรายละเอียดใน [DEMO_LOGIN.md](../../ops/DEMO_LOGIN.md) ซึ่งใช้เดโมเท่านั้น
