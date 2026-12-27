import { FONT, coloursOn } from './styles.js';

/**
 * In pixels, never `rem`, which would follow the site's own. The host's rules are `!important` because there, unlike
 * for a plain rule, the shadow root's wins over the site's.
 */
export const EDITOR_CSS = `
:host { all: initial !important; position: fixed !important; direction: ltr !important; }
${coloursOn('dialog')}
*, *::before, *::after { box-sizing: border-box; }
[hidden] { display: none !important; }
p, h2 { margin: 0; }
button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex: none;
  min-width: 34px;
  height: 34px;
  margin: 0;
  padding: 0 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
}
button svg { flex: none; width: 16px; height: 16px; }
@media (hover: hover) { button:hover { background: var(--afc-bubble); } }
button[aria-pressed='true'] { position: relative; background: color-mix(in srgb, var(--afc-accent) 12%, var(--afc-bg)); }
/* The accent can be the background's own colour, and forced colours drop it. */
button[aria-pressed='true']::after { content: ''; position: absolute; inset: 0; border: 1.5px solid var(--afc-fg); border-radius: inherit; }
button[aria-disabled='true'] { opacity: 0.45; pointer-events: none; }
:focus-visible { outline: 2px solid var(--afc-fg); outline-offset: 2px; }
dialog[open] {
  --around: 262px;
  --tall: calc(100vh - var(--around));
  --tall: calc(100dvh - var(--around));
  position: fixed;
  inset: 0;
  display: grid;
  grid-template: 100% / 100%;
  place-items: center;
  width: 100%;
  max-width: none;
  height: 100%;
  max-height: none;
  margin: 0;
  padding: 16px;
  border: 0;
  overflow: hidden;
  background: rgb(0 0 0 / 0.5);
  color: var(--afc-fg);
  color-scheme: light dark;
  ${FONT}
}
dialog::backdrop { background: transparent; }
.card {
  position: relative;
  width: 100%;
  max-width: 838px;
  max-height: 100%;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 18px 24px 20px;
  background: var(--afc-bg);
  border: 1px solid var(--afc-line);
  border-radius: 14px;
  box-shadow: var(--afc-shadow);
}
h2 { padding-right: 40px; font-size: 18px; font-weight: 600; line-height: 1.35; }
.x { position: absolute; top: 10px; right: 12px; width: 40px; height: 40px; padding: 0; }
.x svg { width: 20px; height: 20px; }
.tools { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin: 8px 0; }
.zoom { display: flex; align-items: center; gap: 2px; margin-left: auto; }
.zoom button { padding: 0; }
output { min-width: 46px; text-align: center; font-size: 13px; font-variant-numeric: tabular-nums; }
.frame {
  width: min(100%, max(240px, 240px * var(--ratio), var(--tall) * var(--ratio)));
  margin: 0 auto;
  container-type: inline-size;
  overflow: hidden;
  border: 1px solid var(--afc-line);
  border-radius: 8px;
}
.frame:has(:focus-visible) { outline: 2px solid var(--afc-fg); outline-offset: 2px; }
.view { aspect-ratio: var(--ratio); overflow: hidden; }
/* Only here: where it cannot scroll itself, the wheel over it is the card's. */
.view[data-zoomed] {
  /* A very wide picture is a thin strip, which would show too little of itself enlarged. */
  height: max(100cqw / var(--ratio), min(240px, 100cqw * var(--zoom) / var(--ratio)));
  aspect-ratio: auto;
  overflow: auto;
  overscroll-behavior: contain;
}
.stage {
  position: relative;
  aspect-ratio: var(--ratio);
  outline: none;
  cursor: crosshair;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
}
.stage[data-moving] { touch-action: pan-x pan-y; }
.stage canvas { display: block; width: 100%; height: 100%; }
.stage svg { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.foot { display: flex; align-items: flex-end; gap: 20px; margin-top: 10px; }
.about { flex: 1; min-width: 0; font-size: 13px; color: var(--afc-muted); }
.about [role='alert'] { color: var(--afc-danger); }
.bar { display: flex; flex: none; gap: 8px; }
.bar button { height: auto; min-height: 40px; padding: 0 16px; border-radius: 10px; font-weight: 600; }
.cancel { border: 1px solid var(--afc-line); }
.bar .add { background: var(--afc-accent); color: var(--afc-on-accent); }
/* Not dimmed for a drag, or it would blink with every box. */
.card:not([aria-busy='true']) .add { opacity: 1; }
@media (max-width: 479.98px), (pointer: coarse) {
  dialog[open] { --around: 276px; }
  .tools button { min-width: 44px; height: 44px; }
  .x { top: 2px; right: 6px; width: 44px; height: 44px; }
  .bar button { min-height: 44px; }
}
@media (max-width: 479.98px), (max-height: 499.98px) {
  .card { --side: 24px; padding-bottom: 0; scroll-padding-bottom: 80px; }
  /* The bar sticks to the foot of the card, whose child it then is. */
  .foot { display: contents; }
  .about { margin: 10px 0 12px; }
  .bar {
    position: sticky;
    bottom: 0;
    justify-content: flex-end;
    margin: auto calc(-1 * var(--side)) 0;
    padding: 8px var(--side) max(8px, env(safe-area-inset-bottom));
    background: var(--afc-bg);
    border-top: 1px solid var(--afc-line);
  }
}
@media (max-width: 479.98px) {
  dialog[open] { --tall: 58vh; --tall: 58dvh; padding: 0; }
  .card { --side: 16px; display: flex; flex-direction: column; height: 100%; padding: 12px 16px 0; border: 0; border-radius: 0; }
  .tools, .frame, .about { flex: none; }
  .tools { gap: 2px; }
  .tools button { padding: 0 9px; }
  .zoom { gap: 0; }
  .opt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .bar { padding-top: 12px; padding-bottom: max(12px, env(safe-area-inset-bottom)); }
  .bar button { flex: 1; }
}
@media (min-width: 480px) and (min-height: 500px) {
  .card { padding-bottom: 0; scroll-padding-bottom: 120px; }
  /* Off the picture by as much as the focus ring takes. */
  .foot { position: sticky; bottom: 0; margin: 4px 0 0; padding: 6px 0 20px; background: var(--afc-bg); }
}
@media (prefers-reduced-motion: no-preference) {
  dialog[open] { animation: in 0.16s ease-out; }
  @keyframes in { from { opacity: 0; } }
}
`;
