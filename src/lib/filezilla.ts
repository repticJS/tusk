// Reading FileZilla's site list: sitemanager.xml from its settings folder, or
// the file made by File → Export.
import type { FtpProtocol } from "./api";

export interface FileZillaSite {
  name: string;
  host: string;
  port: number;
  user: string;
  /** "sftp" sites become SSH hosts, which the file manager opens over SFTP. */
  protocol: FtpProtocol | "sftp";
  /** Private key file of an SFTP site that logs in with one. */
  keyFile: string;
  /** Saved password, when the file has one Tusk can read. */
  password: string | null;
  startDir: string;
  /** FileZilla folders the site sits in, outermost first. */
  path: string[];
}

export interface FileZillaImport {
  sites: FileZillaSite[];
  /** Sites Tusk can't use, with the reason. */
  skipped: { name: string; reason: string }[];
  /** Sites whose password is locked by FileZilla's master password. */
  locked: number;
}

const child = (el: Element, tag: string) => Array.from(el.children).find((c) => c.tagName === tag) ?? null;
const text = (el: Element, tag: string) => child(el, tag)?.textContent?.trim() ?? "";
/** An element's own text, without its children's (FileZilla puts a folder's name there). */
const ownText = (el: Element) =>
  Array.from(el.childNodes)
    .filter((n) => n.nodeType === Node.TEXT_NODE)
    .map((n) => n.textContent ?? "")
    .join("")
    .trim();

/** FileZilla stores a folder as "<type> <prefix length> [prefix] <length> <segment> …", e.g. "1 0 4 home 3 web". */
function remoteDir(raw: string): string {
  const head = /^(\d+) (\d+)/.exec(raw);
  // 0 and 1 are the default and Unix path types; others (VMS, DOS…) don't map to a plain path.
  if (!head || Number(head[1]) > 1) return "";
  let rest = raw.slice(head[0].length);
  if (Number(head[2]) > 0) rest = rest.slice(1 + Number(head[2]));
  const parts: string[] = [];
  for (;;) {
    const m = /^ (\d+) /.exec(rest);
    if (!m) break;
    parts.push(rest.slice(m[0].length, m[0].length + Number(m[1])));
    rest = rest.slice(m[0].length + Number(m[1]));
  }
  return "/" + parts.join("/");
}

function password(server: Element): { value: string | null; locked: boolean } {
  const pass = child(server, "Pass");
  if (!pass || !pass.textContent) return { value: null, locked: false };
  const encoding = pass.getAttribute("encoding");
  if (encoding === "crypt") return { value: null, locked: true };
  if (encoding !== "base64") return { value: pass.textContent, locked: false };
  try {
    const bytes = Uint8Array.from(atob(pass.textContent.trim()), (c) => c.charCodeAt(0));
    return { value: new TextDecoder().decode(bytes), locked: false };
  } catch {
    return { value: null, locked: false };
  }
}

export function parseFileZilla(xml: string): FileZillaImport {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  const root = doc.documentElement;
  if (doc.querySelector("parsererror") || root.tagName !== "FileZilla3") {
    throw new Error("This isn't a FileZilla site file. Pick sitemanager.xml, or a file made with File → Export in FileZilla.");
  }
  const out: FileZillaImport = { sites: [], skipped: [], locked: 0 };

  const walk = (el: Element, path: string[]) => {
    for (const c of Array.from(el.children)) {
      if (c.tagName === "Folder") walk(c, [...path, ownText(c) || "Folder"]);
      else if (c.tagName === "Server") server(c, path);
      else if (c.tagName === "Servers") walk(c, path);
    }
  };

  const server = (el: Element, path: string[]) => {
    const host = text(el, "Host");
    const name = text(el, "Name") || ownText(el) || host;
    // 0: FTP, TLS when the server offers it; 1: SFTP; 4: FTP over explicit TLS; 6: plain FTP only.
    const protocol = text(el, "Protocol") || "0";
    const sftp = protocol === "1";
    const reason =
      protocol === "3"
        ? "implicit FTPS isn't supported"
        : !["0", "1", "4", "6"].includes(protocol)
          ? "not an FTP or SFTP site"
          : !host
            ? "no host"
            : null;
    if (reason) {
      out.skipped.push({ name, reason });
      return;
    }
    // Logon type 0 is anonymous, 2 asks for the password every time, 5 uses a key file.
    const logon = text(el, "Logontype");
    const pass = ["0", "2", "5"].includes(logon) ? { value: null, locked: false } : password(el);
    if (pass.locked) out.locked++;
    out.sites.push({
      name,
      host,
      port: Number(text(el, "Port")) || (sftp ? 22 : 21),
      user: logon === "0" ? "" : text(el, "User"),
      protocol: sftp ? "sftp" : protocol === "6" ? "ftp" : "ftps",
      keyFile: sftp && logon === "5" ? text(el, "Keyfile") : "",
      password: pass.value,
      startDir: remoteDir(text(el, "RemoteDir")),
      path,
    });
  };

  walk(root, []);
  return out;
}
