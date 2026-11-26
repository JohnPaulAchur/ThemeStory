
(function () {
    "use strict";

    function initStoryHeader() {
        const header = document.querySelector("[data-story-header]");

        if (!header || header.dataset.headerInitialized === "true") {
            return;
        }

        header.dataset.headerInitialized = "true";



/* =====================================================
   MOBILE DYNAMIC NAVIGATION TOGGLE
===================================================== */

const mobileMenuToggle = header.querySelector(
    "[data-site-menu-toggle]"
);

const mobileSiteNavigation = header.querySelector(
    "#ts-site-navigation"
);

if (mobileMenuToggle && mobileSiteNavigation) {

    function closeMobileSiteNavigation() {

        mobileSiteNavigation.classList.remove(
            "is-mobile-open"
        );

        mobileMenuToggle.setAttribute(
            "aria-expanded",
            "false"
        );

        mobileMenuToggle.setAttribute(
            "aria-label",
            "Open website menu"
        );

        const icon = mobileMenuToggle.querySelector("i");

        if (icon) {
            icon.classList.remove("bi-x-lg");
            icon.classList.add("bi-list");
        }

        // Close all nested dropdowns
        mobileSiteNavigation
            .querySelectorAll(".ts-site-nav-item.is-mobile-open")
            .forEach(item => {
                item.classList.remove("is-mobile-open");
            });
    }

    function openMobileSiteNavigation() {

        mobileSiteNavigation.classList.add(
            "is-mobile-open"
        );

        mobileMenuToggle.setAttribute(
            "aria-expanded",
            "true"
        );

        mobileMenuToggle.setAttribute(
            "aria-label",
            "Close website menu"
        );

        const icon = mobileMenuToggle.querySelector("i");

        if (icon) {
            icon.classList.remove("bi-list");
            icon.classList.add("bi-x-lg");
        }
    }

    mobileMenuToggle.addEventListener("click", function () {

        const isOpen = mobileSiteNavigation.classList.contains(
            "is-mobile-open"
        );

        if (isOpen) {
            closeMobileSiteNavigation();
        } else {
            openMobileSiteNavigation();
        }

    });

    // Expand nested menu items on mobile
    mobileSiteNavigation.addEventListener("click", function(event) {

        if (window.innerWidth > 650) return;

        const link = event.target.closest(
            ".ts-site-nav-item.has-children > .ts-site-nav-link"
        );

        if (!link) return;

        event.preventDefault();

        const item = link.parentElement;

        const isOpen = item.classList.contains(
            "is-mobile-open"
        );

        // Close sibling dropdowns
        const siblings = Array.from(
            item.parentElement.children
        );

        siblings.forEach(sibling => {
            if (sibling !== item) {
                sibling.classList.remove("is-mobile-open");
            }
        });

        item.classList.toggle("is-mobile-open", !isOpen);

    });

    // Close when a normal navigation link is selected
    mobileSiteNavigation.addEventListener("click", function(event) {

        const link = event.target.closest(
            ".ts-site-nav-item:not(.has-children) > .ts-site-nav-link"
        );

        if (!link || window.innerWidth > 650) return;

        closeMobileSiteNavigation();

    });

    // Close on outside click
    document.addEventListener("click", function(event) {

        if (
            !header.contains(event.target) &&
            mobileSiteNavigation.classList.contains("is-mobile-open")
        ) {
            closeMobileSiteNavigation();
        }

    });

    // Close with Escape
    header.addEventListener("keydown", function(event) {

        if (event.key === "Escape") {
            closeMobileSiteNavigation();
            mobileMenuToggle.focus();
        }

    });

    // Reset mobile menu when returning to desktop
    window.addEventListener("resize", function() {

        if (window.innerWidth > 650) {
            closeMobileSiteNavigation();
        }

    });

}


        /* =====================================================
           CONFIGURATION
           ===================================================== */

        const categoriesEndpoint = header.dataset.categoriesEndpoint;
        const postsEndpoint = header.dataset.postsEndpoint;
        const storiesUrl = header.dataset.storiesUrl;
        const blogDetailsUrl = header.dataset.blogDetailsUrl;



        /* =====================================================
   LIFETECH OCMS — ROLE-BASED WEBSITE NAVIGATION
   ===================================================== */

// const TS_MENU_CONFIG = window.ThemeStoryConfig || {};
const TS_MENU_CONFIG = window.ThemeStoryConfig || {};

const SITE_BASE = String(
    TS_MENU_CONFIG.siteBase || ""
).replace(/\/?$/, "/");

const TS_MENU_API_BASE = String(
    TS_MENU_CONFIG.backendBaseUrl || ""
).replace(/\/+$/, "");

const TS_MENU_SITE_HOST = (() => {
    const configuredHost = String(
        TS_MENU_CONFIG.siteHostAddress || ""
    ).trim();



    try {
        return new URL(
            configuredHost || SITE_BASE,
            window.location.origin
        ).href.replace(/\/+$/, "");
    } catch (error) {
        console.error(
            "ThemeStory: Invalid site host address:",
            configuredHost
        );

        return window.location.origin;
    }
})();

const TS_MENU_TOKEN = TS_MENU_CONFIG.tokenName
    ? localStorage.getItem(TS_MENU_CONFIG.tokenName) || ""
    : "";


/* -----------------------------------------------------
   LOAD PERMITTED NAVIGATION MENUS
   ----------------------------------------------------- */

async function loadNavigationMenus(token = "") {

    if (!TS_MENU_API_BASE) {
        throw new Error(
            "LifeTech backend API address is missing."
        );
    }

    const headers = {
        Accept: "application/json"
    };

    if (token) {
        headers.Authorization = "Bearer " + token;
    }

    const url = new URL(
        TS_MENU_API_BASE + "/menus/is-navigation"
    );

    const response = await fetch(url.href, {
        method: "GET",
        headers
    });

    if (!response.ok) {
        throw new Error(
            "Navigation request failed: HTTP " +
            response.status
        );
    }

    const result = await response.json();

    if (Number(result.responseCategory) !== 200) {
        throw new Error(
            result.responseResult ||
            "Unable to load navigation menus."
        );
    }

    if (!Array.isArray(result.responseData)) {
        throw new Error(
            "Invalid navigation menu response."
        );
    }

    return result.responseData;
}


/* -----------------------------------------------------
   BUILD MENU URLS
   ----------------------------------------------------- */

function getSiteMenuUrl(item) {

    const route = String(
        item.routePath || ""
    ).trim();

    if (!route || route === "#") {
        return "#";
    }

    let url;

    try {

        if (Number(item.isExternal) === 1) {

            url = new URL(route);

        } else {

            const base = TS_MENU_SITE_HOST + "/";

            url = new URL(
                route.replace(/^\/+/, ""),
                base
            );
        }

        if (!["http:", "https:"].includes(url.protocol)) {
            throw new Error(
                "Unsupported navigation URL protocol."
            );
        }

        return url.href;

    } catch (error) {

        console.error(
            "ThemeStory: Could not build menu URL:",
            {
                menuName: item.menuName,
                routePath: item.routePath,
                isExternal: item.isExternal,
                siteHostAddress: TS_MENU_SITE_HOST,
                error: error
            }
        );

        return "#";
    }
}


/* -----------------------------------------------------
   RECURSIVE MENU RENDERING
   ----------------------------------------------------- */

function buildSiteMenuList(items) {

    const list = document.createElement("ul");

    list.className = "ts-site-nav-list";

    items.forEach(function (item) {

        const listItem = document.createElement("li");

        listItem.className = "ts-site-nav-item";

        const link = document.createElement("a");

        link.className = "ts-site-nav-link";

        link.textContent = item.menuName || "";

        link.href = getSiteMenuUrl(item);

        const target = item.target || "self";

        link.target = target === "self"
            ? "_self"
            : target;

        if (link.target === "_blank") {
            link.rel = "noopener noreferrer";
        }

        listItem.appendChild(link);

        if (
            Array.isArray(item.children) &&
            item.children.length
        ) {

            listItem.classList.add("has-children");

            listItem.appendChild(
                buildSiteMenuList(item.children)
            );
        }

        list.appendChild(listItem);
    });

    return list;
}


/* -----------------------------------------------------
   RENDER THE NAVIGATION
   ----------------------------------------------------- */

function renderSiteNavigation(menus) {

    const nav = header.querySelector(
        "#ts-site-navigation"
    );

    if (!nav) return;

    nav.replaceChildren();

    if (!menus.length) {

        nav.hidden = true;

        return;
    }

    nav.hidden = false;

    nav.appendChild(
        buildSiteMenuList(menus)
    );
}


/* =====================================================
   FLOATING NAVIGATION DROPDOWNS
   ===================================================== */

function initialiseFloatingSiteDropdowns() {

    const nav = header.querySelector(
        "#ts-site-navigation"
    );

    if (!nav) return;

    let activeDropdown = null;
    let closeTimer = null;


    function closeFloatingDropdown() {

        if (!activeDropdown) return;

        const state = activeDropdown;
        const dropdown = state.dropdown;

        dropdown.classList.remove(
            "ts-floating-dropdown"
        );

        dropdown.style.removeProperty("position");
        dropdown.style.removeProperty("top");
        dropdown.style.removeProperty("left");
        dropdown.style.removeProperty("right");
        dropdown.style.removeProperty("z-index");
        dropdown.style.removeProperty("margin-top");

        if (
            state.placeholder &&
            state.placeholder.parentNode
        ) {

            state.placeholder.parentNode.insertBefore(
                dropdown,
                state.placeholder
            );

            state.placeholder.remove();
        }

        activeDropdown = null;
    }


    function openFloatingDropdown(
        item,
        dropdown,
        link
    ) {

        clearTimeout(closeTimer);

        if (
            activeDropdown &&
            activeDropdown.dropdown !== dropdown
        ) {
            closeFloatingDropdown();
        }

        const rect = link.getBoundingClientRect();

        const isDesktop = window.innerWidth > 1000;

        let placeholder = null;

        if (isDesktop) {

            if (
                !activeDropdown ||
                activeDropdown.dropdown !== dropdown
            ) {

                placeholder = document.createComment(
                    "dropdown"
                );

                dropdown.parentNode.insertBefore(
                    placeholder,
                    dropdown
                );

                document.body.appendChild(dropdown);

            } else {

                placeholder =
                    activeDropdown.placeholder;
            }

            dropdown.classList.add(
                "ts-floating-dropdown"
            );
        }

        dropdown.style.position = "fixed";
        dropdown.style.top = rect.bottom + "px";
        dropdown.style.left = rect.left + "px";
        dropdown.style.right = "auto";
        dropdown.style.marginTop = "0";
        dropdown.style.zIndex = "999999";

        activeDropdown = {
            item: item,
            dropdown: dropdown,
            placeholder: placeholder
        };
    }


    function scheduleClose() {

        clearTimeout(closeTimer);

        closeTimer = setTimeout(function () {

            if (
                activeDropdown &&
                !activeDropdown.dropdown.matches(":hover") &&
                !activeDropdown.item.matches(":hover")
            ) {
                closeFloatingDropdown();
            }

        }, 180);
    }


    nav.querySelectorAll(
        ".ts-site-nav-item.has-children"
    ).forEach(function (item) {

        const link = item.querySelector(
            ":scope > .ts-site-nav-link"
        );

        const dropdown = item.querySelector(
            ":scope > .ts-site-nav-list"
        );

        if (!link || !dropdown) return;

        if (
            item.dataset.floatingDropdownReady === "true"
        ) {
            return;
        }

        item.dataset.floatingDropdownReady = "true";

        item.addEventListener("mouseenter", function () {

            openFloatingDropdown(
                item,
                dropdown,
                link
            );

        });

        item.addEventListener(
            "mouseleave",
            scheduleClose
        );

        dropdown.addEventListener(
            "mouseenter",
            function () {
                clearTimeout(closeTimer);
            }
        );

        dropdown.addEventListener(
            "mouseleave",
            scheduleClose
        );

    });


    window.addEventListener(
        "scroll",
        closeFloatingDropdown,
        true
    );

    window.addEventListener(
        "resize",
        function () {

            clearTimeout(closeTimer);

            closeFloatingDropdown();

        }
    );
}


/* -----------------------------------------------------
   INITIALIZE SYSTEM NAVIGATION
   ----------------------------------------------------- */

async function initialiseSiteNavigation() {

    const nav = header.querySelector(
        "#ts-site-navigation"
    );

    if (!nav) return;

    try {

        const menus = await loadNavigationMenus(
            TS_MENU_TOKEN
        );

        renderSiteNavigation(menus);

        initialiseFloatingSiteDropdowns();

    } catch (error) {

        console.error(
            "ThemeStory website navigation error:",
            error
        );

        nav.replaceChildren();

        nav.hidden = true;
    }
}

initialiseSiteNavigation();

        

        /* =====================================================
        DYNAMIC STORY HIGHLIGHTS
        ===================================================== */

        async function loadStoryHighlights() {
            const ticker = document.querySelector("[data-story-ticker]");
            const track = ticker?.querySelector("[data-story-highlight-track]");

            if (!ticker || !track || !postsEndpoint || !blogDetailsUrl) {
                return;
            }

            try {
                const url = new URL(postsEndpoint, window.location.href);

                url.searchParams.set("page", "1");
                url.searchParams.set("limit", "10");
                url.searchParams.set("category", "0");
                url.searchParams.set("sort", "latest");

                const response = await fetch(url.href, {
                    method: "GET",
                    credentials: "same-origin",
                    headers: {
                        Accept: "application/json"
                    }
                });

                if (!response.ok) {
                    throw new Error("Unable to load story highlights.");
                }

                const payload = await response.json();

                if (
                    payload.responseCategory !== undefined &&
                    Number(payload.responseCategory) !== 200
                ) {
                    throw new Error("The stories API returned an error.");
                }

                const data = payload.responseData;

                const posts = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.data)
                        ? data.data
                        : Array.isArray(data?.posts)
                            ? data.posts
                            : [];

                const stories = posts.filter(post => post.slug);

                if (!stories.length) {
                    return;
                }

                function createStoryGroup() {
                    const group = document.createElement("div");
                    group.className = "story-ticker__group";

                    stories.forEach((post, index) => {
                        const link = document.createElement("a");

                        link.href = makeUrl(blogDetailsUrl, {
                            slug: post.slug
                        });

                        link.textContent = String(
                            post.title || post.postTitle || "Untitled story"
                        );

                        link.className = "story-ticker__story-link";

                        group.appendChild(link);

                        const dot = document.createElement("span");
                        dot.className = "story-ticker__dot";
                        dot.textContent = "●";
                        dot.setAttribute("aria-hidden", "true");

                        group.appendChild(dot);
                    });

                    return group;
                }

                track.replaceChildren(
                    createStoryGroup(),
                    createStoryGroup()
                );

                track.children[1].setAttribute("aria-hidden", "true");
            } catch (error) {
                console.error(
                    "ThemeStory: unable to load story highlights.",
                    error
                );

                // Preserve the existing ticker if the request fails.
            }
        }



        const categoryList = header.querySelector("[data-category-list]");
        const categoryTemplate = header.querySelector("[data-category-template]");

        const postCache = new Map();

        let categoryCloseTimer = null;
        let activeCategoryItem = null;

        /* =====================================================
           GENERAL HELPERS
           ===================================================== */

        function makeUrl(base, params) {
            const url = new URL(base, window.location.href);

            Object.entries(params).forEach(([key, value]) => {
                url.searchParams.set(key, String(value));
            });

            return url.href;
        }

        function createStatus(message) {
            const element = document.createElement("span");
            element.className = "story-dropdown__status";
            element.textContent = message;
            return element;
        }

        function createSvgIcon(pathData) {
            const svg = document.createElementNS(
                "http://www.w3.org/2000/svg",
                "svg"
            );

            svg.setAttribute("viewBox", "0 0 24 24");
            svg.setAttribute("fill", "none");
            svg.setAttribute("aria-hidden", "true");

            const path = document.createElementNS(
                "http://www.w3.org/2000/svg",
                "path"
            );

            path.setAttribute("d", pathData);
            path.setAttribute("stroke", "currentColor");
            path.setAttribute("stroke-width", "1.8");
            path.setAttribute("stroke-linecap", "round");
            path.setAttribute("stroke-linejoin", "round");

            svg.appendChild(path);

            return svg;
        }

        function getCategoryId(category) {
            return category.ltId ?? category.id ?? category.categoryId ?? null;
        }

        function getCategoryName(category) {
            return String(
                category.title ||
                category.categoryName ||
                category.name ||
                "Untitled category"
            );
        }

        /* =====================================================
           TOP-LEVEL NAVIGATION DROPDOWNS
           ===================================================== */

        const dropdowns = Array.from(
            header.querySelectorAll("[data-dropdown]")
        );

        function closeCategoryMenus(scope) {
            const root = scope || header;

            root.querySelectorAll("[data-category-posts]").forEach((panel) => {
                panel.hidden = true;
            });

            root.querySelectorAll("[data-category-toggle]").forEach((button) => {
                button.setAttribute("aria-expanded", "false");
            });

            root.querySelectorAll(".story-category-item.opens-left").forEach(
                (item) => item.classList.remove("opens-left")
            );

            if (
                activeCategoryItem &&
                (!scope || scope.contains(activeCategoryItem))
            ) {
                activeCategoryItem = null;
            }

            window.clearTimeout(categoryCloseTimer);
        }

        function closeDropdown(dropdown) {
            if (!dropdown) return;

            window.clearTimeout(dropdown._closeTimer);

            const trigger = dropdown.querySelector("[data-dropdown-trigger]");
            const panel = dropdown.querySelector("[data-dropdown-panel]");

            dropdown.classList.remove("is-open");

            if (trigger) {
                trigger.setAttribute("aria-expanded", "false");
            }

            if (panel) {
                panel.hidden = true;
                closeCategoryMenus(panel);
            }
        }

        function openDropdown(dropdown) {
            if (!dropdown) return;

            window.clearTimeout(dropdown._closeTimer);

            dropdowns.forEach((otherDropdown) => {
                if (otherDropdown !== dropdown) {
                    closeDropdown(otherDropdown);
                }
            });

            const trigger = dropdown.querySelector("[data-dropdown-trigger]");
            const panel = dropdown.querySelector("[data-dropdown-panel]");

            dropdown.classList.add("is-open");

            if (trigger) {
                trigger.setAttribute("aria-expanded", "true");
            }

            if (panel) {
                panel.hidden = false;
            }
        }

        const desktopHover = window.matchMedia(
            "(hover: hover) and (pointer: fine) and (min-width: 768px)"
        );

        dropdowns.forEach((dropdown) => {
            const trigger = dropdown.querySelector("[data-dropdown-trigger]");
            const panel = dropdown.querySelector("[data-dropdown-panel]");

            if (!trigger || !panel) return;

            dropdown.addEventListener("pointerenter", (event) => {
                if (desktopHover.matches && event.pointerType !== "touch") {
                    openDropdown(dropdown);
                }
            });

            dropdown.addEventListener("pointerleave", (event) => {
                if (!desktopHover.matches || event.pointerType === "touch") {
                    return;
                }

                window.clearTimeout(dropdown._closeTimer);

                dropdown._closeTimer = window.setTimeout(() => {
                    if (!dropdown.matches(":hover")) {
                        closeDropdown(dropdown);
                    }
                }, 180);
            });

            dropdown.addEventListener("pointerenter", () => {
                window.clearTimeout(dropdown._closeTimer);
            });

            trigger.addEventListener("click", (event) => {
                const isOpen = dropdown.classList.contains("is-open");

                if (!isOpen) {
                    event.preventDefault();
                    event.stopPropagation();
                    openDropdown(dropdown);
                } else if (trigger.tagName.toLowerCase() !== "a") {
                    event.preventDefault();
                    event.stopPropagation();
                    closeDropdown(dropdown);
                }
            });

            dropdown.addEventListener("keydown", (event) => {
                if (event.key === "Escape") {
                    closeDropdown(dropdown);
                    trigger.focus();
                }
            });
        });

        document.addEventListener("click", (event) => {
            if (!header.contains(event.target)) {
                dropdowns.forEach(closeDropdown);
            }
        });

        window.addEventListener("resize", () => {
            if (!desktopHover.matches) {
                header.querySelectorAll(".story-category-item").forEach((item) => {
                    const panel = item.querySelector("[data-category-posts]");
                    const toggle = item.querySelector("[data-category-toggle]");

                    if (panel) panel.hidden = true;

                    if (toggle) {
                        toggle.setAttribute("aria-expanded", "false");
                    }

                    item.classList.remove("opens-left");
                });

                activeCategoryItem = null;
            }
        });

        /* =====================================================
           CATEGORY POST SUBMENUS
           ===================================================== */

        function closeOtherCategoryMenus(currentItem) {
            window.clearTimeout(categoryCloseTimer);

            header.querySelectorAll(".story-category-item").forEach((item) => {
                if (item === currentItem) return;

                const panel = item.querySelector("[data-category-posts]");
                const toggle = item.querySelector("[data-category-toggle]");

                if (panel) panel.hidden = true;

                if (toggle) {
                    toggle.setAttribute("aria-expanded", "false");
                }

                item.classList.remove("opens-left");
            });

            activeCategoryItem = currentItem;
        }

        function openCategoryPosts(item, panel, toggle) {
            window.clearTimeout(categoryCloseTimer);

            closeOtherCategoryMenus(item);

            item.classList.remove("opens-left");

            if (window.innerWidth > 767) {
                const rect = item.getBoundingClientRect();
                const panelWidth = 350;
                const roomRight = window.innerWidth - rect.right;
                const roomLeft = rect.left;

                if (roomRight < panelWidth + 24 && roomLeft > roomRight) {
                    item.classList.add("opens-left");
                }
            }

            panel.hidden = false;

            if (toggle) {
                toggle.setAttribute("aria-expanded", "true");
            }
        }

        function scheduleCategoryClose(item, panel, toggle) {
            window.clearTimeout(categoryCloseTimer);

            categoryCloseTimer = window.setTimeout(() => {
                if (
                    item.matches(":hover") ||
                    item.contains(document.activeElement)
                ) {
                    return;
                }

                panel.hidden = true;

                if (toggle) {
                    toggle.setAttribute("aria-expanded", "false");
                }

                item.classList.remove("opens-left");

                if (activeCategoryItem === item) {
                    activeCategoryItem = null;
                }
            }, 250);
        }

        /* =====================================================
           POST MENU RENDERING
           ===================================================== */

        function renderPosts(posts, postList) {
            postList.replaceChildren();

            if (!posts.length) {
                postList.appendChild(
                    createStatus("No posts in this category yet.")
                );

                postList.dataset.loaded = "true";
                return;
            }

            posts.slice(0, 10).forEach((post) => {
                const slug = post.slug;

                if (!slug) return;

                const title = String(
                    post.title ||
                    post.postTitle ||
                    "Untitled story"
                );

                const link = document.createElement("a");
                link.className = "story-post-link";
                link.href = makeUrl(blogDetailsUrl, { slug });

                const icon = document.createElement("span");
                icon.className = "story-post-link__icon";
                icon.appendChild(createSvgIcon("M7 17 17 7M7 7h10v10"));

                const titleElement = document.createElement("span");
                titleElement.className = "story-post-link__title";
                titleElement.textContent = title;

                link.append(icon, titleElement);
                postList.appendChild(link);
            });

            if (!postList.querySelector(".story-post-link")) {
                postList.appendChild(
                    createStatus("No posts in this category yet.")
                );
            }

            postList.dataset.loaded = "true";
        }

        async function loadPosts(categoryId, panel) {
            const postList = panel.querySelector("[data-post-list]");

            if (!postList || !postsEndpoint) return;
            if (postList.dataset.loaded === "true") return;

            const cacheKey = String(categoryId);

            postList.replaceChildren();
            postList.appendChild(createStatus("Loading stories…"));

            try {
                let postsPromise = postCache.get(cacheKey);

                if (!postsPromise) {
                    const url = new URL(postsEndpoint, window.location.href);

                    url.searchParams.set("page", "1");
                    url.searchParams.set("limit", "10");
                    url.searchParams.set("category", cacheKey);
                    url.searchParams.set("sort", "latest");

                    postsPromise = fetch(url.href, {
                        method: "GET",
                        credentials: "same-origin",
                        headers: {
                            Accept: "application/json"
                        }
                    }).then(async (response) => {
                        if (!response.ok) {
                            throw new Error(
                                "The category posts request failed."
                            );
                        }

                        const payload = await response.json();

                        if (
                            payload.responseCategory !== undefined &&
                            Number(payload.responseCategory) !== 200
                        ) {
                            throw new Error(
                                "The posts API returned an error."
                            );
                        }

                        const data = payload.responseData;

                        if (Array.isArray(data)) return data.slice(0, 10);
                        if (Array.isArray(data?.data)) return data.data.slice(0, 10);
                        if (Array.isArray(data?.posts)) return data.posts.slice(0, 10);

                        return [];
                    });

                    postCache.set(cacheKey, postsPromise);
                }

                const posts = await postsPromise;

                if (!panel.isConnected) return;

                renderPosts(posts, postList);
            } catch (error) {
                console.error(
                    "ThemeStory: unable to load category posts.",
                    error
                );

                postCache.delete(cacheKey);
                postList.replaceChildren();

                postList.appendChild(
                    createStatus("Stories could not be loaded.")
                );

                const retry = document.createElement("button");
                retry.type = "button";
                retry.className = "story-post-link";
                retry.textContent = "Try again";

                retry.addEventListener("click", () => {
                    postList.dataset.loaded = "false";
                    loadPosts(categoryId, panel);
                });

                postList.appendChild(retry);
            }
        }

        /* =====================================================
           CATEGORY MENU RENDERING
           ===================================================== */

        function showCategoryStatus(message) {
            if (!categoryList) return;

            categoryList.replaceChildren();
            categoryList.appendChild(createStatus(message));
        }

        function renderCategories(categories) {
            if (!categoryList || !categoryTemplate) return;

            categoryList.replaceChildren();

            if (!categories.length) {
                showCategoryStatus("No categories available.");
                return;
            }

            categories.forEach((category) => {
                const categoryId = getCategoryId(category);

                if (categoryId === null || categoryId === undefined) return;

                const fragment = categoryTemplate.content.cloneNode(true);

                const item = fragment.querySelector(".story-category-item");
                const categoryLink = fragment.querySelector(".story-category-link");
                const categoryNameElement = fragment.querySelector("[data-category-name]");
                const toggle = fragment.querySelector("[data-category-toggle]");
                const panel = fragment.querySelector("[data-category-posts]");
                const postList = fragment.querySelector("[data-post-list]");
                const heading = fragment.querySelector("[data-posts-heading]");

                if (!item || !categoryLink || !categoryNameElement || !panel || !postList) {
                    return;
                }

                const categoryName = getCategoryName(category);
                const children = Array.isArray(category.children)
                    ? category.children
                    : [];

                categoryNameElement.textContent = categoryName;

                /*
                 * Category names are not navigable yet.
                 * Keep submenu interactions on the category arrow.
                 */
                categoryLink.href = "#";
                categoryLink.addEventListener("click", (event) => {
                    event.preventDefault();
                });

                panel.hidden = true;
                panel.dataset.categoryId = String(categoryId);
                postList.dataset.categoryId = String(categoryId);

                if (heading) {
                    heading.textContent = categoryName;
                }

                if (toggle) {
                    toggle.setAttribute(
                        "aria-label",
                        "Show posts in " + categoryName
                    );

                    toggle.setAttribute("aria-expanded", "false");

                    if (!children.length) {
                        toggle.hidden = true;
                    }
                }

                if (children.length) {
                    item.addEventListener("pointerenter", (event) => {
                        if (!desktopHover.matches || event.pointerType === "touch") {
                            return;
                        }

                        closeOtherCategoryMenus(item);
                        openCategoryPosts(item, panel, toggle);
                        loadPosts(categoryId, panel);
                    });

                    item.addEventListener("pointerleave", (event) => {
                        if (!desktopHover.matches || event.pointerType === "touch") {
                            return;
                        }

                        scheduleCategoryClose(item, panel, toggle);
                    });

                    item.addEventListener("focusin", () => {
                        closeOtherCategoryMenus(item);
                        openCategoryPosts(item, panel, toggle);
                        loadPosts(categoryId, panel);
                    });

                    item.addEventListener("focusout", (event) => {
                        if (!item.contains(event.relatedTarget)) {
                            scheduleCategoryClose(item, panel, toggle);
                        }
                    });

                    if (toggle) {
                        toggle.addEventListener("click", (event) => {
                            event.preventDefault();
                            event.stopPropagation();

                            if (panel.hidden) {
                                closeOtherCategoryMenus(item);
                                openCategoryPosts(item, panel, toggle);
                                loadPosts(categoryId, panel);
                            } else {
                                panel.hidden = true;
                                toggle.setAttribute("aria-expanded", "false");

                                if (activeCategoryItem === item) {
                                    activeCategoryItem = null;
                                }

                                item.classList.remove("opens-left");
                            }
                        });
                    }
                }

                categoryList.appendChild(fragment);
            });

            if (!categoryList.querySelector(".story-category-item")) {
                showCategoryStatus("No categories available.");
            }
        }

        /* =====================================================
           LOAD CATEGORIES FROM THE MENU ENDPOINT
           ===================================================== */

        async function loadCategories() {
            if (!categoryList || !categoryTemplate || !categoriesEndpoint) {
                return;
            }

            showCategoryStatus("Loading categories…");

            try {
                const response = await fetch(categoriesEndpoint, {
                    method: "GET",
                    credentials: "same-origin",
                    headers: {
                        Accept: "application/json"
                    }
                });

                if (!response.ok) {
                    throw new Error("The categories request failed.");
                }

                const payload = await response.json();

                if (
                    payload.responseCategory !== undefined &&
                    Number(payload.responseCategory) !== 200
                ) {
                    throw new Error("The categories API returned an error.");
                }

                const data = payload.responseData;

                const categories = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.children)
                        ? data.children
                        : [];

                renderCategories(categories);
            } catch (error) {
                console.error(
                    "ThemeStory: unable to load categories.",
                    error
                );

                showCategoryStatus("Categories could not be loaded.");
            }
        }

        /* =====================================================
           APPEARANCE / DARK MODE TOGGLE
           ===================================================== */

        const themeToggle = header.querySelector("[data-theme-toggle]");
        const themeIcon = header.querySelector("[data-theme-icon]");

        const THEME_KEY = "themeStoryAppearance";

        function applyTheme(theme) {
            const normalizedTheme = theme === "dark" ? "dark" : "light";
            const isDark = normalizedTheme === "dark";

            document.documentElement.dataset.storyTheme = normalizedTheme;
            document.documentElement.setAttribute(
                "data-theme",
                normalizedTheme
            );

            /*
             * IMPORTANT:
             * Do not change textContent on the data-theme-label span.
             * The icon is inside that span, so changing textContent would
             * remove the icon from the DOM.
             *
             * Remove all relevant icon classes first, then add exactly one.
             */
            if (themeIcon) {
                themeIcon.classList.remove(
                    "bi-moon-stars",
                    "bi-sun",
                    "bi-sun-fill"
                );

                themeIcon.classList.add(
                    isDark ? "bi-sun" : "bi-moon-stars"
                );
            }

            if (themeToggle) {
                themeToggle.setAttribute(
                    "aria-pressed",
                    String(isDark)
                );

                themeToggle.setAttribute(
                    "aria-label",
                    isDark ? "Switch to light mode" : "Switch to dark mode"
                );

                themeToggle.setAttribute(
                    "title",
                    isDark ? "Switch to light mode" : "Switch to dark mode"
                );
            }
        }

        let savedTheme = "light";

        try {
            savedTheme = localStorage.getItem(THEME_KEY) || "light";
        } catch (error) {
            // Use light mode if browser storage is unavailable.
        }

        applyTheme(savedTheme);

        if (themeToggle) {
            themeToggle.addEventListener("click", (event) => {
                event.preventDefault();
                event.stopPropagation();

                const currentTheme =
                    document.documentElement.dataset.storyTheme || "light";

                const nextTheme =
                    currentTheme === "dark" ? "light" : "dark";

                applyTheme(nextTheme);

                try {
                    localStorage.setItem(THEME_KEY, nextTheme);
                } catch (error) {
                    // The theme still changes for the current page.
                }
            });
        }

        /* =====================================================
           INITIALIZE
           ===================================================== */

        loadCategories();
        loadStoryHighlights();
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initStoryHeader,
            { once: true }
        );
    } else {
        initStoryHeader();
    }
})();
