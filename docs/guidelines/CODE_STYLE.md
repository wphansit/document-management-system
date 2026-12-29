# Code style and lint

## รูปแบบ

- ใช้ 2 spaces
- ใช้ double quotes ใน TypeScript และ TSX
- มี semicolon
- ตั้งชื่อไฟล์ service เป็น camelCase เช่น `documents.ts`
- ตั้งชื่อ React component เป็น PascalCase
- คอมโพเนนต์ที่ต้องใช้ state หรือ event เป็น client component และมี `"use client"`
- โค้ดที่อ่านฐานข้อมูลหรือ session อยู่ฝั่งเซิร์ฟเวอร์เท่านั้น

## Lint

รัน:

```bash
npm run lint
```

คำสั่งนี้เรียก ESLint ด้วยค่าตั้งของ Next.js และ TypeScript ห้ามปิดกฎทั้งโปรเจกต์เพื่อให้งานผ่าน ถ้าต้องยกเว้น ให้ยกเว้นเฉพาะบรรทัดและเขียนเหตุผล

## สิ่งที่ lint ไม่ได้แทน

- การตรวจสิทธิ์
- การใช้ parameterized query
- การมีเทสต์ของ requirement ที่เพิ่งแก้

สามข้อนี้ตรวจในรีวิวและใน `npm test`
