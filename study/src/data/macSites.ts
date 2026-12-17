import { allProjectEntries } from "./library";
import { GITHUB_USER } from "./links";

export type FileView = "all" | "sites" | "code";

// One project can contain several public demos. Keep their original link
// indexes so the translated title and URL always follow the same entry.
export const projects = allProjectEntries.map(entry => {
  const sites = entry.links.flatMap(({ url }, index) => {
    if (url === "/knock-demo/index.html" || (url.startsWith("/portfolio/editions/") && url.split("#")[0].endsWith(".html"))) return [{ url, index }];
    if (!/^https:\/\/[a-z0-9-]+\.vercel\.app(?:[/?#]|$)/i.test(url)) return [];
    return [{ url, index }];
  });
  const code = entry.links.flatMap(({ url }, index) =>
    url.startsWith("https://github.com/" + GITHUB_USER + "/") ? [{ url, index }] : []
  );
  return { entry, sites, code, website: sites[0]?.url };
});
export const repositoryCount = projects.reduce((sum, project) => sum + project.code.length, 0);
export const siteCount = projects.reduce((sum, project) => sum + project.sites.length, 0);
