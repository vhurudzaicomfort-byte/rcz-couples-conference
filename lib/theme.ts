/**
 * Theme preference.
 *
 * Three states, not two: "system" is a real choice and the default, distinct
 * from a visitor having actively picked light or dark. Nothing is written to
 * storage until they choose, so a visitor who never touches the toggle keeps
 * following their OS — including when the OS changes at sunset.
 */

export const THEME_STORAGE_KEY = "rci-theme";

export type ThemeChoice = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

/**
 * Runs before first paint, inlined into <head>.
 *
 * It must be synchronous and dependency-free: if the class were applied after
 * hydration instead, a dark-mode visitor would get a white flash on every
 * page load. Kept deliberately small and wrapped in try/catch, because
 * localStorage throws outright in some privacy modes and a theme preference
 * is never worth breaking the page over.
 */
export const THEME_INIT_SCRIPT = `
(function(){
  try {
    var stored = localStorage.getItem('${THEME_STORAGE_KEY}');
    var dark = stored === 'dark' ||
      ((stored === null || stored === 'system') &&
       window.matchMedia('(prefers-color-scheme: dark)').matches);
    var root = document.documentElement;
    root.classList.toggle('dark', dark);
    root.style.colorScheme = dark ? 'dark' : 'light';
  } catch (e) {}
})();
`.trim();
