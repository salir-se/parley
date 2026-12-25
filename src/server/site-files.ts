export interface SiteFile {
  type: string;
  body: string;
  /** Pages have one, so a browser can skip the download when nothing changed. */
  tag?: string;
}

/** Empty here: scripts/build.ts puts the finished pages and scripts in when it bundles the server. */
export const siteFiles: Record<string, SiteFile> = {};
