const app = document.querySelector(".app");

const loadingWrapper = document.querySelector(".loading__wrapper");
const loaderBar = document.querySelector(".loader span");

const cardsWrapper = document.querySelector(".cards__wrapper");
const cards = Array.from(document.querySelectorAll(".card"));
const infos = Array.from(document.querySelectorAll(".info"));
const bgImages = Array.from(document.querySelectorAll(".app__bg__image"));

const leftBtn = document.querySelector(".btn--left");
const rightBtn = document.querySelector(".btn--right");

let currentIndex = 0;
let isAnimating = false;

const animationDuration = 900;

function getIndexes() {
    const total = cards.length;

    return {
        current: currentIndex,
        next: (currentIndex + 1) % total,
        previous: (currentIndex - 1 + total) % total
    };
}

function clearState() {
    gsap.killTweensOf(cards);
    gsap.killTweensOf(infos);
    gsap.killTweensOf(bgImages);
    cards.forEach(card => {
        card.classList.remove("current--card", "next--card", "previous--card");

        card.style.setProperty("--mouse-rotateX", "0deg");
        card.style.setProperty("--mouse-rotateY", "0deg");
        card.style.setProperty("--impact-rotateZ", "0deg");
    });

    infos.forEach(info => {
        info.classList.remove("current--info", "next--info", "previous--info");

        // 关键：清除 GSAP 留下的内联 opacity 和 transform
        gsap.set(info, {
            clearProps: "opacity,transform"
        });
    });

    bgImages.forEach(bg => {
        bg.classList.remove("current--image", "next--image", "previous--image");
    });
}

function updateClasses() {
    const { current, next, previous } = getIndexes();

    clearState();

    cards[current].classList.add("current--card");
    cards[next].classList.add("next--card");
    cards[previous].classList.add("previous--card");

    infos[current].classList.add("current--info");
    infos[next].classList.add("next--info");
    infos[previous].classList.add("previous--info");

    bgImages[current].classList.add("current--image");
    bgImages[next].classList.add("next--image");
    bgImages[previous].classList.add("previous--image");
}

function playImpact(direction) {
    const currentCard = document.querySelector(".card.current--card");

    if (!currentCard) return;

    gsap.fromTo(
        currentCard,
        {
            "--impact-rotateZ": `${direction * 10}deg`,
            "--mouse-rotateX": "0deg",
            "--mouse-rotateY": "0deg"
        },
        {
            "--impact-rotateZ": "0deg",
            duration: 1.1,
            ease: "elastic.out(1, 0.45)"
        }
    );
}

function goNext() {
    if (isAnimating) return;

    // 防止返回页面后的残留文字动画干扰第一次切换
    gsap.killTweensOf(infos);
    gsap.set(infos, {
        clearProps: "opacity,transform"
    });

    isAnimating = true;
    currentIndex = (currentIndex + 1) % cards.length;

    updateClasses();
    playImpact(1);

    setTimeout(() => {
        isAnimating = false;
    }, animationDuration);
}

function goPrevious() {
    if (isAnimating) return;

    // 防止返回页面后的残留文字动画干扰第一次切换
    gsap.killTweensOf(infos);
    gsap.set(infos, {
        clearProps: "opacity,transform"
    });

    isAnimating = true;
    currentIndex = (currentIndex - 1 + cards.length) % cards.length;

    updateClasses();
    playImpact(-1);

    setTimeout(() => {
        isAnimating = false;
    }, animationDuration);
}

rightBtn.addEventListener("click", goNext);
leftBtn.addEventListener("click", goPrevious);

cardsWrapper.addEventListener("mousemove", event => {
    const currentCard = document.querySelector(".card.current--card");

    if (!currentCard || isAnimating) return;

    const rect = cardsWrapper.getBoundingClientRect();

    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateY = ((mouseX - centerX) / centerX) * 10;
    const rotateX = -((mouseY - centerY) / centerY) * 8;

    gsap.to(currentCard, {
        "--mouse-rotateX": `${rotateX}deg`,
        "--mouse-rotateY": `${rotateY}deg`,
        duration: 0.45,
        ease: "power3.out"
    });
});

cardsWrapper.addEventListener("mouseleave", () => {
    const currentCard = document.querySelector(".card.current--card");

    if (!currentCard) return;

    gsap.to(currentCard, {
        "--mouse-rotateX": "0deg",
        "--mouse-rotateY": "0deg",
        duration: 1,
        ease: "elastic.out(1, 0.35)"
    });
});

function hideLoading() {
    gsap.to(loaderBar, {
        scaleX: 1,
        duration: 0.4,
        ease: "power2.out"
    });

    gsap.to(loadingWrapper, {
        opacity: 0,
        duration: 0.8,
        delay: 0.45,
        ease: "power2.out",
        onComplete: () => {
            loadingWrapper.style.display = "none";

            gsap.fromTo(
                ".card.current--card",
                {
                    "--impact-rotateZ": "8deg",
                    "--mouse-rotateX": "-8deg"
                },
                {
                    "--impact-rotateZ": "0deg",
                    "--mouse-rotateX": "0deg",
                    duration: 1.2,
                    ease: "elastic.out(1, 0.45)"
                }
            );

            gsap.fromTo(
                ".info.current--info",
                {
                    y: 30,
                    opacity: 0
                },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.8,
                    ease: "power3.out",
                    onComplete: () => {
                        gsap.set(".info.current--info", {
                            clearProps: "opacity,transform"
                        });
                    }
                }
            );
        }
    });
}

function initLoading() {
    const minLoadingTime = 900;
    const startTime = Date.now();

    if (typeof imagesLoaded === "undefined") {
        setTimeout(hideLoading, minLoadingTime);
        return;
    }

    imagesLoaded(app)
        .on("progress", instance => {
            const total = instance.images.length || 1;
            const progress = instance.progressedCount / total;

            gsap.to(loaderBar, {
                scaleX: progress,
                duration: 0.35,
                ease: "power1.out"
            });
        })
        .on("always", () => {
            const usedTime = Date.now() - startTime;
            const remainTime = Math.max(minLoadingTime - usedTime, 0);

            setTimeout(hideLoading, remainTime);
        });
}

function init() {
    updateClasses();
    initLoading();
}

init();
const cursorFrame = document.querySelector(".cursor-frame");

let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let isCursorLocked = false;

function getCurrentImageRect() {
    const currentImage = document.querySelector(".card.current--card .card__image");

    if (!currentImage) return null;

    return currentImage.getBoundingClientRect();
}

function updateMagneticCursor(event) {
    mouseX = event.clientX;
    mouseY = event.clientY;

    const rect = getCurrentImageRect();

    if (!rect || !cursorFrame) return;

    const imageCenterX = rect.left + rect.width / 2;
    const imageCenterY = rect.top + rect.height / 2;

    const distanceX = mouseX - imageCenterX;
    const distanceY = mouseY - imageCenterY;
    const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);

    const magneticRange = Math.max(rect.width, rect.height) * 0.1;

    if (distance < magneticRange) {
        isCursorLocked = true;

        cursorFrame.classList.add("is-locked");

        // 关键：鼠标框包住主卡时，允许跳转
        document.body.classList.add("cursor-locked");

        gsap.to(cursorFrame, {
            left: imageCenterX,
            top: imageCenterY,
            width: rect.width,
            height: rect.height,
            duration: 0.45,
            ease: "power3.out",
            overwrite: "auto"
        });
    } else {
        isCursorLocked = false;

        cursorFrame.classList.remove("is-locked");

        // 关键：鼠标离开后，禁止跳转
        document.body.classList.remove("cursor-locked");

        gsap.to(cursorFrame, {
            left: mouseX,
            top: mouseY,
            width: 24,
            height: 24,
            duration: 0.55,
            ease: "expo.out",
            overwrite: "auto"
        });
    }
}

window.addEventListener("mousemove", updateMagneticCursor);

function setupPageTransition() {
    const links = document.querySelectorAll(".card__link");

    links.forEach(link => {
        link.addEventListener("click", event => {
            const card = link.closest(".card");

            // 不是当前主卡，不能跳转
            if (!card || !card.classList.contains("current--card")) {
                event.preventDefault();
                return;
            }

            // 鼠标框没有包住主卡，不能跳转
            if (!document.body.classList.contains("cursor-locked")) {
                event.preventDefault();
                return;
            }

            event.preventDefault();

            const href = link.getAttribute("href");
            const image = card.querySelector(".card__image img");

            if (!href || !image) return;

            playPageTransition(image, href);
        });
    });
}

function playPageTransition(image, href) {
    sessionStorage.setItem("needIndexReset", "1");
    const rect = image.getBoundingClientRect();

    const overlay = document.createElement("div");
    overlay.className = "page-transition-overlay";

    const clone = image.cloneNode(true);
    clone.className = "page-transition-image";

    document.body.appendChild(overlay);
    document.body.appendChild(clone);

    document.body.classList.add("is-page-transitioning");

    gsap.set(clone, {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        borderRadius: 14
    });

    gsap.set(overlay, {
        opacity: 0
    });

    const tl = gsap.timeline({
        onComplete: () => {
            window.location.href = href;
        }
    });

    tl.to(".info.current--info", {
        opacity: 0,
        y: -20,
        duration: 0.25,
        ease: "power2.out"
    }, 0);

    tl.to(".cardList_btn", {
        opacity: 0,
        duration: 0.25,
        ease: "power2.out"
    }, 0);

    tl.to(overlay, {
        opacity: 0.45,
        duration: 0.35,
        ease: "power2.out"
    }, 0);

    tl.to(clone, {
        left: 0,
        top: 0,
        width: window.innerWidth,
        height: window.innerHeight,
        borderRadius: 0,
        duration: 0.85,
        ease: "power3.inOut"
    }, 0);

    tl.to(overlay, {
        opacity: 0.75,
        duration: 0.35,
        ease: "power2.out"
    }, 0.55);
}

setupPageTransition();

function restoreIndexStateAfterBack() {
    // 清除跳转动画残留状态
    document.body.classList.remove("is-page-transitioning");
    document.body.classList.remove("cursor-locked");

    // 删除跳转动画临时创建的遮罩和克隆图片
    document
        .querySelectorAll(".page-transition-overlay, .page-transition-image")
        .forEach(el => el.remove());

    // 停掉可能残留的 GSAP 动画
    gsap.killTweensOf(".info");
    gsap.killTweensOf(".card");
    gsap.killTweensOf(".cardList_btn");
    gsap.killTweensOf(".cursor-frame");

    // 清除 GSAP 写进去的内联样式
    gsap.set(".info", {
        clearProps: "opacity,transform"
    });

    gsap.set(".cardList_btn", {
        clearProps: "opacity,transform"
    });

    gsap.set(".cursor-frame", {
        clearProps: "opacity,width,height,left,top"
    });

    // 重置状态
    isAnimating = false;
    isCursorLocked = false;

    // 重新同步卡片、文字、背景
    updateClasses();
}

window.addEventListener("pageshow", () => {
    if (sessionStorage.getItem("needIndexReset") === "1") {
        sessionStorage.removeItem("needIndexReset");

        setTimeout(() => {
            restoreIndexStateAfterBack();
        }, 0);
    }
});