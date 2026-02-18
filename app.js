const API_KEY = "33efef5a";
const API_BASE = "https://www.omdbapi.com/";

const categories = [
  { title: "Trending Now", query: "Marvel" },
  { title: "Action Hits", query: "Mission" },
  { title: "Sci-Fi Picks", query: "Star" },
  { title: "Comedy Night", query: "Comedy" },
  { title: "Award Winners", query: "Oscar" }
];

async function fetchBySearch(term) {
  const url = `${API_BASE}?apikey=${API_KEY}&s=${encodeURIComponent(term)}&type=movie`;
  const res = await fetch(url);
  const data = await res.json();
  return data.Response === "True" ? data.Search : [];
}

async function fetchById(imdbID) {
  const url = `${API_BASE}?apikey=${API_KEY}&i=${encodeURIComponent(imdbID)}&plot=full`;
  const res = await fetch(url);
  return res.json();
}

function pickHeroBackground(movie) {
  return movie.Poster && movie.Poster !== "N/A"
    ? movie.Poster
    : "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1600&q=70";
}

function renderCard(movie) {
  const article = document.createElement("article");
  article.className = "card";
  article.innerHTML = movie.Poster && movie.Poster !== "N/A"
    ? `<img src="${movie.Poster}" alt="${movie.Title}" />`
    : `<div class="card-fallback">${movie.Title}</div>`;
  return article;
}

function renderRows(rowData) {
  const rowsEl = document.getElementById("rows");
  rowsEl.innerHTML = "";

  rowData.forEach((row) => {
    const section = document.createElement("section");
    section.className = "row";

    const heading = document.createElement("h2");
    heading.textContent = row.title;

    const container = document.createElement("div");
    container.className = "row-container";

    const leftBtn = document.createElement("button");
    leftBtn.className = "scroll-btn left";
    leftBtn.textContent = "❮";

    const rightBtn = document.createElement("button");
    rightBtn.className = "scroll-btn right";
    rightBtn.textContent = "❯";

    const track = document.createElement("div");
    track.className = "row-track";

    row.movies.forEach((movie) => {
      track.appendChild(renderCard(movie));
    });

    leftBtn.onclick = () => track.scrollBy({ left: -600, behavior: "smooth" });
    rightBtn.onclick = () => track.scrollBy({ left: 600, behavior: "smooth" });

    container.append(leftBtn, track, rightBtn);
    section.append(heading, container);
    rowsEl.appendChild(section);
  });
}

function renderHero(movie) {
  document.getElementById("hero").style.backgroundImage = `url('${pickHeroBackground(movie)}')`;
  document.getElementById("hero-title").textContent = movie.Title;
  document.getElementById("hero-plot").textContent = movie.Plot;
  document.getElementById("hero-meta").textContent =
    [movie.Year, movie.Rated, movie.Runtime].filter(Boolean).join(" • ");
}

async function init() {
  const results = await Promise.all(categories.map(c => fetchBySearch(c.query)));
  const rowData = categories.map((c, i) => ({
    title: c.title,
    movies: results[i].slice(0, 12)
  }));

  renderRows(rowData);
  const heroMovie = await fetchById(rowData[0].movies[0].imdbID);
  renderHero(heroMovie);
}

init();
