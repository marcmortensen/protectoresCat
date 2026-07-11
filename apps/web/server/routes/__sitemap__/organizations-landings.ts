import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

function getOrganizationsLandingPaths(rootDir: string): string[] {
  const provinces = readdirSync(join(rootDir, "content/provinces"))
    .filter((file) => file.endsWith(".json"))
    .map(
      (file) =>
        JSON.parse(
          readFileSync(join(rootDir, "content/provinces", file), "utf-8")
        ) as { slug: string; regions: string[] }
    );

  const regions = readdirSync(join(rootDir, "content/regions"))
    .filter((file) => file.endsWith(".json"))
    .map(
      (file) =>
        JSON.parse(
          readFileSync(join(rootDir, "content/regions", file), "utf-8")
        ) as { slug: string }
    );

  const paths = new Set<string>([
    "/gossos",
    "/gats",
    ...regions.map((region) => `/comarca/${region.slug}`),
    ...provinces.map((province) => `/provincia/${province.slug}`),
    ...regions.flatMap((region) => [
      `/gossos/${region.slug}`,
      `/gats/${region.slug}`,
    ]),
    ...provinces.flatMap((province) => [
      `/gossos/provincia/${province.slug}`,
      `/gats/provincia/${province.slug}`,
    ]),
  ]);

  return [...paths].sort();
}

export default defineSitemapEventHandler(async () => {
  const paths = getOrganizationsLandingPaths(process.cwd());

  return paths.map((loc: string) => ({
    loc,
    changefreq: "monthly" as const,
    priority: 0.7 as const,
  }));
});
