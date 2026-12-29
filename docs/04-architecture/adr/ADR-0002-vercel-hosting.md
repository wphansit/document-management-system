# ADR-0002: เผยแพร่บน Vercel

- สถานะ: accepted
- ขั้น: [04 Architecture](../README.md)

## บริบท

ผู้ใช้กำหนดให้เผยแพร่บน Vercel ไม่ใช่ Grok Build

## การตัดสินใจ

ใช้ Framework Preset เป็น Next.js และ build command เป็น `npm run build` ซึ่งรัน migration และ seed เมื่อมี `DATABASE_URL` ก่อน `next build`

## ผลที่ตามมา

ความลับอ่านจาก environment ของ Vercel ขนาดอัปโหลดบน Vercel จำกัด 4 MB รายละเอียดอยู่ใน [DEPLOYMENT.md](../../guidelines/DEPLOYMENT.md)
