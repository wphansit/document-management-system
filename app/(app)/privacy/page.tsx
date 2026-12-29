import { requirePageActor } from "../../../src/lib/session";
import { PrivacyForm } from "../../../src/components/PrivacyForm";

export default async function PrivacyPage() {
  const actor = await requirePageActor();
  return (
    <>
      <h1>ความเป็นส่วนตัว <span className="muted">Privacy</span></h1>
      <section className="card">
        <h2>ประกาศวัตถุประสงค์</h2>
        <p>ระบบเก็บชื่อ อีเมล บทบาท และบันทึกการใช้งาน เพื่อควบคุมการเข้าถึงเอกสาร ตรวจสอบย้อนหลัง และปฏิบัติตามหน้าที่เก็บรักษาเอกสารขององค์กร</p>
        <p>ข้อมูลส่วนบุคคลในเอกสารจะถูกทำเครื่องหมาย และเข้าถึงได้ตามสิทธิ์โฟลเดอร์ ระยะเก็บรักษาตามหมวดเอกสารอาจยาวกว่าคำขอให้ลบ เมื่อเอกสารยังต้องเก็บเป็นหลักฐาน</p>
        <p>บันทึกการใช้งานเก็บอย่างน้อย 90 วัน และระบบนี้ไม่ลบบันทึกอัตโนมัติ</p>
        <p>ผู้ใช้ {actor.email} ขอสำเนาข้อมูลของตนเองได้จากปุ่มด้านล่าง</p>
      </section>
      <PrivacyForm />
    </>
  );
}
