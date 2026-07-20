const xiuyiInput = document.querySelector("#xiuyiInput");
const inputWrap = document.querySelector(".secret-input-wrap");
const painStory = document.querySelector("#painStory");
const xiuyiStory = document.querySelector("#xiuyiStory");

const secretName = "袁秀怡";
let isUnlocked = false;

const painText = document.querySelector(".pain-text");
const mainTitle = document.querySelector("#mainTitle");
const subTitle = document.querySelector("#subTitle");
const cnTitle = document.querySelector("#cnTitle");


function unlockXiuyiStory() {
    if (isUnlocked) return;
    isUnlocked = true;

    inputWrap.classList.add("is-hidden");

    xiuyiInput.blur();
    xiuyiInput.disabled = true;

    const breathItems = painStory.querySelectorAll(".breath-item");
    breathItems.forEach(item => {
        item.style.animationPlayState = "paused";
    });

    setTimeout(() => {
        painStory.classList.add("is-ending");
    }, 250);

    setTimeout(() => {
        painStory.style.display = "none";
        xiuyiStory.classList.add("is-visible");
    }, 1050);
}

xiuyiInput.addEventListener("input", () => {
    const value = xiuyiInput.value.replace(/\s/g, "");

    if (value.includes(secretName)) {
        unlockXiuyiStory();
    }
});

const teapotInput = document.querySelector("#teapotInput");
const teapotInputWrap = document.querySelector(".teapot-input-wrap");
const teapotReveal = document.querySelector("#teapotReveal");

const teapotSecret = "what happened to those?";
let isTeapotUnlocked = false;

function unlockTeapotStory() {
    if (isTeapotUnlocked) return;
    isTeapotUnlocked = true;

    teapotInputWrap.classList.add("is-hidden");

    teapotInput.blur();
    teapotInput.disabled = true;

    setTimeout(() => {
        teapotReveal.classList.add("is-visible");
    }, 450);
}

teapotInput.addEventListener("input", () => {
    const value = teapotInput.value.trim().toLowerCase();

    if (value === teapotSecret) {
        unlockTeapotStory();
    }
});
