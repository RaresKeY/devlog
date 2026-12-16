const source = await Deno.readTextFile(new URL("../site/app.js", import.meta.url));
const lightbox = source.slice(source.indexOf("function openLightbox("), source.indexOf("function renderMarkdown("));
const makeViewer = new Function("elements", `${lightbox} return openLightbox;`);

function gallery(naturalWidth) {
  const retry = new EventTarget();
  const message = {};
  const status = { querySelector: (selector) => selector === "button" ? retry : message };
  const caption = {};
  const button = { append(image) { image.parentElement = this; } };
  const dialog = Object.assign(new EventTarget(), {
    querySelector: (selector) => selector === "p" ? caption : status,
    insertBefore(image) { image.parentElement = this; },
    showModal() {},
  });
  let requests = 0;
  const image = Object.assign(new EventTarget(), { parentElement: button, naturalWidth, complete: true });
  Object.defineProperty(image, "src", {
    get() { return "photo.png"; },
    set() { requests++; image.complete = false; },
  });
  return { image, button, dialog, status, caption, retry, requests: () => requests, open: makeViewer({ lightbox: dialog }) };
}

Deno.test("opening a loaded gallery image twice needs no new request", () => {
  const { open, image, button, dialog, status, caption, requests } = gallery(1500);
  for (const text of ["", "Detail"]) {
    open(image, text);
    if (image.parentElement !== dialog || image.hidden || !status.hidden) throw new Error("Missing image");
    if (caption.hidden !== !text || caption.textContent !== text) throw new Error("Wrong caption");
    dialog.dispatchEvent(new Event("close"));
    if (image.parentElement !== button || image.hidden) throw new Error("Missing thumbnail after close");
  }
  if (requests()) throw new Error("Reloaded the image");
});

Deno.test("a failed image can retry without leaving active handlers after close", () => {
  const { open, image, dialog, status, retry, requests } = gallery(0);
  open(image, "");
  if (status.hidden || retry.hidden || !image.hidden) throw new Error("Missing retry");
  retry.dispatchEvent(new Event("click"));
  if (!retry.hidden || status.hidden) throw new Error("Missing loading state");
  image.naturalWidth = 1500;
  image.complete = true;
  image.dispatchEvent(new Event("load"));
  if (!status.hidden || image.hidden) throw new Error("Retry did not reveal the image");
  dialog.dispatchEvent(new Event("close"));
  retry.dispatchEvent(new Event("click"));
  if (requests() !== 1) throw new Error("Unexpected image request");
});
