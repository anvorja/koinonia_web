// Runs before the first paint so the page never flashes the wrong theme.
// Keep the key and the classes in step with src/lib/theme.ts.
;(function () {
  var saved = null
  try {
    saved = localStorage.getItem("koinonia.theme")
  } catch {
    // Storage may be blocked; the device theme is used.
  }
  var dark =
    saved === "dark" ||
    (saved !== "light" && matchMedia("(prefers-color-scheme: dark)").matches)
  document.documentElement.classList.add(dark ? "dark" : "light")
})()
