import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatPKR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `PKR ${safe.toLocaleString("en-PK")}`;
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export function formatDate(iso: string): string {
  if (!iso || iso.length < 10) return "—";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${String(d).padStart(2, "0")} ${MONTHS[m - 1] ?? ""} ${y}`;
}

export function formatShortDate(iso: string): string {
  if (!iso || iso.length < 10) return "—";
  const [, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (!m || !d) return iso;
  return `${String(d).padStart(2, "0")} ${MONTHS[m - 1] ?? ""}`;
}

export function formatMonth(ym: string): string {
  if (!ym || ym.length < 7) return "—";
  const [y, m] = ym.slice(0, 7).split("-").map(Number);
  if (!y || !m) return ym;
  return `${MONTHS[m - 1] ?? ""} ${y}`;
}

export function getGreeting(hour: number = new Date().getHours()): string {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

// Pure-TS CRC32 + minimal single-file DEFLATE ZIP builder (zero dependencies)
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

async function buildCompressedZip(
  entryName: string,
  rawBytes: Uint8Array
): Promise<Uint8Array> {
  const nameBytes = new TextEncoder().encode(entryName);
  const checksum = crc32(rawBytes);
  let method = 0; // 0 = store, 8 = deflate
  let compressedBytes = rawBytes;

  if (typeof CompressionStream !== "undefined") {
    try {
      const stream = new CompressionStream("deflate-raw");
      const writer = stream.writable.getWriter();
      const copy = new Uint8Array(rawBytes.byteLength);
      copy.set(rawBytes);
      void writer.write(copy);
      void writer.close();
      const buf = await new Response(stream.readable).arrayBuffer();
      compressedBytes = new Uint8Array(buf);
      method = 8;
    } catch {
      method = 0;
      compressedBytes = rawBytes;
    }
  }

  const localHeader = new Uint8Array(30 + nameBytes.length);
  const lh = new DataView(localHeader.buffer);
  lh.setUint32(0, 0x04034b50, true);
  lh.setUint16(4, 20, true);
  lh.setUint16(6, 0, true);
  lh.setUint16(8, method, true);
  lh.setUint16(10, 0, true);
  lh.setUint16(12, 0, true);
  lh.setUint32(14, checksum, true);
  lh.setUint32(18, compressedBytes.length, true);
  lh.setUint32(22, rawBytes.length, true);
  lh.setUint16(26, nameBytes.length, true);
  lh.setUint16(28, 0, true);
  localHeader.set(nameBytes, 30);

  const centralHeader = new Uint8Array(46 + nameBytes.length);
  const ch = new DataView(centralHeader.buffer);
  ch.setUint32(0, 0x02014b50, true);
  ch.setUint16(4, 20, true);
  ch.setUint16(6, 20, true);
  ch.setUint16(8, 0, true);
  ch.setUint16(10, method, true);
  ch.setUint16(12, 0, true);
  ch.setUint16(14, 0, true);
  ch.setUint32(16, checksum, true);
  ch.setUint32(20, compressedBytes.length, true);
  ch.setUint32(24, rawBytes.length, true);
  ch.setUint16(28, nameBytes.length, true);
  ch.setUint16(30, 0, true);
  ch.setUint16(32, 0, true);
  ch.setUint16(34, 0, true);
  ch.setUint16(36, 0, true);
  ch.setUint32(38, 0, true);
  ch.setUint32(42, 0, true);
  centralHeader.set(nameBytes, 46);

  const centralOffset = localHeader.length + compressedBytes.length;
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, 1, true);
  ev.setUint16(10, 1, true);
  ev.setUint32(12, centralHeader.length, true);
  ev.setUint32(16, centralOffset, true);
  ev.setUint16(20, 0, true);

  const out = new Uint8Array(
    localHeader.length + compressedBytes.length + centralHeader.length + eocd.length
  );
  out.set(localHeader, 0);
  out.set(compressedBytes, localHeader.length);
  out.set(centralHeader, centralOffset);
  out.set(eocd, centralOffset + centralHeader.length);
  return out;
}

export function downloadCSV(
  filename: string,
  rows: Array<Array<string | number>>,
  compressed: boolean = true
): void {
  const escapeCell = (val: string | number) => {
    let str = String(val ?? "");
    // Neutralize spreadsheet formula injection (CSV/Excel DDE protection)
    if (/^[=+\-@\t\r]/.test(str)) {
      str = `'${str}`;
    }
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const csv = rows.map((r) => r.map(escapeCell).join(",")).join("\n");
  const csvBytes = new TextEncoder().encode(csv);

  const triggerDownload = (blob: Blob, downloadName: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = downloadName;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!compressed) {
    triggerDownload(new Blob([csvBytes], { type: "text/csv;charset=utf-8;" }), filename);
    return;
  }

  const zipName = filename.toLowerCase().endsWith(".zip")
    ? filename
    : `${filename.replace(/\.csv$/i, "")}.zip`;

  void buildCompressedZip(filename, csvBytes)
    .then((zipBytes) => {
      const copy = new Uint8Array(zipBytes.byteLength);
      copy.set(zipBytes);
      triggerDownload(new Blob([copy], { type: "application/zip" }), zipName);
    })
    .catch(() => {
      triggerDownload(new Blob([csvBytes], { type: "text/csv;charset=utf-8;" }), filename);
    });
}

export function exportPrintPDF(
  title: string,
  subtitle: string,
  headers: string[],
  rows: Array<Array<string | number>>,
  metaLine: string = "Beaconwood Academy · Session 2026–27"
): void {
  const esc = (s: string | number) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  const win = window.open("", "_blank", "width=960,height=720");
  if (!win) return;
  const thead = headers.map((h) => `<th>${esc(h)}</th>`).join("");
  const tbody = rows
    .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`)
    .join("");
  win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title>
  <style>
    body{font-family:Inter,system-ui,sans-serif;padding:28px;color:#0F172A;font-size:13px}
    .hd{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #162B4D;padding-bottom:12px;margin-bottom:18px}
    h1{margin:0;font-size:20px;color:#162B4D}
    p{margin:4px 0 0;color:#64748B}
    table{width:100%;border-collapse:collapse}
    th,td{border:1px solid #E2E8F0;padding:8px 10px;text-align:center}
    th{background:#F8FAFC;font-size:12px;text-transform:uppercase;color:#475569}
  </style></head><body>
  <div class="hd"><div><h1>${esc(title)}</h1><p>${esc(subtitle)}</p></div><div style="text-align:right;color:#475569;font-size:12px">${esc(metaLine)}</div></div>
  <table><thead><tr>${thead}</tr></thead><tbody>${tbody}</tbody></table>
  <script>window.onload=function(){window.print();}</script></body></html>`);
  win.document.close();
}
