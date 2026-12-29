import { listFolders } from "../../../../src/lib/folders";
import { requirePageActor } from "../../../../src/lib/session";
import { UploadForm } from "../../../../src/components/UploadForm";

export default async function NewDocumentPage() {
  const actor = await requirePageActor();
  if (actor.role === "viewer") {
    return <p className="error" role="alert">บทบาทผู้ดูอัปโหลดเอกสารไม่ได้</p>;
  }
  const folders = await listFolders(actor);
  return (
    <>
      <h1>อัปโหลดเอกสาร <span className="muted">Upload</span></h1>
      <UploadForm folders={folders.map((folder) => ({ id: folder.id, name: folder.name }))} />
    </>
  );
}
