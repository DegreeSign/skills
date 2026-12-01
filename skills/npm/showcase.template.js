/*
    Showcase behaviour for mylib. Loaded with defer from index.html; keep every
    script rule in this file.
    Point CDN at the package's real browser bundle. Keep the version pinned.
    The demo must reuse the public API, not internal modules.
*/
const CDN = `https://cdn.example.com/mylib/1.0.0/mylib.min.mjs`;
const OUTPUT_FORMAT = `text`;

const card = document.getElementById(`demo-card`);
const thread = document.getElementById(`demo-thread`);
const empty = document.getElementById(`demo-empty`);
const statusEl = document.getElementById(`demo-status`);
const speedEl = document.getElementById(`demo-speed`);
const badge = document.getElementById(`demo-badge`);
const runtimeEl = document.getElementById(`demo-runtime`);
const modeEl = document.getElementById(`demo-mode`);
const progress = document.getElementById(`demo-progress`);
const optionEl = document.getElementById(`demo-option`);
const form = document.getElementById(`demo-form`);
const input = document.getElementById(`demo-input`);
const send = document.getElementById(`demo-send`);
const stop = document.getElementById(`demo-stop`);
const reset = document.getElementById(`demo-reset`);
const copy = document.getElementById(`copy-install`);

let bundlePromise = null;
let cancelRun = null;
let busy = false;
let output = ``;
let assistantBubble = null;
let userBubble = null;
let lastInput = ``;
let runId = 0;

/* Safe rendering: escape first, then add a small Markdown subset. */
const escapeHtml = (value) => value
    .replace(/&/g, `&amp;`)
    .replace(/</g, `&lt;`)
    .replace(/>/g, `&gt;`)
    .replace(/"/g, `&quot;`);

const inlineMarkdown = (value) => {
    const pieces = [];
    const code = /`([^`]+)`/g;
    let last = 0;
    let match;
    while ((match = code.exec(value))) {
        pieces.push({ text: value.slice(last, match.index), code: false });
        pieces.push({ text: match[1], code: true });
        last = match.index + match[0].length;
    }
    pieces.push({ text: value.slice(last), code: false });
    return pieces.map((piece) => {
        const text = escapeHtml(piece.text);
        if (piece.code) return `<code>${text}</code>`;
        return text
            .replace(/\*\*([^*]+)\*\*/g, `<strong>$1</strong>`)
            .replace(/(^|[^*])\*([^*]+)\*/g, `$1<em>$2</em>`)
            .replace(
                /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
                `<a href="$2" target="_blank" rel="noreferrer">$1</a>`,
            );
    }).join(``);
};

const renderMarkdown = (value) => {
    const lines = value.replace(/\r\n/g, `\n`).split(`\n`);
    const html = [];
    let paragraph = [];
    let list = null;
    let listTag = ``;
    let fence = null;
    let codeLines = [];

    const flushParagraph = () => {
        if (!paragraph.length) return;
        html.push(`<p>${inlineMarkdown(paragraph.join(` `))}</p>`);
        paragraph = [];
    };
    const flushList = () => {
        if (!list) return;
        html.push(`<${listTag}>${list.join(``)}</${listTag}>`);
        list = null;
        listTag = ``;
    };
    const flushCode = () => {
        if (fence === null) return;
        html.push(`<pre><code>${escapeHtml(codeLines.join(`\n`))}</code></pre>`);
        fence = null;
        codeLines = [];
    };

    for (const line of lines) {
        const fenceLine = line.match(/^```(.*)$/);
        if (fenceLine) {
            if (fence === null) {
                flushParagraph();
                flushList();
                fence = fenceLine[1];
            } else {
                flushCode();
            }
            continue;
        }
        if (fence !== null) {
            codeLines.push(line);
            continue;
        }
        if (!line.trim()) {
            flushParagraph();
            flushList();
            continue;
        }
        const heading = line.match(/^(#{1,6})\s+(.*)$/);
        if (heading) {
            flushParagraph();
            flushList();
            const level = heading[1].length;
            html.push(`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`);
            continue;
        }
        if (/^\s*[-*+]\s+/.test(line)) {
            flushParagraph();
            if (listTag !== `ul`) {
                flushList();
                listTag = `ul`;
                list = [];
            }
            list.push(`<li>${inlineMarkdown(line.replace(/^\s*[-*+]\s+/, ``))}</li>`);
            continue;
        }
        if (/^\s*\d+\.\s+/.test(line)) {
            flushParagraph();
            if (listTag !== `ol`) {
                flushList();
                listTag = `ol`;
                list = [];
            }
            list.push(`<li>${inlineMarkdown(line.replace(/^\s*\d+\.\s+/, ``))}</li>`);
            continue;
        }
        if (/^\s*(---|\*\*\*|___)\s*$/.test(line)) {
            flushParagraph();
            flushList();
            html.push(`<hr>`);
            continue;
        }
        if (list) {
            const index = list.length - 1;
            list[index] = list[index].replace(
                /<\/li>$/,
                ` ${inlineMarkdown(line.trim())}</li>`,
            );
            continue;
        }
        paragraph.push(line.trim());
    }
    flushParagraph();
    flushList();
    flushCode();
    if (!html.length) html.push(`<p></p>`);
    return html.join(``);
};

const setStatus = (text, kind = ``) => {
    statusEl.textContent = text;
    statusEl.dataset.kind = kind;
};

const setBusy = (value) => {
    busy = value;
    send.disabled = value;
    stop.hidden = !value;
    card.setAttribute(`aria-busy`, String(value));
};

const loadBundle = () => {
    if (!bundlePromise) bundlePromise = import(CDN);
    return bundlePromise;
};

const addBubble = (role, text) => {
    const node = document.createElement(`div`);
    const body = document.createElement(`div`);
    node.className = `bubble ${role}`;
    body.className = `bubble-body`;
    body.textContent = text;
    node.append(body);
    thread.append(node);
    empty.hidden = true;
    thread.scrollTop = thread.scrollHeight;
    return node;
};

const paint = (value) => {
    if (!assistantBubble) return;
    const body = assistantBubble.firstElementChild;
    if (OUTPUT_FORMAT === `markdown`) body.innerHTML = renderMarkdown(value);
    else body.textContent = value;
    thread.scrollTop = thread.scrollHeight;
};

const finish = (message = ``) => {
    if (!busy) return;
    setBusy(false);
    progress.hidden = true;
    progress.value = 0;
    assistantBubble?.classList.remove(`streaming`);
    if (!output.trim()) {
        assistantBubble?.remove();
        userBubble?.remove();
        assistantBubble = null;
        userBubble = null;
        if (!thread.querySelector(`.bubble`)) empty.hidden = false;
        if (!input.value.trim()) input.value = lastInput;
    }
    cancelRun = null;
    if (message) setStatus(message);
};

const fail = (message) => {
    if (!busy) return;
    finish();
    setStatus(message, `error`);
    badge.textContent = `error`;
};

/*
    Wire this one function to the package's public API. It receives the
    input and callbacks, and returns a function that stops the run.
    Delete the placeholder body and keep the same contract.
*/
const startRun = async ({ value, option, onChunk, onProgress, onDone, onError }) => {
    const module = await loadBundle();
    const call = module.run({
        input: value,
        option,
        onResult: onChunk,
        onProgress: (percent) => onProgress(percent),
        onStatus: (state) => {
            if (state?.runtime) runtimeEl.textContent = state.runtime;
            if (state?.mode) modeEl.textContent = state.mode;
            if (state?.speed) speedEl.textContent = `${Math.round(state.speed)} ops/s`;
        },
        onError: (error) => onError(error?.message || String(error)),
    });
    if (call?.then) {
        call.then(onDone, (error) => onError(error?.message || String(error)));
    }
    return () => call?.cancel?.();
};

const submit = async (event) => {
    event.preventDefault();
    const value = input.value.trim();
    if (!value || busy) return;
    const id = ++runId;
    output = ``;
    lastInput = value;
    setBusy(true);
    input.value = ``;
    setStatus(`Loading the package bundle...`);
    progress.hidden = true;
    speedEl.textContent = `-`;
    userBubble = addBubble(`user`, value);
    assistantBubble = addBubble(`assistant`, ``);
    assistantBubble.classList.add(`streaming`);

    let stopRun;
    try {
        stopRun = await startRun({
            value,
            option: optionEl?.value.trim() ?? ``,
            onChunk: (chunk) => {
                if (id !== runId) return;
                output = typeof chunk === `string` ? chunk : String(chunk ?? ``);
                paint(output);
            },
            onProgress: (percent) => {
                if (id !== runId) return;
                progress.hidden = false;
                if (typeof percent === `number` && Number.isFinite(percent)) {
                    progress.value = Math.max(0, Math.min(100, percent));
                    setStatus(`Working / ${Math.round(percent)}%`);
                } else {
                    progress.removeAttribute(`value`);
                    setStatus(`Working`);
                }
            },
            onDone: () => {
                if (id !== runId) return;
                finish(`Finished. The result stays in memory.`);
            },
            onError: (message) => {
                if (id !== runId) return;
                fail(message || `The run failed.`);
            },
        });
    } catch (error) {
        if (id !== runId) return;
        bundlePromise = null;
        assistantBubble?.remove();
        assistantBubble = null;
        userBubble?.remove();
        userBubble = null;
        input.value = value;
        if (!thread.querySelector(`.bubble`)) empty.hidden = false;
        setBusy(false);
        progress.hidden = true;
        badge.textContent = `error`;
        setStatus(
            `Could not start the demo. Check the bundle URL and the API wiring.`,
            `error`,
        );
        return;
    }

    if (id !== runId || !busy) {
        if (!busy) stopRun?.();
        return;
    }
    cancelRun = stopRun || null;
};

const stopRun = () => {
    runId += 1;
    const call = cancelRun;
    cancelRun = null;
    finish(`Stopped.`);
    call?.();
};

const resetDemo = () => {
    runId += 1;
    const call = cancelRun;
    cancelRun = null;
    setBusy(false);
    output = ``;
    assistantBubble = null;
    userBubble = null;
    lastInput = ``;
    thread.replaceChildren(empty);
    empty.hidden = false;
    progress.hidden = true;
    progress.value = 0;
    speedEl.textContent = `-`;
    badge.textContent = `nothing loaded`;
    runtimeEl.textContent = `auto`;
    modeEl.textContent = `auto`;
    setStatus(`Idle. Nothing loaded.`);
    call?.();
};

form.addEventListener(`submit`, submit);
stop.addEventListener(`click`, stopRun);
reset.addEventListener(`click`, resetDemo);

copy.addEventListener(`click`, async () => {
    const command = copy.dataset.copy;
    let copied = false;
    try {
        await navigator.clipboard.writeText(command);
        copied = true;
    } catch {
        const area = document.createElement(`textarea`);
        area.value = command;
        area.setAttribute(`readonly`, ``);
        area.style.position = `fixed`;
        area.style.opacity = `0`;
        document.body.append(area);
        area.select();
        copied = document.execCommand(`copy`);
        area.remove();
    }
    copy.textContent = copied ? `Copied` : `Copy failed`;
    setTimeout(() => {
        copy.textContent = `Copy`;
    }, 1600);
});

/* Scroll spy and auto-centering for the floating menu. */
const menuLinks = [...document.querySelectorAll(`.float-button`)];
const menu = document.querySelector(`.floating-menu`);
const reduceMotion = window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;
let activeLink = null;

const centerMenu = (link) => {
    if (!menu || !link) return;
    const menuRect = menu.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    menu.scrollTo({
        left: linkRect.left - menuRect.left + menu.scrollLeft -
            (menuRect.width - linkRect.width) / 2,
        behavior: reduceMotion ? `auto` : `smooth`,
    });
};

const setActive = (target) => {
    const link = menuLinks.find((item) => item.dataset.target === target);
    if (!link || link === activeLink) return;
    activeLink = link;
    for (const item of menuLinks) {
        const active = item === link;
        item.classList.toggle(`is-selected`, active);
        if (active) item.setAttribute(`aria-current`, `page`);
        else item.removeAttribute(`aria-current`);
    }
    centerMenu(link);
};

const sections = menuLinks
    .map((link) => document.querySelector(link.dataset.target))
    .filter((node) => node && node.id !== `top`);

const onScroll = () => {
    const mark = window.scrollY + window.innerHeight * 0.45;
    let active = `#top`;
    for (const section of sections) {
        if (section.offsetTop <= mark) active = `#${section.id}`;
    }
    setActive(active);
};

window.addEventListener(`scroll`, onScroll, { passive: true });
window.addEventListener(`resize`, () => centerMenu(activeLink));
for (const link of menuLinks) {
    link.addEventListener(`click`, () => setActive(link.dataset.target));
}
onScroll();

/* Reveal on scroll, with a no-observer fallback. */
const revealItems = document.querySelectorAll(`.reveal`);
if (`IntersectionObserver` in window) {
    const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add(`in`);
            observer.unobserve(entry.target);
        }
    }, { rootMargin: `0px 0px -8% 0px`, threshold: 0.08 });
    for (const item of revealItems) observer.observe(item);
} else {
    for (const item of revealItems) item.classList.add(`in`);
}
