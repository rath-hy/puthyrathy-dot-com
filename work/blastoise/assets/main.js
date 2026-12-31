// Needs-input tracker: lists every .todo placeholder with a jump link.
(function () {
  const todos = [...document.querySelectorAll("main .todo, footer .todo")];
  const list = document.getElementById("todoList");
  document.getElementById("todoCount").textContent = todos.length;

  todos.forEach((el, i) => {
    el.id = el.id || "todo-" + (i + 1);
    const section = el.closest("section");
    const where = section ? section.querySelector("h2").textContent : "Footer";
    const text = el.textContent.replace(/\s+/g, " ").trim().slice(0, 90);
    const li = document.createElement("li");
    li.innerHTML = `<a href="#${el.id}"><b>${where}:</b> ${text}</a>`;
    li.querySelector("a").addEventListener("click", () => {
      el.animate([{ outline: "4px solid #e0a800" }, { outline: "4px solid transparent" }], { duration: 1600 });
    });
    list.appendChild(li);
  });

  const panel = document.getElementById("todoPanel");
  document.getElementById("todoBtn").addEventListener("click", () => panel.classList.toggle("open"));
  document.getElementById("hideTodos").addEventListener("change", (e) =>
    document.body.classList.toggle("hide-todos", e.target.checked));
  if (!todos.length) panel.remove();
})();

// Lightbox for figures.
(function () {
  const box = document.getElementById("lightbox");
  const img = box.querySelector("img");
  document.querySelectorAll("figure img").forEach((el) =>
    el.addEventListener("click", () => { img.src = el.src; img.alt = el.alt; box.classList.add("open"); }));
  box.addEventListener("click", () => box.classList.remove("open"));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") box.classList.remove("open"); });
})();

// Highlight the current section in the nav; close mobile menu on click.
(function () {
  const nav = document.getElementById("nav");
  const links = [...nav.querySelectorAll("ul a")];
  links.forEach((a) => a.addEventListener("click", () => nav.classList.remove("open")));
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
      }
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  document.querySelectorAll("main section").forEach((s) => obs.observe(s));
})();
