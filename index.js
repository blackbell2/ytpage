// ==UserScript==
// @name         blackbell2 on discord :)
// @namespace    http://tampermonkey.net/
// @version      500000001
// @match        https://www.youtube.com/*
// @grant        none
// ==/UserScript==

let canvas, ctx, ui;
let uiVisible = false;

const video = document.createElement("video");
const temp = document.createElement("canvas");
const tctx = temp.getContext("2d");

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

video.addEventListener("play", () => {
    const loop = () => {
        if (!ctx) return;

        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const imgs = document.querySelectorAll(
            "img.ytCoreImageHost, img.style-scope.yt-img-shadow"
        );

        for (const img of imgs) {
            const r = img.getBoundingClientRect();
            if (!r.width || !r.height) continue;

            const x = clamp(r.left, 0, canvas.width);
            const y = clamp(r.top, 0, canvas.height);
            const w = clamp(r.width, 0, canvas.width - x);
            const h = clamp(r.height, 0, canvas.height - y);
            if (!w || !h) continue;

            try {
                const data = ctx.getImageData(x, y, w, h);
                temp.width = w;
                temp.height = h;
                tctx.putImageData(data, 0, 0);
                img.src = temp.toDataURL("image/jpeg");
            } catch {}
        }
        requestAnimationFrame(loop);
    };
    loop();
});

window.addEventListener("load", () => {
    ui = document.createElement("div");
    ui.style.position = "fixed";
    ui.style.top = "50%";
    ui.style.left = "50%";
    ui.style.transform = "translate(-50%, -50%)";
    ui.style.zIndex = "9999";
    ui.style.background = "rgba(0,0,0,.7)";
    ui.style.padding = "10px";
    ui.style.borderRadius = "8px";
    ui.style.display = "none";

    const input = document.createElement("input");
    input.type = "file";
    input.accept = "video/*";
    input.onchange = e => {
        video.src = URL.createObjectURL(e.target.files[0]);
        video.play();
    };

    ui.appendChild(input);
    document.body.appendChild(ui);

    canvas = document.createElement("canvas");
    canvas.style.position = "fixed";
    canvas.style.top = 0;
    canvas.style.left = 0;
    canvas.style.zIndex = -1;
    document.body.appendChild(canvas);

    ctx = canvas.getContext("2d", { willReadFrequently: true });
    resize();
});

addEventListener("keydown", e => {
    if (e.shiftKey && e.code === "KeyB") {
        uiVisible = !uiVisible;
        ui.style.display = uiVisible ? "block" : "none";
    }
});

function resize() {
    if (!canvas) return;
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    video.width = canvas.width;
    video.height = canvas.height;
}

addEventListener("resize", resize);
