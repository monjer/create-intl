import { build } from "esbuild";

export async function GET() {
  const result = await build({
    entryPoints: ["src/playground/runtime.ts"],
    bundle: true,
    minify: true,
    write: false,
    define: { "process.env.NODE_ENV": '"production"' },
  });
  return new Response(result.outputFiles[0].text, {
    headers: { "Content-Type": "text/javascript" },
  });
}
