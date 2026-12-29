import Link from "next/link";
import { signOut } from "../../auth";
import { requirePageActor } from "../../src/lib/session";

export const dynamic = "force-dynamic";

const links = [
  ["/", "ภาพรวม", "Dashboard"],
  ["/documents", "เอกสาร", "Documents"],
  ["/documents/new", "อัปโหลด", "Upload"],
  ["/folders", "โฟลเดอร์", "Folders"],
  ["/trash", "ถังขยะ", "Trash"],
  ["/audit", "บันทึก", "Audit"],
  ["/admin", "บริหาร", "Admin"],
  ["/privacy", "ความเป็นส่วนตัว", "Privacy"],
] as const;

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const actor = await requirePageActor();
  return (
    <div className="shell">
      <aside className="nav">
        <p className="brand">คลังเอกสาร<small>Document library</small></p>
        <nav aria-label="เมนูหลัก">
          {links.map(([href, th, en]) => (
            <Link key={href} href={href}>{th} <span className="muted">{en}</span></Link>
          ))}
        </nav>
      </aside>
      <div className="main" id="content">
        <div className="topbar">
          <p>{actor.name} · บทบาท {actor.role}</p>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/login" });
            }}
          >
            <button className="secondary" type="submit">ออกจากระบบ</button>
          </form>
        </div>
        {children}
      </div>
    </div>
  );
}
