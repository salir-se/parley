interface FileInfo {
  type: string;
  /** Pages have one, so a browser can skip the download when nothing changed. */
  tag?: string;
}
/** Inside the server bundle. The site's address is filled in for every request. */
export interface TextFile extends FileInfo {
  body: string;
}
/** Only on Cloudflare: compressed at build time and stored next to the pictures. */
export interface PackedFile extends FileInfo {
  /** The address of the Brotli file among the static assets. */
  packed: string;
}
export type SiteFile = TextFile | PackedFile;

/** Empty here: scripts/build.ts puts the finished pages and scripts in when it bundles the server. */
export const siteFiles: Record<string, SiteFile> = {};
