import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawn, spawnSync } from "node:child_process";

const MIME_EXTENSIONS = {
  // Video
  "video/mp4": ".mp4",
  "video/quicktime": ".mov",
  "video/x-matroska": ".mkv",
  "video/webm": ".webm",
  "video/x-msvideo": ".avi",
  "video/x-flv": ".flv",
  "video/3gpp": ".3gp",
  "video/mpeg": ".mpeg",

  // Images
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/gif": ".gif",
  "image/webp": ".webp",
  "image/bmp": ".bmp",
  "image/svg+xml": ".svg",
  "image/heic": ".heic",
  "image/heif": ".heif",
  "image/tiff": ".tiff",
  "image/x-icon": ".ico",

  // Audio
  "audio/mpeg": ".mp3",
  "audio/ogg": ".ogg",
  "audio/wav": ".wav",
  "audio/x-wav": ".wav",
  "audio/flac": ".flac",
  "audio/aac": ".aac",
  "audio/mp4": ".m4a",
  "audio/x-m4a": ".m4a",
  "audio/opus": ".opus",

  // Documents & Archives
  "application/pdf": ".pdf",
  "application/zip": ".zip",
  "application/x-tar": ".tar",
  "application/gzip": ".tar.gz",
  "application/x-bzip2": ".bz2",
  "application/x-7z-compressed": ".7z",
  "application/x-rar-compressed": ".rar",
  "application/json": ".json",
  "application/xml": ".xml",
  "text/plain": ".txt",
  "text/html": ".html",
  "text/css": ".css",
  "text/csv": ".csv",
  "text/markdown": ".md",
  "text/x-python": ".py",
  "text/javascript": ".js",
  "text/typescript": ".ts",
  "application/msword": ".doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "application/vnd.ms-excel": ".xls",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
  "application/vnd.ms-powerpoint": ".ppt",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": ".pptx",
  "application/vnd.android.package-archive": ".apk",
};

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function detectExtension(filePath) {
  // 1. Try file --brief --mime-type
  try {
    const proc = spawnSync("/data/data/com.termux/files/usr/bin/file", ["--brief", "--mime-type", filePath], {
      encoding: "utf-8",
    });
    const mime = proc.stdout ? proc.stdout.trim().toLowerCase() : "";
    if (mime && MIME_EXTENSIONS[mime]) {
      return MIME_EXTENSIONS[mime];
    }
  } catch {}

  // 2. Try magic bytes header
  try {
    const fd = fs.openSync(filePath, "r");
    const buf = Buffer.alloc(32);
    fs.readSync(fd, buf, 0, 32, 0);
    fs.closeSync(fd);

    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return ".png";
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return ".jpg";
    if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) return ".gif";
    if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return ".webp";
    const ftypeStr = buf.toString("ascii", 4, 8);
    if (ftypeStr === "ftyp" || ftypeStr === "moov") return ".mp4";
    if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return ".mkv";
    if (buf.toString("ascii", 0, 4) === "%PDF") return ".pdf";
    if (buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04) return ".zip";
  } catch {}

  // 3. Fallback: file --brief --extension
  try {
    const proc = spawnSync("/data/data/com.termux/files/usr/bin/file", ["--brief", "--extension", filePath], {
      encoding: "utf-8",
    });
    const extRaw = proc.stdout ? proc.stdout.trim().split("/")[0] : "";
    if (extRaw && extRaw !== "???") {
      return "." + extRaw;
    }
  } catch {}

  return "";
}

let isPicking = false;

async function runPicker(ctx) {
  if (isPicking) {
    ctx.ui?.notify?.("File picker is already active.", "warning");
    return;
  }

  const termuxStorageGet = "/data/data/com.termux/files/usr/bin/termux-storage-get";
  if (!fs.existsSync(termuxStorageGet)) {
    ctx.ui?.notify?.("termux-storage-get not found. Ensure termux-api package is installed.", "error");
    return;
  }

  const picksDir = path.join(os.homedir(), ".omp", "picks");
  try {
    if (!fs.existsSync(picksDir)) {
      fs.mkdirSync(picksDir, { recursive: true });
    }
  } catch (err) {
    ctx.ui?.notify?.(`Failed to create picks directory: ${err instanceof Error ? err.message : String(err)}`, "error");
    return;
  }

  const timestamp = Date.now();
  const tempTarget = path.join(picksDir, `pick_${timestamp}.tmp`);

  isPicking = true;
  ctx.ui?.setStatus?.("file-picker", "Waiting for Android file selection...");
  ctx.ui?.notify?.("Opening Android file picker...", "info");

  try {
    // Launch termux-storage-get asynchronously
    const child = spawn(termuxStorageGet, [tempTarget], {
      stdio: "ignore",
      detached: true,
    });
    child.unref();

    // Poll for the output file
    const maxWaitMs = 120000; // 2 minutes timeout
    const pollInterval = 400;
    const startTime = Date.now();
    let fileReady = false;
    let lastSize = -1;
    let stableCount = 0;

    while (Date.now() - startTime < maxWaitMs) {
      await new Promise((resolve) => setTimeout(resolve, pollInterval));

      if (fs.existsSync(tempTarget)) {
        try {
          const stat = fs.statSync(tempTarget);
          if (stat.size > 0) {
            if (stat.size === lastSize) {
              stableCount++;
              if (stableCount >= 2) {
                fileReady = true;
                break;
              }
            } else {
              stableCount = 0;
              lastSize = stat.size;
              ctx.ui?.setStatus?.("file-picker", `Importing file (${formatBytes(stat.size)})...`);
            }
          }
        } catch {
          // File may be locked briefly during stream write
        }
      }
    }

    ctx.ui?.setStatus?.("file-picker", undefined);

    if (!fileReady) {
      try {
        if (fs.existsSync(tempTarget)) {
          fs.unlinkSync(tempTarget);
        }
      } catch {}
      ctx.ui?.notify?.("File selection cancelled or timed out.", "warning");
      return;
    }

    // Determine file extension
    const ext = detectExtension(tempTarget);
    const finalTarget = path.join(picksDir, `file_${timestamp}${ext}`);

    try {
      fs.renameSync(tempTarget, finalTarget);
    } catch {
      // If rename fails, keep tempTarget
    }

    const actualPath = fs.existsSync(finalTarget) ? finalTarget : tempTarget;
    const finalStat = fs.statSync(actualPath);
    const sizeStr = formatBytes(finalStat.size);
    const baseName = path.basename(actualPath);

    // Paste path into editor
    if (ctx.ui?.pasteToEditor) {
      ctx.ui.pasteToEditor(actualPath);
    }

    ctx.ui?.notify?.(`Selected: ${baseName} (${sizeStr})`, "info");
  } catch (error) {
    ctx.ui?.setStatus?.("file-picker", undefined);
    ctx.ui?.notify?.(`File picker error: ${error instanceof Error ? error.message : String(error)}`, "error");
  } finally {
    isPicking = false;
  }
}

export default function (pi) {
  // Bind Ctrl+N to Android file picker
  pi.registerShortcut("ctrl+n", {
    description: "Pick a file using Android native file selector",
    handler: (ctx) => runPicker(ctx),
  });

  // Slash commands: /pick and /pic
  pi.registerCommand("pick", {
    description: "Pick a file using Android native file selector",
    handler: (_args, ctx) => runPicker(ctx),
  });

  pi.registerCommand("pic", {
    description: "Pick a file using Android native file selector",
    handler: (_args, ctx) => runPicker(ctx),
  });
}
