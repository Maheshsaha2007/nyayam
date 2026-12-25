/**
 * Photo-to-WebP Conversion Pipeline (`sharp`)
 * ---------------------------------------------------------------------------
 * Converts JPG/JPEG/PNG/SVG source photos in `assets/photos/` (and seeds
 * institutional advocate portraits if none exist) into optimized `.webp`
 * files under `public/images/`.
 *
 * Usage:
 *   npm run images:webp
 *   node scripts/convert-to-webp.ts [--source assets/photos] [--out public/images]
 */

import fs from "fs";
import path from "path";
import sharp from "sharp";

interface LawyerSummary {
  id: string;
  name: string;
  barCouncilId: string;
}

function loadLawyersFromDb(): LawyerSummary[] {
  const dbPath = path.resolve(process.cwd(), "data/db.json");
  if (!fs.existsSync(dbPath)) return [];
  const parsed = JSON.parse(fs.readFileSync(dbPath, "utf8")) as {
    lawyers?: LawyerSummary[];
  };
  return parsed.lawyers ?? [];
}

const SUPPORTED_EXTS = new Set([".png", ".jpg", ".jpeg", ".svg", ".tiff"]);

function buildAdvocateSvg(name: string, barId: string, index: number): string {
  const initials = name
    .replace(/^Adv\.\s*/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");

  const palettes = [
    ["#05343A", "#0F6E74", "#D5EFEF"],
    ["#08454A", "#1A8A8F", "#F0F9F9"],
    ["#14181F", "#0B5A5F", "#E6F4F4"],
    ["#0B5A5F", "#B8892B", "#FDF8EC"],
  ];
  const [bg, accent, fg] = palettes[index % palettes.length];

  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="${accent}"/>
      </linearGradient>
    </defs>
    <rect width="256" height="256" fill="url(#g)"/>
    <rect x="10" y="10" width="236" height="236" fill="none" stroke="${fg}" stroke-opacity="0.25" stroke-width="2"/>
    <circle cx="128" cy="108" r="54" fill="${fg}" fill-opacity="0.14" stroke="${fg}" stroke-opacity="0.4" stroke-width="2"/>
    <text x="128" y="124" text-anchor="middle" font-family="Georgia, serif" font-size="44" font-weight="700" fill="${fg}">${initials}</text>
    <rect x="34" y="192" width="188" height="30" rx="3" fill="#000000" fill-opacity="0.28"/>
    <text x="128" y="212" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF" letter-spacing="1">${barId}</text>
  </svg>`;
}

export async function convertBufferToWebp(
  input: Buffer,
  outPath: string,
  options?: { width?: number; height?: number; quality?: number }
): Promise<{ outPath: string; bytes: number }> {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  let pipeline = sharp(input);
  if (options?.width || options?.height) {
    pipeline = pipeline.resize(options.width, options.height, {
      fit: "cover",
      position: "center",
    });
  }
  const webpBuffer = await pipeline
    .webp({ quality: options?.quality ?? 84, effort: 5 })
    .toBuffer();
  fs.writeFileSync(outPath, webpBuffer);
  return { outPath, bytes: webpBuffer.byteLength };
}

async function run() {
  const args = process.argv.slice(2);
  const srcIdx = args.indexOf("--source");
  const outIdx = args.indexOf("--out");
  const sourceDir = path.resolve(
    process.cwd(),
    srcIdx !== -1 && args[srcIdx + 1] ? args[srcIdx + 1] : "assets/photos"
  );
  const outDir = path.resolve(
    process.cwd(),
    outIdx !== -1 && args[outIdx + 1] ? args[outIdx + 1] : "public/images"
  );

  const converted: Array<{ target: string; bytes: number }> = [];

  // 1. Convert any user-supplied photos in assets/photos/
  if (fs.existsSync(sourceDir)) {
    const filesToConvert: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (SUPPORTED_EXTS.has(path.extname(entry.name).toLowerCase())) {
          filesToConvert.push(full);
        }
      }
    };
    walk(sourceDir);
    for (const full of filesToConvert) {
      const rel = path.relative(sourceDir, full);
      const target = path.join(outDir, rel.replace(/\.[^.]+$/, ".webp"));
      const buf = fs.readFileSync(full);
      const res = await convertBufferToWebp(buf, target, { quality: 84 });
      converted.push({ target: res.outPath, bytes: res.bytes });
    }
  }

  // 2. Generate & convert WebP portraits for all verified advocates
  const lawyers = loadLawyersFromDb();
  const advocatesOutDir = path.join(outDir, "advocates");
  for (let i = 0; i < lawyers.length; i++) {
    const lawyer = lawyers[i];
    const svg = buildAdvocateSvg(lawyer.name, lawyer.barCouncilId, i);
    const target = path.join(advocatesOutDir, `${lawyer.id}.webp`);
    const res = await convertBufferToWebp(Buffer.from(svg, "utf8"), target, {
      width: 256,
      height: 256,
      quality: 86,
    });
    converted.push({ target: res.outPath, bytes: res.bytes });
  }

  console.log(
    JSON.stringify(
      { ok: true, count: converted.length, sample: converted.slice(0, 3) },
      null,
      2
    )
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
