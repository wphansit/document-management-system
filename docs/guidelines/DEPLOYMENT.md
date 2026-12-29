# Deployment guide

แอปนี้เผยแพร่บน Vercel ไม่ได้เผยแพร่บน Grok Build

## Framework preset

- Framework Preset: **Next.js**
- Build Command: `npm run build`
- Output: ค่าเริ่มต้นของ Next.js ไม่ต้องตั้ง Output Directory
- Install Command: `npm install` หรือค่าเริ่มต้นของ Vercel
- `vercel.json` ตั้ง `framework` เป็น `nextjs` และ `buildCommand` เป็น `npm run build`

`npm run build` ทำตามลำดับนี้:

1. `node scripts/migrate.mjs` ใช้ `DATABASE_URL_UNPOOLED` ถ้ามี ไม่เช่นนั้นใช้ `DATABASE_URL` ถ้าไม่มีทั้งคู่จะข้าม
2. `tsx scripts/seed.ts` ใส่ผู้ดูแลเดโมและข้อมูลตัวอย่างเมื่อตารางยังว่าง ถ้าไม่มี `DATABASE_URL` จะข้าม
3. `next build`

## ทรัพยากรที่ต้องมีบน Vercel

1. โปรเจกต์ Vercel ที่เชื่อมกับรีโปนี้
2. Neon Postgres จาก Vercel Marketplace ซึ่งตั้ง `DATABASE_URL` และโดยปกติมี `DATABASE_URL_UNPOOLED`
3. Vercel Blob store แบบ **private** ซึ่งตั้ง `BLOB_READ_WRITE_TOKEN` หรือ `BLOB_STORE_ID` สำหรับ OIDC
4. Environment variables ตามรายการด้านล่าง

ไฟล์ถูกอ่านผ่าน route ของแอปหลังตรวจสิทธิ์ ไม่เปิด URL สาธารณะของ Blob

## Environment variables

ตั้งค่าเหล่านี้ใน Vercel Project Settings ห้ามใส่ค่าจริงในรีโป

| ชื่อ | จำเป็น | ความหมาย |
| --- | --- | --- |
| `DATABASE_URL` | ใช่ บน Vercel | connection string ของ Neon |
| `DATABASE_URL_UNPOOLED` | ไม่บังคับ | connection ตรงสำหรับ migration ถ้ามี |
| `BLOB_READ_WRITE_TOKEN` | ใช่ ถ้า store ไม่ได้ใช้ OIDC | token ของ Blob store |
| `BLOB_STORE_ID` | ใช่ เมื่อใช้ OIDC บน Vercel | รหัส Blob store |
| `AUTH_SECRET` | ใช่ บน Vercel | ความลับของ session Auth.js |
| `AUTH_GOOGLE_ID` | ไม่บังคับ | Google OAuth client id |
| `AUTH_GOOGLE_SECRET` | ไม่บังคับ | Google OAuth client secret |
| `AUTH_URL` | ไม่บังคับ | URL สาธารณะของแอป ถ้า Auth.js อนุมานไม่ได้ |
| `DEMO_ADMIN_EMAIL` | ไม่บังคับ | อีเมลผู้ดูแลที่ seed สร้าง ค่าเริ่มต้นอยู่ใน `docs/ops/DEMO_LOGIN.md` |
| `DEMO_ADMIN_PASSWORD` | ใช่ ถ้าต้องการบัญชีเดโมบน Vercel | รหัสผ่านผู้ดูแลเดโม ตั้งเฉพาะตอนเดโม |

Google OAuth callback คือ `https://<deployment-host>/api/auth/callback/google`

ถ้าไม่ตั้ง `AUTH_GOOGLE_ID` และ `AUTH_GOOGLE_SECRET` หน้า login ยังใช้ credentials ได้

บน Vercel seed จะไม่สร้างผู้ดูแล ถ้าไม่ได้ตั้ง `DEMO_ADMIN_PASSWORD` ผู้ใช้ Google คนแรกจะได้บทบาท `admin` เมื่อยังไม่มี admin

บัญชีเดโมและรหัสผ่านสำหรับเดโมเท่านั้นอยู่ใน [DEMO_LOGIN.md](../ops/DEMO_LOGIN.md) ห้ามใช้รหัสนั้นกับข้อมูลจริง

## รันในเครื่อง

```bash
npm install
npm test
npm run dev
```

เปิด `http://127.0.0.1:3000`

เมื่อไม่มี `DATABASE_URL` แอปใช้ PGlite ที่ `.pglite/` และเก็บไฟล์ที่ `.data/files` เมื่อไม่มี Blob token แอปใช้ดิสก์นั้น ข้อมูลตัวอย่างถูกใส่เมื่อคลังยังว่าง

บัญชีเดโมในเครื่องใช้ค่าใน `docs/ops/DEMO_LOGIN.md` โดยไม่ต้องตั้งรหัสผ่านใน environment

ถ้าเครื่องมี `DATABASE_URL` ของระบบอื่น ให้รันด้วย `env -u DATABASE_URL npm run dev`

## ตรวจ build ในเครื่อง

```bash
npm run build
npx vercel build
```

`npx vercel build` ต้องผ่านโดยไม่ต้องมีฐานข้อมูลจริง เพราะ migration และ seed จะข้ามเมื่อไม่มี `DATABASE_URL` การรันแอปบน Vercel ยังต้องมี `DATABASE_URL`, Blob และ `AUTH_SECRET`

## ขนาดไฟล์

- ในเครื่อง: ไม่เกิน 8 MB
- บน Vercel: ไม่เกิน 4 MB เพราะขีดจำกัด request body ของ function

## สิ่งที่ต้องมีก่อนเผยแพร่

- เทสต์ผ่าน
- `npm run build` และ `npx vercel build` ผ่าน
- ไม่มีไฟล์ `.pglite/`, `.data/` หรือ `.env` ในชุดที่ส่ง
- ไม่มีความลับในซอร์ส
- migration ใหม่เป็นแบบเพิ่มอย่างเดียว
- Blob store เป็น private
