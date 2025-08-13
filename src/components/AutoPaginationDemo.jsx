// Placeholder component added to satisfy stale import references during HMR.
// The main TipTap.jsx file no longer imports this, but Vite's module graph
// may still have an old dependency cached. Keeping this lightweight component
// prevents runtime resolution errors until the browser / dev server fully refreshes.
// Once you're sure the stale import is gone, you may delete this file again.

export default function AutoPaginationDemo() {
  return null;
}
