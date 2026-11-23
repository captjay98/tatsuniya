// MKT 1.2 (MKT-P32; MKT-R14.4; decision D18 MKT-OP1). The marketing routes are pinned in docs/interfaces.md
// section 6.1 (block <!-- iface:marketing-routes -->) and in the section 7.1 shell list.
// A row is "built" (its file must exist) or "task N.M" (a task in marketing-site/tasks.md builds it; the file must not exist yet).
// A flat dot-named route file, a built row with no file and a start_url other than /shelf all fail.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(__dirname, "../..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const IFACE = read("docs/interfaces.md");
const TASKS = read(".kiro/specs/marketing-site/tasks.md");

type Row = { urlPath: string; file: string; render: string; offline: string; status: string };

function marketingRows(md: string): Row[] {
  const block = md.split("<!-- iface:marketing-routes -->")[1]?.split("```")[1] ?? "";
  const rows: Row[] = [];
  for (const line of block.split("\n")) {
    const m = line.match(/^(\S.*?)\s{2,}((?:src|public)\/\S+)\s+(prerendered|client-only|static)\s+(shell cache|pack cache)\s+(built|task \d+\.\d+)\b/);
    if (m) rows.push({ urlPath: m[1]!.trim(), file: m[2]!, render: m[3]!, offline: m[4]!, status: m[5]! });
  }
  return rows;
}

const WANT = ["/", "/shelf", "/tales", "/tales/:slug", "/how-its-made", "/pricing", "/faq", "/press", "/sources", "/judges", "404", "/offline.html"];

// Pure checks, so the tests can show they fail on a bad table.
export function checkRows(rows: Row[], exists: (f: string) => boolean, tasksMd: string): string[] {
  const bad: string[] = [];
  for (const r of rows) {
    const base = path.basename(r.file).replace(/\.(tsx|ts|html)$/, "");
    if (r.file.startsWith("src/routes/") && !["index", "route", "__root", "$"].includes(base)) bad.push(`not a directory route: ${r.file}`);
    if (r.file.startsWith("src/routes/") && base !== "__root" && /\./.test(path.relative("src/routes", path.dirname(r.file)))) bad.push(`dot in a route folder: ${r.file}`);
    if (r.status === "built" && !exists(r.file)) bad.push(`built but missing: ${r.file}`);
    if (r.status.startsWith("task ")) {
      const id = r.status.slice(5);
      if (!new RegExp(`^- \\[[ x]\\] ${id.replace(".", "\\.")} `, "m").test(tasksMd)) bad.push(`${r.urlPath}: no task ${id}`);
      if (exists(r.file)) bad.push(`${r.file} exists but the row still says ${r.status}`);
    }
  }
  return bad;
}

export function checkStartUrl(manifest: { start_url?: string }): string[] {
  return manifest.start_url === "/shelf" ? [] : [`start_url is ${JSON.stringify(manifest.start_url)}, want "/shelf"`];
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) out.push(...walk(rel));
    else out.push(rel);
  }
  return out;
}

describe("the marketing route table (docs/interfaces.md section 6.1)", () => {
  const rows = marketingRows(IFACE);

  it("pins exactly the D18 marketing routes, once each", () => {
    expect(rows.map((r) => r.urlPath).sort()).toEqual([...WANT].sort());
  });

  it("every row is a directory route (or the root layout or the offline page), in the shell cache", () => {
    for (const r of rows) {
      expect(r.offline).toBe("shell cache");
      expect(r.file).toMatch(/^(src\/routes\/(?:[a-z0-9$-]+\/)*(?:index|route)\.tsx|src\/routes\/\$\.tsx|src\/routes\/__root\.tsx|public\/offline\.html)$/);
    }
  });

  it("pins the 404 route at src/routes/$.tsx as design.md does, not at the root layout (review S-1)", () => {
    const row = rows.find((r) => r.urlPath === "404");
    expect(row?.file).toBe("src/routes/$.tsx");
  });

  it("a pending row whose file already exists fails, the root layout included", () => {
    const row = [{ urlPath: "404", file: "src/routes/__root.tsx", render: "prerendered", offline: "shell cache", status: "task 6.9" }];
    expect(checkRows(row, () => true, TASKS).join()).toContain("exists but the row still says");
  });

  it("the real tree passes: built rows have files, pending rows name a real task", () => {
    expect(checkRows(rows, (f) => fs.existsSync(path.join(ROOT, f)), TASKS)).toEqual([]);
  });

  it("the table agrees with the main route table for every route both name", () => {
    const main = IFACE.split("<!-- iface:routes -->")[1]?.split("```")[1] ?? "";
    for (const r of rows) {
      const line = main.split("\n").find((l) => l.startsWith(r.urlPath + " "));
      if (line) expect(line, r.urlPath).toContain(r.file);
    }
  });

  it("src/routes holds no flat dot-named route file", () => {
    for (const f of walk("src/routes")) {
      const base = path.basename(f).replace(/\.(tsx|ts)$/, "");
      expect(["index", "route", "__root", "$"], f).toContain(base);
    }
  });

  it("fails on a flat dot-named file", () => {
    const bad = [{ urlPath: "/faq", file: "src/routes/faq.index.tsx", render: "prerendered", offline: "shell cache", status: "built" }];
    expect(checkRows(bad, () => true, TASKS).join()).toContain("not a directory route");
  });

  it("fails on a built row with no file, and on a pending row whose task does not exist", () => {
    const built = [{ urlPath: "/faq", file: "src/routes/faq/index.tsx", render: "prerendered", offline: "shell cache", status: "built" }];
    expect(checkRows(built, () => false, TASKS).join()).toContain("built but missing");
    const ghost = [{ urlPath: "/faq", file: "src/routes/faq/index.tsx", render: "prerendered", offline: "shell cache", status: "task 99.9" }];
    expect(checkRows(ghost, () => false, TASKS).join()).toContain("no task 99.9");
  });
});

describe("the PWA start_url (MKT-OP1)", () => {
  it("docs/interfaces.md pins start_url /shelf in section 6.1", () => {
    const s6 = IFACE.split("## 6. Routes")[1]!.split("## 7.")[0]!;
    expect(s6).toMatch(/start_url[^\n]*\/shelf/);
  });

  it("fails on any other start_url", () => {
    expect(checkStartUrl({ start_url: "/" })).not.toEqual([]);
    expect(checkStartUrl({})).not.toEqual([]);
    expect(checkStartUrl({ start_url: "/shelf" })).toEqual([]);
  });

  it("a manifest on disk, when there is one, starts at /shelf", () => {
    for (const f of ["public/manifest.webmanifest", "public/manifest.json"]) {
      if (fs.existsSync(path.join(ROOT, f))) expect(checkStartUrl(JSON.parse(read(f)))).toEqual([]);
    }
  });
});

describe("the offline shell cache list (docs/interfaces.md section 7.1)", () => {
  const s71 = IFACE.split("### 7.1")[1]!.split("### 7.2")[0]!;
  const shell = s71.match(/Shell list[\s\S]*?\n(?=Fetch:)/)![0];

  // Item by item: split the parenthesised route list and compare exact entries (review S-7).
  const listed = new Set((shell.match(/prerendered routes \(([^)]*)\)/)?.[1] ?? "").split(",").map((s) => s.trim().replace(/^the /, "")));
  const items = new Set([...listed, ...shell.split(/[\s,]+/).filter((w) => w.startsWith("public/") || w === "manifest")]);

  it("names every prerendered marketing route, exactly", () => {
    for (const p of ["/", "/shelf", "/tales", "/tales/<slug>", "/how-its-made", "/faq", "/press", "/pricing", "/sources", "/judges", "404 page"]) {
      expect(listed.has(p), p).toBe(true);
    }
    expect(items.has("public/offline.html")).toBe(true);
  });
});
