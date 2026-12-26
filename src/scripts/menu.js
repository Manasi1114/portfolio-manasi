// The menu's panels already open by click, tap and keyboard (they are <details>).
// This adds: opening by pointing with a mouse, and closing with Escape, a click outside, or a chosen link.
const menus = [...document.querySelectorAll(".bar details")];
const close = (except) => menus.forEach((m) => m !== except && (m.open = false));

for (const menu of menus) {
  let pointed = false; // opened by pointing, so the click that follows must not close it again
  let timer;
  menu.addEventListener("pointerenter", (e) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(timer);
    if (menu.open) return;
    close(menu);
    menu.open = pointed = true;
  });
  menu.addEventListener("pointerleave", (e) => {
    if (e.pointerType !== "mouse" || !pointed) return;
    timer = setTimeout(() => (menu.open = pointed = false), 120);
  });
  menu.querySelector("summary").addEventListener("click", (e) => {
    if (pointed && menu.open && e.detail) e.preventDefault(); // e.detail is 0 for a key press
  });
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a")) menu.open = pointed = false;
  });
  menu.addEventListener("focusout", (e) => {
    if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = pointed = false;
  });
}
addEventListener("keydown", (e) => {
  const open = menus.find((m) => m.open);
  if (e.key !== "Escape" || !open) return;
  if (open.contains(document.activeElement)) open.querySelector("summary").focus();
  close();
});
addEventListener("pointerdown", (e) => {
  if (!e.target.closest(".bar details")) close();
});
