import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const FOCUS_PATH_SEGMENTS = {
  dogs: "gossos",
  cats: "gats",
} as const;

type ProvinceJson = {
  slug: string;
  regions: string[];
};

type RegionJson = {
  slug: string;
};

function readJsonFiles<T>(directory: string): T[] {
  const entries = readdirSync(directory).filter((file) => file.endsWith(".json"));
  return entries.map((file) =>
    JSON.parse(readFileSync(join(directory, file), "utf-8")) as T
  );
}

export function getOrganizationsLandingPaths(rootDir: string): string[] {
  const provinces = readJsonFiles<ProvinceJson>(
    join(rootDir, "content/provinces")
  );
  const regions = readJsonFiles<RegionJson>(join(rootDir, "content/regions"));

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
