# Traceability matrix

แต่ละแถวผูก requirement กับ design, task, test case และไฟล์เทสต์  
`—` หมายถึงยังไม่มี test case อัตโนมัติเฉพาะข้อนั้น

| Requirement | Design | Task | Test case | Test file |
| --- | --- | --- | --- | --- |
| FR-01 | [ui-flows.md](./05-design/ui-flows.md), [api.md](./05-design/api.md) | T-03 | TC-01 | `tests/dms.test.ts` |
| FR-02 | [ADR-0003](./04-architecture/adr/ADR-0003-authjs.md) | T-03 | TC-01, TC-02 | `tests/dms.test.ts` |
| FR-03 | [api.md](./05-design/api.md) | T-03 | TC-04, TC-05 | `tests/dms.test.ts` |
| FR-04 | [ui-flows.md](./05-design/ui-flows.md), [api.md](./05-design/api.md) | T-04 | TC-29, TC-30 | `tests/dms.test.ts` |
| FR-05 | [system.md](./04-architecture/system.md) | T-04 | TC-17 | `tests/dms.test.ts` |
| FR-06 | [system.md](./04-architecture/system.md) | T-04 | TC-16, TC-17, TC-18 | `tests/dms.test.ts` |
| FR-07 | [api.md](./05-design/api.md) | T-05 | TC-06 | `tests/dms.test.ts` |
| FR-08 | [api.md](./05-design/api.md) | T-05 | TC-07, TC-08, TC-28 | `tests/dms.test.ts` |
| FR-09 | [ADR-0005](./04-architecture/adr/ADR-0005-search.md) | T-06 | TC-11, TC-12 | `tests/dms.test.ts` |
| FR-10 | [ui-flows.md](./05-design/ui-flows.md) | T-06 | TC-13 | `tests/dms.test.ts` |
| FR-11 | [ui-flows.md](./05-design/ui-flows.md) | T-07 | TC-27 | `tests/dms.test.ts` |
| FR-12 | [api.md](./05-design/api.md) | T-07 | TC-15, TC-16 | `tests/dms.test.ts` |
| FR-13 | [api.md](./05-design/api.md) | T-08 | TC-14 | `tests/dms.test.ts` |
| FR-14 | [ui-flows.md](./05-design/ui-flows.md) | T-08 | TC-14 | `tests/dms.test.ts` |
| FR-15 | [api.md](./05-design/api.md) | T-09 | TC-24, TC-25 | `tests/dms.test.ts` |
| FR-16 | [ui-flows.md](./05-design/ui-flows.md) | T-10 | TC-19 | `tests/dms.test.ts` |
| FR-17 | [api.md](./05-design/api.md) | T-10 | TC-20, TC-21 | `tests/dms.test.ts` |
| FR-18 | [ADR-0006](./04-architecture/adr/ADR-0006-audit-hash-chain.md) | T-11 | TC-22 | `tests/dms.test.ts` |
| FR-19 | [api.md](./05-design/api.md) | T-11 | TC-23 | `tests/dms.test.ts` |
| FR-20 | [ui-flows.md](./05-design/ui-flows.md) | T-12 | TC-26 | `tests/dms.test.ts` |
| FR-21 | [system.md](./04-architecture/system.md) | T-13 | TC-01, TC-11 | `tests/dms.test.ts` |
| FR-22 | [api.md](./05-design/api.md) | T-14 | TC-05, TC-10, TC-25 | `tests/dms.test.ts` |
| FR-23 | [api.md](./05-design/api.md) | T-03, T-14 | TC-03 | `tests/dms.test.ts` |
| FR-24 | [api.md](./05-design/api.md) | T-05 | TC-09 | `tests/dms.test.ts` |
| FR-25 | [data-model.md](./04-architecture/data-model.md) | T-18 | TC-31 | `tests/dms.test.ts` |
| FR-26 | [api.md](./05-design/api.md) | T-18 | TC-31 | `tests/dms.test.ts` |
| FR-27 | [ADR-0004](./04-architecture/adr/ADR-0004-storage.md) | T-18 | TC-32 | `tests/dms.test.ts` |
| FR-28 | [data-model.md](./04-architecture/data-model.md) | T-18 | TC-33 | `tests/dms.test.ts` |
| FR-29 | [api.md](./05-design/api.md) | T-18 | TC-33 | `tests/dms.test.ts` |
| FR-30 | [ui-flows.md](./05-design/ui-flows.md) | T-18 | TC-35 | `tests/dms.test.ts` |
| FR-31 | [ADR-0006](./04-architecture/adr/ADR-0006-audit-hash-chain.md) | T-18 | TC-36 | `tests/dms.test.ts` |
| NFR-01 | [ADR-0002](./04-architecture/adr/ADR-0002-vercel-hosting.md), [ADR-0004](./04-architecture/adr/ADR-0004-storage.md) | T-02 | — | — |
| NFR-02 | [system.md](./04-architecture/system.md) | T-05 | — | — |
| NFR-03 | [ADR-0003](./04-architecture/adr/ADR-0003-authjs.md) | T-03 | TC-03 | `tests/dms.test.ts` |
| NFR-04 | [api.md](./05-design/api.md) | T-07 | — | — |
| NFR-05 | [ui-flows.md](./05-design/ui-flows.md) | T-15 | TC-34 | `tests/dms.test.ts` |
| NFR-06 | [DEPLOYMENT.md](./guidelines/DEPLOYMENT.md) | T-02, T-17 | — | — |
| NFR-07 | [system.md](./04-architecture/system.md) | T-05 | TC-08 | `tests/dms.test.ts` |
| NFR-08 | [test-cases.md](./07-test-cases/test-cases.md) | T-16, T-20 | TC-01 ถึง TC-36 | `tests/dms.test.ts` |
| NFR-09 | [DEPLOYMENT.md](./guidelines/DEPLOYMENT.md) | T-17 | — | — |
| NFR-10 | [ui-flows.md](./05-design/ui-flows.md) | T-15 | — | — |
| NFR-11 | [DEPLOYMENT.md](./guidelines/DEPLOYMENT.md) | T-17 | — | — |
| NFR-12 | [ADR-0004](./04-architecture/adr/ADR-0004-storage.md) | T-19 | TC-01 ถึง TC-36 | `tests/dms.test.ts` |

ลิงก์ในตารางนี้ถูกตรวจโดย `tests/docs-links.test.ts`
