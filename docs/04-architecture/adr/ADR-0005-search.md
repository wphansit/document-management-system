# ADR-0005: ค้นหาด้วย Postgres full-text

- สถานะ: accepted
- ขั้น: [04 Architecture](../README.md)

## บริบท

ผู้ใช้ต้องค้นจากชื่อ แท็ก เลขที่ metadata และข้อความใน PDF ภาษาไทยไม่ถูกตัดคำด้วย configuration มาตรฐาน

## การตัดสินใจ

เก็บ `search_vector` ด้วย `to_tsvector('simple', ...)` และค้นด้วย `plainto_tsquery` คู่กับ `ILIKE` บน title, description, document number, tags และข้อความที่ดึงจาก PDF

## ผลที่ตามมา

PDF ที่มีชั้นข้อความค้นจากเนื้อหาได้ PDF สแกนค้นจาก metadata การดึงข้อความใช้ `unpdf`
