"use strict";
/**
 * mobile-showcase.js —— 主页移动端版本区块（Android / HarmonyOS）
 *
 * 效果：NeoWarp for Android 截图比"手机屏幕"窗口更高，
 * 截图在窗口内随页面滚动自下而上平移（视差）；
 * 滑动范围有限（range = 图片渲染高度 - 窗口高度），
 * 全程只露出截图约 2/3，区块升到视口上部时停稳。
 * 带轻微插值平滑；prefers-reduced-motion 时直接停用。
 */
(function initMobileShowcase() {
    const screen = document.querySelector('.hm-phone-screen');
    if (!screen) return;
    const img = screen.querySelector('img');
    if (!img) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let range = 0;          // 滑动总范围（px）
    let current = 0;        // 当前可见窗口顶部在图片内的偏移
    let target = 0;         // 目标偏移
    let ticking = false;

    const FALLBACK_RATIO = 1308 / 2813; /* assets/android-screenshot.png 宽高比 */

    function measure() {
        const rect = screen.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 10) return;
        let imgH = img.offsetHeight;
        if (!imgH || imgH < 10) {
            const ratio = (img.naturalWidth && img.naturalHeight)
                ? img.naturalWidth / img.naturalHeight
                : FALLBACK_RATIO;
            imgH = rect.width / ratio;
        }
        range = Math.max(0, Math.round(imgH - rect.height));
    }

    function computeTarget() {
        const rect = screen.getBoundingClientRect();
        const vh = window.innerHeight || 1;
        /* 屏幕顶边从视口底部(p=0)升至视口 30% 高度处(p=1)期间完成滑动 */
        const p = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.7)));
        target = range * (1 - p);
    }

    function render() {
        current += (target - current) * 0.16;
        if (Math.abs(target - current) < 0.5) {
            current = target;
        }
        img.style.transform = 'translate3d(0,' + (-current).toFixed(2) + 'px,0)';
    }

    function loop() {
        render();
        if (Math.abs(target - current) >= 0.5) {
            requestAnimationFrame(loop);
        } else {
            ticking = false;
        }
    }

    function onScroll() {
        computeTarget();
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(loop);
        }
    }

    function snap() {
        measure();
        computeTarget();
        current = target;
        render();
    }

    function start() {
        measure();
        current = range;        /* 初始：露出截图底部一段，随滚动上移 */
        computeTarget();
        current = target;
        render();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', snap, { passive: true });
    }

    if (img.complete && img.naturalWidth) {
        start();
    } else {
        img.addEventListener('load', start, { once: true });
        /* 图片加载失败时兜底：保持静态，不启用视差 */
        img.addEventListener('error', () => {}, { once: true });
    }
})();
