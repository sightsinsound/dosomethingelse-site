{
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  // The far hills move a little slower than the page, so the hero has depth.
  const layers = [...document.querySelectorAll("[data-drift]")];
  let waiting = false;
  addEventListener("scroll", () => {
    if (waiting || calm.matches || scrollY > innerHeight * 2) return;
    waiting = true;
    requestAnimationFrame(() => {
      for (const el of layers) el.style.transform = `translateY(${scrollY * el.dataset.drift}px)`;
      waiting = false;
    });
  }, { passive: true });

  // A few of the app's own suggestions, one at a time.
  const ideas = [
    "Take a walk around the block",
    "Focus on your breath for 90 seconds straight",
    "Call someone you miss",
    "Review your to-do list",
    "Step outside and look at the sky",
    "Listen to one song and do nothing else",
    "Tidy one drawer",
    "Start the task you're avoiding, for two minutes",
    "Put on a song and dance to it",
    "Write a note to your future self",
    "Pick up the hobby you keep meaning to",
    "Open a window and let some air in",
    "Thank someone who helped you this week",
    "Pick one thing to finish today",
  ];
  const text = document.getElementById("idea");
  const button = document.getElementById("another");
  const colours = ["#fff", "#fdf3a7", "#f7c948", "#ef5f74", "#2fa8c4", "#8a6fc9"];
  let at = 0;
  button.addEventListener("click", () => {
    at = (at + 1) % ideas.length;
    text.textContent = ideas[at];
    if (calm.matches) return;
    for (let i = 0; i < 26; i++) {
      const bit = document.createElement("i");
      bit.className = "bit";
      bit.style.setProperty("--s", `${12 + Math.random() * 26}px`);
      bit.style.background = colours[i % colours.length];
      button.parentElement.append(bit);
      const angle = (i / 26) * Math.PI * 2;
      const far = 150 + Math.random() * 230;
      bit.animate(
        [{ transform: "scale(.2)", opacity: 1 }, { transform: `translate(${Math.cos(angle) * far}px, ${Math.sin(angle) * far * .7}px) rotate(120deg)`, opacity: 0 }],
        { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.1,.7,.3,1)" },
      ).onfinish = () => bit.remove();
    }
  });
}
