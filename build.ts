import type { BuildConfig } from "bun";
import dts from "bun-plugin-dts";

const config: BuildConfig = { entrypoints: ["./src/index.ts"], outdir: "./dist" };
const results = await Promise.all([
	Bun.build({ ...config, plugins: [dts()], format: "esm", naming: "[dir]/[name].js" }),
	Bun.build({ ...config, format: "cjs", naming: "[dir]/[name].cjs" }),
]);
if (results.some((result) => !result.success)) {
	for (const result of results) for (const log of result.logs) console.error(log);
	process.exitCode = 1;
}
