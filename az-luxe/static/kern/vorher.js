/* Vorher und nachher: Der Regler liegt unsichtbar über dem Bild und schiebt die Trennlinie. Ohne Skript steht sie in der Mitte. */
document.querySelectorAll(".k-vv").forEach(box => {
  const r = box.querySelector("input"), set = () => box.style.setProperty("--v", r.value + "%");
  r.addEventListener("input", set); set();
});
