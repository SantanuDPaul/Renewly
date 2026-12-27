document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById("service-search");

    if (!container) return;

    const input = container.querySelector('[name="service_name"]');
    const website = document.getElementById("id_website");
    const brandDomain = document.getElementById("id_brand_domain");

    const dropdown = document.getElementById("brand-search-dropdown");
    const loading = document.getElementById("brand-search-loading");
    const results = document.getElementById("brand-search-results");
    const message = document.getElementById("brand-search-message");
    const customButton = document.getElementById("brand-search-custom");
    const customLabel = document.getElementById("brand-search-custom-label");

    const searchUrl = container.dataset.searchUrl;

    let debounceTimer;
    let controller;

    function openDropdown() {
        dropdown.classList.remove("hidden");
    }

    function closeDropdown() {
        dropdown.classList.add("hidden");
        clearTimeout(debounceTimer);
        controller?.abort();
    }

    function showMessage(text) {
        message.textContent = text;
        message.classList.remove("hidden");
    }

    function resetResults() {
        results.replaceChildren();
        message.classList.add("hidden");
        loading.classList.add("hidden");
    }

    function selectBrand(brand) {
        input.value = brand.name;

        if (brandDomain) {
            brandDomain.value = brand.domain;
        }

        if (website) {
            website.value = `https://${brand.domain}`;
        }

        closeDropdown();
    }

    function renderResults(brands) {
        results.replaceChildren();

        if (!brands.length) {
            showMessage("No matching services found.");
            return;
        }

        brands.forEach((brand) => {
            const button = document.createElement("button");

            button.type = "button";
            button.className =
                "flex w-full cursor-pointer items-center gap-3 " +
                "border-0 bg-transparent p-3 text-left " +
                "hover:bg-slate-100 dark:hover:bg-slate-800";

            const logo = document.createElement("img");

            logo.src = brand.logo;
            logo.alt = "";
            logo.className =
                "h-10 w-10 shrink-0 rounded-lg object-contain";

            logo.addEventListener("error", () => {
                logo.style.visibility = "hidden";
            });

            const details = document.createElement("div");
            details.className = "min-w-0 flex-1";

            const name = document.createElement("div");
            name.className =
                "truncate text-sm font-medium " +
                "text-slate-900 dark:text-slate-100";
            name.textContent = brand.name;

            const domain = document.createElement("div");
            domain.className =
                "truncate text-xs text-slate-500 dark:text-slate-400";
            domain.textContent = brand.domain;

            details.append(name, domain);
            button.append(logo, details);

            button.addEventListener("click", () => {
                selectBrand(brand);
            });

            results.appendChild(button);
        });
    }

    async function searchBrands(query) {
        controller?.abort();

        const currentController = new AbortController();
        controller = currentController;

        resetResults();
        loading.classList.remove("hidden");

        try {
            const response = await fetch(
                `${searchUrl}?q=${encodeURIComponent(query)}`,
                {
                    signal: currentController.signal,
                    headers: {
                        Accept: "application/json",
                    },
                }
            );

            if (!response.ok) {
                throw new Error("Brand search failed.");
            }

            const data = await response.json();

            if (currentController.signal.aborted) return;

            renderResults(data.results || []);

        } catch (error) {
            if (error.name !== "AbortError") {
                showMessage(
                    "Brand search is unavailable. You can add a custom service."
                );
            }
        } finally {
            if (controller === currentController) {
                loading.classList.add("hidden");
            }
        }
    }

    input.addEventListener("input", () => {
        const query = input.value.trim();

        if (brandDomain) {
            brandDomain.value = "";
        }

        clearTimeout(debounceTimer);
        controller?.abort();
        resetResults();

        if (!query) {
            closeDropdown();
            return;
        }

        customLabel.textContent = `Use "${query}" as a custom service`;

        openDropdown();

        if (query.length < 2) return;

        debounceTimer = setTimeout(() => {
            searchBrands(query);
        }, 350);
    });

    customButton.addEventListener("click", () => {
        if (brandDomain) {
            brandDomain.value = "";
        }

        closeDropdown();
    });

    document.addEventListener("click", (event) => {
        if (!container.contains(event.target)) {
            closeDropdown();
        }
    });

    container.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeDropdown();
            input.focus();
        }
    });
});