const PROJECTS = [
    {
        name: "nixos",
        desc: "overengineered personal daily driver.",
        url: "https://github.com/goon/nixos",
        tags: ["nixos", "flake", "dendritic"],
    },
    {
        name: "xin",
        desc: "a saner front door to nix[os].",
        url: "https://github.com/goon/xin",
        tags: ["rust", "nix", "cli"],
    },
    {
        name: "ruhe",
        desc: "one morphing surface, a whole shell.",
        url: "https://github.com/goon/ruhe",
        tags: ["rust", "wayland"],
    },
    {
        name: "omni-trash.yazi",
        desc: "trash-cli integration for yazi.",
        url: "https://github.com/goon/omni-trash.yazi",
        tags: ["lua", "yazi", "plugin"],
    },
];

document.querySelectorAll("[data-projects-count]").forEach((el) => {
    el.textContent = `${String(PROJECTS.length).padStart(2, "0")} projects`;
});
document.querySelectorAll("[data-projects]").forEach((ul) => {
    const entryFor = (p, index) => {
        const name = document.createElement("a");
        name.href = p.url;
        name.className = "p-name";
        name.setAttribute("aria-label", `${p.name} on GitHub`);
        name.textContent = `${p.name} `;
        const arrow = document.createElement("span");
        arrow.className = "p-arrow";
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "↗";
        name.append(arrow);

        const head = document.createElement("div");
        head.className = "entry-head";
        head.append(name);

        const desc = document.createElement("p");
        desc.className = "p-desc";
        desc.textContent = p.desc;

        const tags = document.createElement("ul");
        tags.className = "p-tags";
        tags.replaceChildren(
            ...p.tags.map((t) => {
                const li = document.createElement("li");
                li.textContent = t;
                return li;
            }),
        );

        const entry = document.createElement("li");
        entry.className = "entry";
        entry.style.setProperty("--i", index);
        entry.append(head, desc, tags);
        return entry;
    };
    ul.replaceChildren(...PROJECTS.map((p, i) => entryFor(p, i)));
});
const canvas = document.getElementById("dots");
const ctx = canvas.getContext("2d");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(pointer: fine)").matches;
const GAP = 24;
const RADIUS = 90;
const PUSH = 12;
const alphas = Array.from(
    { length: 9 },
    (_, i) =>
        `rgba(255, 255, 255, ${(0.13 + ((0.4 - 0.13) * i) / 8).toFixed(3)})`,
);
let pts = [];
let offs = new Float32Array(0);
let raf = null;
const mouse = { x: -9999, y: -9999 };

function draw() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    let moving = false;
    for (let i = 0; i < pts.length; i += 2) {
        const bx = pts[i];
        const by = pts[i + 1];
        const dx = bx - mouse.x;
        const dy = by - mouse.y;
        const d = Math.hypot(dx, dy);
        let tx = 0;
        let ty = 0;
        let bucket = 0;
        if (d < RADIUS && d > 0.01) {
            const f = (1 - d / RADIUS) ** 2;
            tx = (dx / d) * f * PUSH;
            ty = (dy / d) * f * PUSH;
            bucket = Math.round(f * 8);
        }
        const ox = offs[i] + (tx - offs[i]) * 0.18;
        const oy = offs[i + 1] + (ty - offs[i + 1]) * 0.18;
        if (Math.abs(tx - ox) > 0.05 || Math.abs(ty - oy) > 0.05) moving = true;
        offs[i] = ox;
        offs[i + 1] = oy;
        ctx.fillStyle = alphas[bucket];
        ctx.beginPath();
        ctx.arc(bx + ox, by + oy, 1.1, 0, 6.2832);
        ctx.fill();
    }
    return moving;
}
function frame() {
    raf = draw() ? requestAnimationFrame(frame) : null;
}
function kick() {
    if (!raf) raf = requestAnimationFrame(frame);
}
function build() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pts = [];
    for (let x = GAP / 2; x < innerWidth; x += GAP)
        for (let y = GAP / 2; y < innerHeight; y += GAP) pts.push(x, y);
    offs = new Float32Array(pts.length);
    draw();
}

build();
document.documentElement.classList.add("dots-live");
if (!reduced && finePointer)
    addEventListener(
        "pointermove",
        (e) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
            kick();
        },
        { passive: true },
    );
let resizeRaf = null;
addEventListener("resize", () => {
    if (!resizeRaf)
        resizeRaf = requestAnimationFrame(() => {
            resizeRaf = null;
            build();
        });
});
