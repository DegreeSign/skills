/*
    Showcase behaviour for DegreeSign Skills. Loaded with defer from
    index.html; keep every script rule in this file.
*/
const SKILLS = `coding, icons, llms, npm, server, todo, webapp`;

const targetSel = document.getElementById(`demo-target`);
const methodSel = document.getElementById(`demo-method`);
const agentsSel = document.getElementById(`demo-agents`);
const commandEl = document.getElementById(`demo-command`);
const outputEl = document.getElementById(`demo-output`);
const noteEl = document.getElementById(`demo-note`);
const statusEl = document.getElementById(`demo-status`);
const targetOut = document.getElementById(`demo-target-out`);
const methodOut = document.getElementById(`demo-method-out`);
const agentsOut = document.getElementById(`demo-agents-out`);
const copyCommand = document.getElementById(`copy-command`);
const reset = document.getElementById(`demo-reset`);
const copyInstall = document.getElementById(`copy-install`);

let lastCommand = `npx @degreesign/skills`;

const setStatus = (text) => {
    statusEl.textContent = text;
};

const render = (announce = false) => {
    const target = targetSel.value;
    const method = methodSel.value;
    const agents = agentsSel.value;
    const parts = [`npx @degreesign/skills`];
    if (target === `project`) parts.push(`--project`);
    if (method === `link`) parts.push(`--link`);
    if (agents === `skip`) parts.push(`--no-agents`);
    lastCommand = parts.join(` `);
    commandEl.textContent = lastCommand;

    const location = target === `project`
        ? `./.agents/skills/degreesign`
        : `~/.agents/skills/degreesign`;
    const action = method === `link`
        ? `link <package root>`
        : `copy <package root>`;
    outputEl.textContent = [
        `Dry run: @degreesign/skills`,
        `  Action    ${action}`,
        `  Location  ${location}`,
        `  Skills    ${SKILLS}`,
    ].join(`\n`);

    targetOut.textContent = target === `project`
        ? `./.agents/skills`
        : `~/.agents/skills`;
    methodOut.textContent = method === `link` ? `symlink` : `copy`;
    agentsOut.textContent = agents === `skip` ? `skipped` : `configure`;
    noteEl.textContent = agents === `skip`
        ? `Agent settings are left untouched; the install itself is unchanged.`
        : `The real report adds one line per agent it detects.`;
    if (announce) setStatus(`Preview updated. Nothing is written by this page.`);
};

const copyText = async (text) => {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        const area = document.createElement(`textarea`);
        area.value = text;
        area.setAttribute(`readonly`, ``);
        area.style.position = `fixed`;
        area.style.opacity = `0`;
        document.body.append(area);
        try {
            area.select();
            return document.execCommand(`copy`);
        } catch {
            return false;
        } finally {
            area.remove();
        }
    }
};

copyCommand.addEventListener(`click`, async () => {
    const copied = await copyText(lastCommand);
    copyCommand.textContent = copied ? `Copied` : `Copy failed`;
    setStatus(copied
        ? `Command copied to the clipboard.`
        : `Could not copy. Select the command and copy it by hand.`);
    setTimeout(() => {
        copyCommand.textContent = `Copy command`;
    }, 1600);
});

copyInstall.addEventListener(`click`, async () => {
    const command = copyInstall.dataset.copy;
    const copied = await copyText(command);
    copyInstall.textContent = copied ? `Copied` : `Copy failed`;
    setTimeout(() => {
        copyInstall.textContent = `Copy`;
    }, 1600);
});

reset.addEventListener(`click`, () => {
    targetSel.value = `global`;
    methodSel.value = `copy`;
    agentsSel.value = `configure`;
    render();
    setStatus(`Reset. Preview only. Nothing is written by this page.`);
});

targetSel.addEventListener(`change`, () => render(true));
methodSel.addEventListener(`change`, () => render(true));
agentsSel.addEventListener(`change`, () => render(true));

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
