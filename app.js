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
  if (movie.Poster && movie.Poster !== "N/A") {
    return movie.Poster;
  }
  return "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1600&q=70";
}

function renderCard(movie) {
  const article = document.createElement("article");
  article.className = "card";

  if (movie.Poster && movie.Poster !== "N/A") {
    article.innerHTML = `<img src="${movie.Poster}" alt="${movie.Title}" loading="lazy" />`;
  } else {
    article.innerHTML = `<div class="card-fallback">${movie.Title}</div>`;
  }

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

    const track = document.createElement("div");
    track.className = "row-track";

    row.movies.forEach((movie) => {
      track.appendChild(renderCard(movie));
    });

    section.append(heading, track);
    rowsEl.appendChild(section);
  });
}

function renderHero(movie) {
  const hero = document.getElementById("hero");
  const title = document.getElementById("hero-title");
  const plot = document.getElementById("hero-plot");
  const meta = document.getElementById("hero-meta");

  hero.style.backgroundImage = `url('${pickHeroBackground(movie)}')`;
  title.textContent = movie.Title || "Featured Movie";
  plot.textContent = movie.Plot && movie.Plot !== "N/A" ? movie.Plot : "Discover top movies from the OMDb catalog.";

  const bits = [movie.Year, movie.Rated, movie.Runtime].filter(Boolean).join(" • ");
  meta.textContent = bits;
}

async function init() {
  try {
    const listResults = await Promise.all(categories.map((cat) => fetchBySearch(cat.query)));

    const rowData = categories.map((cat, idx) => ({
      title: cat.title,
      movies: listResults[idx].slice(0, 12)
    }));

    renderRows(rowData);

    const firstMovie = rowData[0]?.movies?.[0];
    if (firstMovie?.imdbID) {
      const heroMovie = await fetchById(firstMovie.imdbID);
      renderHero(heroMovie);
    }
  } catch (err) {
    document.getElementById("hero-title").textContent = "Unable to load movies";
    document.getElementById("hero-plot").textContent = "Please check your internet connection or OMDb availability.";
  }
}

init();
