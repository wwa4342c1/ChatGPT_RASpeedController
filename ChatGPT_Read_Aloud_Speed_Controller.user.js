// ==UserScript==
// @name         ChatGPT Read Aloud Speed Controller(isolated)
// @namespace    https://github.com/wwa4342c1
// @version      1.1
// @description  Lets the user control how fast gpt reads its replies.
// @match        https://*.chatgpt.com/*
// @grant        GM.getValue
// @grant        GM.setValue
// @run-at       document-start
// ==/UserScript==

(function () {
    'use strict';

    // User vars
    const MIN = 0.5; // Min speed value
    const MAX = 16;
    const STEP = 0.25; // Increment value

    let speed = 1;
    let speedDisplay;
    let container;
    let observer;
    let ignoreRateChange = false;


    // Saving/loading
    async function loadSpeed() {
        speed = await GM.getValue("readAloudSpeed", 1);
    }

    async function saveSpeed() {
        await GM.setValue("readAloudSpeed", speed);
    }


    // Event handled
    function applySpeed(audio) {
        ignoreRateChange = true;
        audio.playbackRate = speed;
        audio.preservesPitch = true;
        audio.mozPreservesPitch = true;
        audio.webkitPreservesPitch = true;
    }

    document.addEventListener("play", e => {
        if (!(e.target instanceof HTMLAudioElement)) return;
        applySpeed(e.target);
    }, true);

    document.addEventListener("ratechange", e => {
        if (!(e.target instanceof HTMLAudioElement)) return;
        if (ignoreRateChange) {
            ignoreRateChange = false;
            return;
        }
        applySpeed(e.target);
    }, true);


    // Visuals and functionality
    function updateDisplay() {
        if (speedDisplay) speedDisplay.textContent = speed + "x";
    }

    const roundTo = (x, decimals = 2) => {
      const p = 10 ** decimals;
      return Math.round((x + Number.EPSILON) * p) / p;
    };

    async function changeSpeed(delta) {
        speed = roundTo(Math.min(MAX, Math.max(MIN, speed + delta)));
        updateDisplay();
        await saveSpeed();
    }

    function createUI() {
        if (document.getElementById("isolated-speed-ui")) return;

        const composerArea = document.querySelector("#thread-bottom-container form");
        if (!composerArea) return;

        container = document.createElement("div");
        container.id = "isolated-speed-ui";
        container.style.cssText = `
            display:flex;
            align-items:center;
            gap:6px;
            margin-left:12px;
        `;

        const minus = document.createElement("button");
        minus.textContent = "-";
        minus.style.height = "28px";

        speedDisplay = document.createElement("span");
        speedDisplay.style.cursor = "pointer";
        speedDisplay.style.minWidth = "40px";
        speedDisplay.style.textAlign = "center";

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.style.height = "28px";

        minus.onclick = () => changeSpeed(-STEP);
        plus.onclick = () => changeSpeed(STEP);

        container.appendChild(minus);
        container.appendChild(speedDisplay);
        container.appendChild(plus);

        composerArea.appendChild(container);

        updateDisplay();
    }


    // DOM
    function watchDOM() {
        observer = new MutationObserver(() => {
            if (!document.getElementById("isolated-speed-ui")) {
                createUI();
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }


    // Init
    async function init() {
        await loadSpeed();
        createUI();
        watchDOM();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }

})();