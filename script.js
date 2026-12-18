const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.childNodes[0].textContent = isOpen ? "FECHAR " : "MENU ";
  });
  mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.childNodes[0].textContent = "MENU ";
  }));
}

fetch("data/content.json")
  .then(response => response.ok ? response.json() : null)
  .then(data => {
    const container = document.getElementById("postsList");
    if (!container || !data || !Array.isArray(data.posts)) return;
    const posts = data.posts.filter(post => post.published === true);
    if (!posts.length) return;
    container.replaceChildren();
    posts.sort((a,b) => (b.date || "").localeCompare(a.date || "")).forEach(post => {
      const article = document.createElement("article");
      article.className = "post-item";
      const date = document.createElement("span");
      date.className = "post-date";
      date.textContent = post.date || "";
      const title = document.createElement("h3");
      title.textContent = post.title || "Sem título";
      const excerpt = document.createElement("p");
      excerpt.textContent = post.excerpt || "";
      article.append(date, title, excerpt);
      container.append(article);
    });
  })
  .catch(() => {});
