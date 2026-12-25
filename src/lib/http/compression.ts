/**
 * Brotli Compression Helpers
 * ---------------------------------------------------------------------------
 * Note on Next.js API routes:
 *   HTTP transport compression (Brotli/Gzip) is handled at the transport layer
 *   by Next.js (`compress: true` in next.config.ts) and Nginx (`brotli on;` in
 *   deploy/nginx/nginx.conf). Manually setting `Content-Encoding: br` on a
 *   `NextResponse` inside App Router causes Next.js's HTTP layer to strip/
 *   mismatch the header and send raw Brotli bytes to browsers.
 */

import zlib from "zlib";
import { NextResponse } from "next/server";

export function acceptsBrotli(req: Request): boolean {
  const acceptEncoding = req.headers.get("accept-encoding") || "";
  return /\bbr\b/i.test(acceptEncoding);
}

/**
 * Compresses a UTF-8 buffer with Brotli (used by standalone workers, scripts,
 * and unit tests — not applied twice over Next.js HTTP transport compression).
 */
export function compressBrotliBuffer(input: Buffer, quality = 4): Buffer {
  return zlib.brotliCompressSync(input, {
    params: {
      [zlib.constants.BROTLI_PARAM_QUALITY]: quality,
      [zlib.constants.BROTLI_PARAM_MODE]: zlib.constants.BROTLI_MODE_TEXT,
    },
  });
}

/**
 * Returns a JSON NextResponse with `Vary: Accept-Encoding` so Next.js / Nginx
 * apply Brotli/Gzip compression cleanly at the transport layer without
 * double-encoding or stripping `Content-Encoding`.
 */
export function compressedJsonResponse(
  _req: Request,
  data: unknown,
  init?: { status?: number; headers?: Record<string, string> }
): NextResponse {
  const status = init?.status ?? 200;
  const headers: Record<string, string> = {
    Vary: "Accept-Encoding",
    ...(init?.headers || {}),
  };

  return NextResponse.json(data, { status, headers });
}
