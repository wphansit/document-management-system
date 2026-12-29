import { redirect } from "next/navigation";
import { signIn } from "../../auth";
import { isGoogleEnabled } from "../../auth";
import { currentActor } from "../../src/lib/session";
import { DEMO_ADMIN_EMAIL } from "../../src/lib/demoAccount";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const actor = await currentActor();
  if (actor) redirect("/");
  const params = await searchParams;
  const google = isGoogleEnabled();

  return (
    <main className="card login" id="content">
      <h1>เข้าสู่ระบบ</h1>
      <p className="muted">Sign in · คลังเอกสารองค์กร</p>
      {params.error ? <p className="error" role="alert">เข้าสู่ระบบไม่สำเร็จ ตรวจอีเมลและรหัสผ่าน</p> : null}
      <form
        action={async (formData) => {
          "use server";
          try {
            await signIn("credentials", {
              email: String(formData.get("email") ?? ""),
              password: String(formData.get("password") ?? ""),
              redirectTo: "/",
            });
          } catch (error) {
            if (error && typeof error === "object" && "digest" in error) throw error;
            redirect("/login?error=1");
          }
        }}
      >
        <label htmlFor="email">อีเมล</label>
        <input id="email" name="email" type="email" autoComplete="username" required defaultValue={DEMO_ADMIN_EMAIL} />
        <label htmlFor="password">รหัสผ่าน</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
        <p><button type="submit">เข้าสู่ระบบ</button></p>
      </form>
      {google ? (
        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/" });
          }}
        >
          <button className="secondary" type="submit">เข้าสู่ระบบด้วย Google</button>
        </form>
      ) : (
        <p className="muted">Google OAuth จะแสดงเมื่อตั้ง AUTH_GOOGLE_ID และ AUTH_GOOGLE_SECRET</p>
      )}
      <p className="muted">บัญชีตัวอย่างสำหรับเดโมอยู่ใน docs/ops/DEMO_LOGIN.md รหัสผ่านไม่แสดงบนหน้านี้</p>
    </main>
  );
}
