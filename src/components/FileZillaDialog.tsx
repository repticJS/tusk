import { open as openDialog } from "@tauri-apps/plugin-dialog";
import { AlertCircle, FolderOpen, Server, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { api, folderApi, ftpApi, sshApi } from "../lib/api";
import { blankFtpSite, blankSshHost } from "../lib/defaults";
import { parseFileZilla, type FileZillaImport } from "../lib/filezilla";
import { useApp } from "../store";
import { Modal, Spinner } from "./ui";

const errText = (e: unknown) => (e instanceof Error ? e.message : String(e));
const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** What a file holds, e.g. "2 FTP sites, 1 SFTP site". */
function describe(found: FileZillaImport) {
  const sftp = found.sites.filter((s) => s.protocol === "sftp").length;
  const ftp = found.sites.length - sftp;
  return [ftp ? count(ftp, "FTP site", "FTP sites") : null, sftp ? count(sftp, "SFTP site", "SFTP sites") : null].filter(Boolean).join(", ");
}

/** Import FTP and SFTP sites from FileZilla's sitemanager.xml or an exported site file. */
export function FileZillaDialog() {
  const dialog = useApp((s) => s.fileZillaDialog);
  const close = () => useApp.getState().closeFileZillaDialog();
  const [found, setFound] = useState<FileZillaImport | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [withPasswords, setWithPasswords] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!dialog) return;
    setFound(null);
    setProblem(null);
    setWithPasswords(true);
  }, [dialog]);

  if (!dialog) return null;
  const passwords = found?.sites.filter((s) => s.password !== null).length ?? 0;

  const openFile = async () => {
    const path = await openDialog({ multiple: false, filters: [{ name: "FileZilla sites", extensions: ["xml"] }] });
    if (typeof path !== "string") return;
    try {
      setFound(parseFileZilla(await api.readTextFile(path)));
      setProblem(null);
    } catch (e) {
      setFound(null);
      setProblem(errText(e));
    }
  };

  const run = async () => {
    if (!found) return;
    setBusy(true);
    const s = useApp.getState();
    let done = 0;
    try {
      // At the top level the sites get a folder of their own; inside a folder they go straight in.
      let root = dialog.parentId;
      if (!root) {
        root = crypto.randomUUID();
        await folderApi.save({ id: root, name: "FileZilla", parentId: null });
      }
      // FileZilla's folders, made as they're first needed. Keyed by their path.
      const made = new Map<string, string>([["", root]]);
      const folderFor = async (path: string[]): Promise<string> => {
        const key = JSON.stringify(path);
        const known = made.get(path.length ? key : "");
        if (known) return known;
        const id = crypto.randomUUID();
        await folderApi.save({ id, name: path[path.length - 1], parentId: await folderFor(path.slice(0, -1)) });
        made.set(key, id);
        return id;
      };
      for (const site of found.sites) {
        const password = withPasswords ? site.password : null;
        const common = {
          id: crypto.randomUUID(),
          name: site.name,
          host: site.host,
          port: site.port,
          user: site.user,
          startDir: site.startDir,
          folderId: await folderFor(site.path),
        };
        // SFTP runs over SSH, so those sites are saved as SSH hosts.
        if (site.protocol === "sftp") {
          await sshApi.save({ ...blankSshHost(), ...common, auth: site.keyFile ? "key" : "password", keyPath: site.keyFile, filesOnly: true }, password);
        } else {
          await ftpApi.save({ ...blankFtpSite(), ...common, protocol: site.protocol }, password);
        }
        done++;
      }
      s.toggleFolder(root, true);
      s.showToast(`Imported ${describe(found)} from FileZilla`, "ok");
      close();
    } catch (e) {
      setProblem(`${errText(e)} (${done} of ${found.sites.length} imported)`);
    } finally {
      await s.loadConnections();
      setBusy(false);
    }
  };

  return (
    <Modal
      title="Import from FileZilla"
      width={520}
      onClose={close}
      footer={
        <>
          <button className="btn-outline" onClick={close}>
            Cancel
          </button>
          <button className="btn-primary" disabled={!found?.sites.length || busy} onClick={() => void run()}>
            {busy ? <Spinner size={12} /> : <Upload size={13} />} Import
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-3.5 p-4 text-[13px]">
        <div className="text-muted">
          Pick FileZilla's site list: <span className="selectable font-mono text-[12px] text-text">%APPDATA%\FileZilla\sitemanager.xml</span>,
          or a file made with <span className="text-text">File → Export</span> in FileZilla.
        </div>
        <button type="button" className="btn-outline self-start" onClick={() => void openFile()}>
          <FolderOpen size={13} /> Open a FileZilla .xml file…
        </button>
        {found && (
          <div className="flex items-start gap-2.5 rounded-md bg-bg px-3 py-2.5" data-filezilla-preview>
            <Server size={16} className="mt-0.5 shrink-0 text-warn" />
            <div className="min-w-0 flex-1">
              <div className="font-medium">{describe(found) || "No FTP or SFTP sites in this file"}</div>
              {found.sites.length > 0 && (
                <div className="text-[12px] text-muted">
                  {found.sites
                    .slice(0, 6)
                    .map((s) => s.name)
                    .join(", ")}
                  {found.sites.length > 6 && ` and ${found.sites.length - 6} more`}
                </div>
              )}
              {found.sites.some((s) => s.protocol === "sftp") && (
                <div className="mt-1 text-[12px] text-muted">
                  SFTP sites are added as SSH hosts set to <span className="text-text">Files only</span>: clicking one opens the file manager.
                </div>
              )}
              {found.locked > 0 && (
                <div className="mt-1 text-[12px] text-muted">
                  {count(found.locked, "password is", "passwords are")} locked by FileZilla's master password and can't be read. Tusk
                  asks for {found.locked === 1 ? "it" : "them"} when you connect.
                </div>
              )}
              {found.skipped.length > 0 && (
                <div className="mt-1 text-[12px] text-muted">
                  Skipped: {found.skipped.map((s) => `${s.name} (${s.reason})`).join(", ")}
                </div>
              )}
            </div>
          </div>
        )}
        {passwords > 0 && (
          <label className="flex items-center gap-2 text-[12.5px]">
            <input type="checkbox" checked={withPasswords} onChange={(e) => setWithPasswords(e.target.checked)} />
            Import {count(passwords, "saved password", "saved passwords")} <span className="text-faint">(Windows Credential Manager)</span>
          </label>
        )}
        {problem && (
          <div className="flex items-start gap-2 rounded-md bg-danger-soft px-3 py-2 text-[12.5px] text-danger">
            <AlertCircle size={14} className="mt-0.5 shrink-0" />
            <span className="selectable">{problem}</span>
          </div>
        )}
      </div>
    </Modal>
  );
}
