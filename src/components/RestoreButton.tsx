"use client";

import { useRouter } from "next/navigation";

export function RestoreButton({ id }: { id: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        await fetch(`/api/trash/${id}/restore`, { method: "POST" });
        router.refresh();
      }}
    >
      กู้คืน
    </button>
  );
}
