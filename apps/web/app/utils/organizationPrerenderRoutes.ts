import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export function getOrganizationPrerenderRoutes(rootDir: string): string[] {
  const contentDir = join(rootDir, "content/organizations");
  const routes: string[] = [];

  for (const file of readdirSync(contentDir)) {
    if (!file.endsWith(".json")) continue;

    const raw = readFileSync(join(contentDir, file), "utf-8");
    const org = JSON.parse(raw) as { slug?: string; isActive?: boolean };

    if (org.isActive !== false && org.slug) {
      routes.push(`/organizations/${org.slug}`);
    }
  }

  return routes;
}
