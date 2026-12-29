# Data model

**อ้างอิง:** [system.md](./system.md)

```mermaid
erDiagram
  users ||--o{ documents : owns
  folders ||--o{ folders : parent
  folders ||--o{ documents : contains
  folders ||--o{ folder_grants : grants
  users ||--o{ folder_grants : receives
  documents ||--o{ document_versions : versions
  users ||--o{ audit_events : acts

  users {
    uuid id PK
    text email
    text name
    text password_hash
    text role
  }
  folders {
    uuid id PK
    uuid parent_id
    text name
    text access_mode
    int retention_days
    text disposition_action
  }
  folder_grants {
    uuid folder_id
    uuid user_id
    text permission
  }
  documents {
    uuid id PK
    uuid folder_id
    text title
    text document_number
    text tags
    boolean contains_pii
    boolean legal_hold
    timestamptz retention_due_at
    tsvector search_vector
    timestamptz deleted_at
  }
  document_versions {
    uuid id PK
    uuid document_id
    int version_number
    text mime_type
    text sha256
    text storage_key
    text storage_backend
    text extracted_text
    text pdfa_status
  }
  audit_events {
    bigint seq PK
    uuid actor_id
    text action
    text entity_id
    text prev_hash
    text entry_hash
    timestamptz created_at
  }
```

`users.password_hash` เป็นค่า bcrypt สำหรับบัญชี credentials และเป็นค่าว่างได้เมื่อผู้ใช้เข้าด้วย Google

ไฟล์ไม่อยู่ใน Postgres แต่ละเวอร์ชันเก็บ `storage_key`, `storage_backend` และ `sha256`

schema จริงอยู่ใน `migrations/001_init.sql` รวม `access_requests` และ `breach_events` สำหรับคำขอข้อมูลส่วนบุคคลและบันทึกเหตุละเมิด
