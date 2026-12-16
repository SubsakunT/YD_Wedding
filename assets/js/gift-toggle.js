(() => {
  const button = document.getElementById("giftRevealButton");
  const details = document.getElementById("giftDetails");
  if (!button || !details) return;
  function sync() {
    button.setAttribute("aria-expanded", String(!details.hidden));
    const th = document.documentElement.lang === "th";
    button.textContent = details.hidden
      ? (th ? "🎁 ให้ของขวัญ" : "🎁 Send a Gift")
      : (th ? "ซ่อนรายละเอียดของขวัญ" : "Hide gift details");
  }
  button.addEventListener("click", () => { details.hidden = !details.hidden; sync(); });
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  sync();
})();
