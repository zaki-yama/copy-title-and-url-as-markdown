import { type Theme, applyTheme } from "../components/theme";

// Loaded from the <head> of the options and popup pages to apply the saved theme
// as early as possible. This has to be a separate file because the default
// extension CSP blocks inline scripts.
export default defineUnlistedScript(async () => {
  const { theme } = (await browser.storage.local.get({ theme: "system" })) as { theme: Theme };
  applyTheme(theme);
});
