// Runs before the page is drawn (a plain script in <head>, not a module).
// Kept in a file rather than inline so the security policy can forbid inline scripts.

// Queue for Vercel Web Analytics until its script loads.
window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };

// Light or dark before the first paint: the saved choice, else the system's.
try {
  const saved = (JSON.parse(localStorage.getItem('carle-set')) || {}).theme;
  const system = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = saved === 'light' || saved === 'dark' ? saved : system;
} catch (e) {
  // Storage blocked: the page keeps its light default until main.js runs.
}
