/** The page's build, worked out by `Shared/build.ts` when Vite builds the page, and sent as a floor's socket opens (D195). */
interface ImportMetaEnv {
  readonly BUILD: string;
}
