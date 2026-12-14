import { allProjectEntries } from "./library";

// One project can contain several public demos. Keep their original link
// indexes so the translated title and URL always follow the same entry.
export const projects = allProjectEntries.map(entry => {
  const sites = entry.links.flatMap(({ url }, index) => {
    if (!/^https:\/\/[a-z0-9-]+\.vercel\.app(?:[/?#]|$)/i.test(url)) return [];
    return [{ url, index }];
  });
  return { entry, sites, website: sites[0]?.url };
});
export const siteCount = projects.reduce((sum, project) => sum + project.sites.length, 0);
