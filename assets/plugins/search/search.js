summaryInclude = 100;
var fuseOptions = {
  isCaseSensitive: false,
  includeScore: false,
  shouldSort: true,
  includeMatches: true,
  findAllMatches: false,
  minMatchCharLength: 2,
  location: 0,
  threshold: 0.45,
  distance: 100,
  useExtendedSearch: false,
  ignoreLocation: false,
  ignoreFieldNorm: false,
  keys: [
    { name: "title", weight: 0.8 },
    { name: "tags", weight: 0.5 },
    { name: "categories", weight: 0.5 },
    { name: "contents", weight: 0.3 }
  ]
};

document.addEventListener('DOMContentLoaded', function () {
  var searchQuery = param("s");
  var termEl = document.getElementById("search-term-display");
  var pageInput = document.getElementById("page-search-input");
  if (termEl) termEl.textContent = searchQuery ? searchQuery : "all guides";
  if (pageInput && searchQuery) pageInput.value = searchQuery;

  if (searchQuery && typeof indexURL !== "undefined") {
    executeSearch(searchQuery);
  }
});

function executeSearch(searchQuery) {
  fetch(indexURL)
    .then(function (res) { return res.json(); })
    .then(function (pages) {
      var fuse = new Fuse(pages, fuseOptions);
      var result = fuse.search(searchQuery);
      var container = document.getElementById('search-results');
      if (!container) return;

      if (result.length > 0) {
        populateResults(result, container);
      } else {
        var imgHtml = (typeof searchNotFoundImage !== "undefined" && searchNotFoundImage)
          ? '<img class="img-fluid mb-4" src="' + searchNotFoundImage + '" alt="No results found" width="180">'
          : '';
        container.innerHTML = '<div class="col-12 text-center py-5">' + imgHtml + '<h2 class="h4">No matching room guides found</h2><p class="text-muted">Try searching for "living room", "lighting", "storage", or "sustainable".</p></div>';
      }
    });
}

function populateResults(result, container) {
  var templateEl = document.getElementById('search-result-template');
  if (!templateEl) return;
  var templateDefinition = templateEl.innerHTML;

  result.forEach(function (value, key) {
    var contents = value.item.contents || "";
    var snippet = contents.substring(0, summaryInclude * 2) + "...";

    var output = render(templateDefinition, {
      key: key,
      title: escapeHtml(value.item.title),
      image: value.item.image || "",
      date: value.item.date || "",
      link: value.item.permalink,
      tags: Array.isArray(value.item.tags) ? value.item.tags.join(", ") : (value.item.tags || ""),
      categories: value.item.categories || "",
      snippet: escapeHtml(snippet)
    });
    container.insertAdjacentHTML('beforeend', output);
  });
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function param(name) {
  var q = new URLSearchParams(window.location.search);
  return q.get(name) || "";
}

function render(templateString, data) {
  var conditionalPattern = /\$\{\s*isset ([a-zA-Z]*)\s*\}([\s\S]*?)\$\{\s*end\s*\}/g;
  templateString = templateString.replace(conditionalPattern, function (_, key, inner) {
    return data[key] ? inner : "";
  });
  for (var key in data) {
    var re = new RegExp('\\$\\{\\s*' + key + '\\s*\\}', 'g');
    templateString = templateString.replace(re, data[key]);
  }
  return templateString;
}
