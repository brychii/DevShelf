import "./style.css";

type Snippet = {
  id: string;
  title: string;
  description: string;
  language: string;
  tags: string[];
  code: string;
  updatedAt: string;
};

const STORAGE_KEY = "devshelf.snippets.v1";

const starterSnippets: Snippet[] = [
  {
    id: crypto.randomUUID(),
    title: "Fetch JSON with error handling",
    description: "A small fetch helper that checks the response before parsing JSON.",
    language: "TypeScript",
    tags: ["fetch", "api", "async"],
    code: `async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(\`Request failed: \${response.status}\`);
  }

  return response.json() as Promise<T>;
}`,
    updatedAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: "Remove duplicates from an array",
    description: "Keep the first occurrence of each value.",
    language: "JavaScript",
    tags: ["arrays", "utilities"],
    code: `const unique = <T>(items: T[]): T[] => [...new Set(items)];`,
    updatedAt: new Date().toISOString(),
  },
  {
    id: crypto.randomUUID(),
    title: "Center an element",
    description: "A reusable CSS grid centering pattern.",
    language: "CSS",
    tags: ["layout", "css"],
    code: `.center {
  display: grid;
  place-items: center;
}`,
    updatedAt: new Date().toISOString(),
  },
];

function loadSnippets(): Snippet[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return starterSnippets;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed as Snippet[] : starterSnippets;
  } catch {
    return starterSnippets;
  }
}

let snippets = loadSnippets();
let activeLanguage = "All";
let searchTerm = "";

function save(): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(snippets));
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;",
  })[char] ?? char);
}

function filteredSnippets(): Snippet[] {
  const query = searchTerm.trim().toLowerCase();
  return snippets.filter((snippet) => {
    const matchesLanguage = activeLanguage === "All" || snippet.language === activeLanguage;
    const haystack = [
      snippet.title, snippet.description, snippet.language,
      snippet.tags.join(" "), snippet.code,
    ].join(" ").toLowerCase();
    return matchesLanguage && (!query || haystack.includes(query));
  }).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

function render(): void {
  const languages = ["All", ...new Set(snippets.map((s) => s.language).sort())];
  const visible = filteredSnippets();
  const app = document.querySelector<HTMLDivElement>("#app");
  if (!app) return;

  app.innerHTML = `
    <main class="shell">
      <header class="topbar">
        <a class="brand" href="#" aria-label="DevShelf home">
          <span class="brand-mark">D</span>
          <span>devshelf</span>
        </a>
        <div class="top-actions">
          <button class="button button-quiet" id="import-button">Import JSON</button>
          <input id="import-input" type="file" accept="application/json,.json" hidden />
          <button class="button button-quiet" id="export-button">Export JSON</button>
          <button class="button button-primary" id="new-button">＋ New snippet</button>
        </div>
      </header>

      <section class="intro">
        <p class="eyebrow">YOUR PERSONAL DEVELOPER TOOLBOX</p>
        <h1>Keep the useful stuff.<br /><span>Lose the searching.</span></h1>
        <p class="intro-copy">A tidy home for the code, commands, and solutions you want to find again.</p>
      </section>

      <section class="library" aria-label="Snippet library">
        <div class="library-heading">
          <div>
            <h2>Your library <span class="count">${snippets.length}</span></h2>
            <p>Small solutions, ready when you need them.</p>
          </div>
          <label class="search">
            <span aria-hidden="true">⌕</span>
            <input id="search-input" type="search" placeholder="Search snippets..." value="${escapeHtml(searchTerm)}" />
            <kbd>⌘ K</kbd>
          </label>
        </div>

        <nav class="filters" aria-label="Filter by language">
          ${languages.map((language) => `
            <button class="filter ${activeLanguage === language ? "active" : ""}" data-language="${escapeHtml(language)}">
              ${escapeHtml(language)}
            </button>`).join("")}
        </nav>

        <div class="snippet-grid">
          ${visible.length ? visible.map((snippet) => `
            <article class="snippet-card">
              <div class="card-top">
                <span class="language">${escapeHtml(snippet.language)}</span>
                <button class="icon-button" data-edit="${snippet.id}" aria-label="Edit ${escapeHtml(snippet.title)}">···</button>
              </div>
              <h3>${escapeHtml(snippet.title)}</h3>
              <p class="description">${escapeHtml(snippet.description)}</p>
              <pre><code>${escapeHtml(snippet.code)}</code></pre>
              <div class="card-bottom">
                <div class="tags">${snippet.tags.map((tag) => `<span>#${escapeHtml(tag)}</span>`).join("")}</div>
                <button class="copy-button" data-copy="${snippet.id}">Copy code ↗</button>
              </div>
            </article>`).join("") : `
            <div class="empty-state">
              <div class="empty-icon">⌕</div>
              <h3>No snippets found</h3>
              <p>Try another search or add a new snippet to your library.</p>
            </div>`}
        </div>
      </section>

      <footer><span>DEV SHELF / 0.1.0</span><span>Stored locally in this browser</span></footer>
    </main>

    <dialog id="snippet-dialog">
      <form id="snippet-form" method="dialog">
        <div class="dialog-heading">
          <div><p class="eyebrow">SNIPPET EDITOR</p><h2 id="dialog-title">New snippet</h2></div>
          <button class="icon-button" type="button" id="close-dialog" aria-label="Close">×</button>
        </div>
        <input type="hidden" id="snippet-id" />
        <label>Title<input id="title-input" required maxlength="80" placeholder="e.g. Debounce a function" /></label>
        <label>Description<input id="description-input" maxlength="160" placeholder="What does this snippet do?" /></label>
        <div class="form-row">
          <label>Language
            <select id="language-input">
              ${["TypeScript", "JavaScript", "Python", "CSS", "HTML", "Bash", "SQL", "Other"].map((l) => `<option>${l}</option>`).join("")}
            </select>
          </label>
          <label>Tags<input id="tags-input" placeholder="arrays, utility, api" /></label>
        </div>
        <label>Code<textarea id="code-input" required rows="9" spellcheck="false" placeholder="Paste your code here..."></textarea></label>
        <div class="dialog-actions">
          <button class="button button-danger" type="button" id="delete-button" hidden>Delete</button>
          <span class="spacer"></span>
          <button class="button button-quiet" type="button" id="cancel-button">Cancel</button>
          <button class="button button-primary" type="submit">Save snippet</button>
        </div>
      </form>
    </dialog>
    <div class="toast" id="toast" role="status" aria-live="polite"></div>
  `;

  bindEvents();
}

function showToast(message: string): void {
  const toast = document.querySelector<HTMLDivElement>("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function openEditor(snippet?: Snippet): void {
  const dialog = document.querySelector<HTMLDialogElement>("#snippet-dialog")!;
  const form = document.querySelector<HTMLFormElement>("#snippet-form")!;
  form.reset();
  document.querySelector("#dialog-title")!.textContent = snippet ? "Edit snippet" : "New snippet";
  (document.querySelector<HTMLInputElement>("#snippet-id")!).value = snippet?.id ?? "";
  (document.querySelector<HTMLInputElement>("#title-input")!).value = snippet?.title ?? "";
  (document.querySelector<HTMLInputElement>("#description-input")!).value = snippet?.description ?? "";
  (document.querySelector<HTMLSelectElement>("#language-input")!).value = snippet?.language ?? "TypeScript";
  (document.querySelector<HTMLInputElement>("#tags-input")!).value = snippet?.tags.join(", ") ?? "";
  (document.querySelector<HTMLTextAreaElement>("#code-input")!).value = snippet?.code ?? "";
  (document.querySelector<HTMLButtonElement>("#delete-button")!).hidden = !snippet;
  dialog.showModal();
  document.querySelector<HTMLInputElement>("#title-input")!.focus();
}

function bindEvents(): void {
  document.querySelector("#new-button")?.addEventListener("click", () => openEditor());
  document.querySelector("#close-dialog")?.addEventListener("click", () => document.querySelector<HTMLDialogElement>("#snippet-dialog")!.close());
  document.querySelector("#cancel-button")?.addEventListener("click", () => document.querySelector<HTMLDialogElement>("#snippet-dialog")!.close());

  document.querySelector("#search-input")?.addEventListener("input", (event) => {
    searchTerm = (event.target as HTMLInputElement).value;
    const position = (event.target as HTMLInputElement).selectionStart;
    render();
    const input = document.querySelector<HTMLInputElement>("#search-input")!;
    input.focus();
    input.setSelectionRange(position, position);
  });

  document.querySelectorAll<HTMLButtonElement>("[data-language]").forEach((button) => {
    button.addEventListener("click", () => {
      activeLanguage = button.dataset.language ?? "All";
      render();
    });
  });

  document.querySelectorAll<HTMLButtonElement>("[data-edit]").forEach((button) => {
    button.addEventListener("click", () => {
      const snippet = snippets.find((s) => s.id === button.dataset.edit);
      if (snippet) openEditor(snippet);
    });
  });

  document.querySelectorAll<HTMLButtonElement>("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const snippet = snippets.find((s) => s.id === button.dataset.copy);
      if (!snippet) return;
      try {
        await navigator.clipboard.writeText(snippet.code);
        showToast("Code copied to clipboard");
      } catch {
        showToast("Clipboard access was blocked by your browser");
      }
    });
  });

  document.querySelector<HTMLFormElement>("#snippet-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const id = (document.querySelector<HTMLInputElement>("#snippet-id")!).value;
    const existing = snippets.find((s) => s.id === id);
    const snippet: Snippet = {
      id: id || crypto.randomUUID(),
      title: (document.querySelector<HTMLInputElement>("#title-input")!).value.trim(),
      description: (document.querySelector<HTMLInputElement>("#description-input")!).value.trim(),
      language: (document.querySelector<HTMLSelectElement>("#language-input")!).value,
      tags: (document.querySelector<HTMLInputElement>("#tags-input")!).value.split(",").map((tag) => tag.trim()).filter(Boolean),
      code: (document.querySelector<HTMLTextAreaElement>("#code-input")!).value,
      updatedAt: new Date().toISOString(),
    };
    snippets = existing ? snippets.map((s) => s.id === id ? snippet : s) : [snippet, ...snippets];
    save();
    document.querySelector<HTMLDialogElement>("#snippet-dialog")!.close();
    render();
    showToast(existing ? "Snippet updated" : "Snippet saved");
  });

  document.querySelector("#delete-button")?.addEventListener("click", () => {
    const id = (document.querySelector<HTMLInputElement>("#snippet-id")!).value;
    if (!id || !window.confirm("Delete this snippet?")) return;
    snippets = snippets.filter((s) => s.id !== id);
    save();
    document.querySelector<HTMLDialogElement>("#snippet-dialog")!.close();
    render();
    showToast("Snippet deleted");
  });

  document.querySelector("#import-button")?.addEventListener("click", () => {
    document.querySelector<HTMLInputElement>("#import-input")?.click();
  });

  document.querySelector<HTMLInputElement>("#import-input")?.addEventListener("change", async (event) => {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!Array.isArray(parsed) || !parsed.every((item): item is Snippet =>
        typeof item === "object" && item !== null &&
        typeof item.id === "string" &&
        typeof item.title === "string" &&
        typeof item.description === "string" &&
        typeof item.language === "string" &&
        Array.isArray(item.tags) && item.tags.every((tag: unknown) => typeof tag === "string") &&
        typeof item.code === "string" &&
        typeof item.updatedAt === "string"
      )) {
        throw new Error("invalid format");
      }

      if (!window.confirm(`Import ${parsed.length} snippets? This will replace your current library.`)) return;
      snippets = parsed;
      save();
      render();
      showToast(`Imported ${snippets.length} snippets`);
    } catch {
      showToast("Invalid backup file. Your library was not changed.");
    } finally {
      input.value = "";
    }
  });

  document.querySelector("#export-button")?.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(snippets, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "devshelf-backup.json";
    anchor.click();
    URL.revokeObjectURL(url);
    showToast("Library exported");
  });

}

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    document.querySelector<HTMLInputElement>("#search-input")?.focus();
  }
});

render();
