/**
 * 轮播模块
 * 实现图片轮播展示功能
 */

const CarouselModule = (function() {
    'use strict';
    
    // DOM元素
    let carousel;
    let slides;
    let prevBtn;
    let nextBtn;
    let dots;
    
    // 状态
    let currentIndex = 0;
    let autoPlayInterval;
    let touchStartX = 0;
    let touchEndX = 0;
    
    // 配置
    const config = {
        autoPlay: true,
        autoPlayInterval: 5000,
        transitionDuration: 500,
        activeClass: 'active'
    };
    
    /**
     * 初始化模块
     */
    function init() {
        cacheDOM();
        
        if (!carousel || slides.length === 0) {
            return;
        }
        
        bindEvents();
        updateCarousel();
        
        if (config.autoPlay) {
            startAutoPlay();
        }
    }
    
    /**
     * 缓存DOM元素
     */
    function cacheDOM() {
        carousel = document.getElementById('carousel');
        slides = document.querySelectorAll('.carousel-slide');
        prevBtn = document.getElementById('prevBtn');
        nextBtn = document.getElementById('nextBtn');
        dots = document.querySelectorAll('.dot');
    }
    
    /**
     * 绑定事件
     */
    function bindEvents() {
        if (prevBtn) {
            prevBtn.addEventListener('click', handlePrevClick);
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', handleNextClick);
        }
        
        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => goToSlide(index));
        });
        
        if (carousel) {
            carousel.addEventListener('mouseenter', pauseAutoPlay);
            carousel.addEventListener('mouseleave', resumeAutoPlay);
            
            carousel.addEventListener('touchstart', handleTouchStart, { passive: true });
            carousel.addEventListener('touchend', handleTouchEnd, { passive: true });
        }
    }
    
    /**
     * 处理上一张按钮点击
     */
    function handlePrevClick() {
        prevSlide();
        resetAutoPlay();
    }
    
    /**
     * 处理下一张按钮点击
     */
    function handleNextClick() {
        nextSlide();
        resetAutoPlay();
    }
    
    /**
     * 切换到上一张
     */
    function prevSlide() {
        currentIndex = (currentIndex - 1 + slides.length) % slides.length;
        updateCarousel();
    }
    
    /**
     * 切换到下一张
     */
    function nextSlide() {
        currentIndex = (currentIndex + 1) % slides.length;
        updateCarousel();
    }
    
    /**
     * 跳转到指定幻灯片
     * @param {number} index - 幻灯片索引
     */
    function goToSlide(index) {
        if (index >= 0 && index < slides.length) {
            currentIndex = index;
            updateCarousel();
            resetAutoPlay();
        }
    }
    
    /**
     * 更新轮播显示
     */
    function updateCarousel() {
        slides.forEach((slide, index) => {
            if (index === currentIndex) {
                slide.classList.add(config.activeClass);
            } else {
                slide.classList.remove(config.activeClass);
            }
        });
        
        dots.forEach((dot, index) => {
            if (index === currentIndex) {
                dot.classList.add(config.activeClass);
            } else {
                dot.classList.remove(config.activeClass);
            }
        });
    }
    
    /**
     * 开始自动播放
     */
    function startAutoPlay() {
        if (autoPlayInterval) {
            clearInterval(autoPlayInterval);
        }
        
        autoPlayInterval = setInterval(() => {
            nextSlide();
        }, config.autoPlayInterval);
    }
    
    /**
     * 暂停自动播放
     */
    function pauseAutoPlay() {
        if (autoPlayInterval) {
            clearInterval(autoPlayInterval);
            autoPlayInterval = null;
        }
    }
    
    /**
     * 恢复自动播放
     */
    function resumeAutoPlay() {
        if (config.autoPlay && !autoPlayInterval) {
            startAutoPlay();
        }
    }
    
    /**
     * 重置自动播放
     */
    function resetAutoPlay() {
        if (config.autoPlay) {
            pauseAutoPlay();
            startAutoPlay();
        }
    }
    
    /**
     * 处理触摸开始
     * @param {TouchEvent} e - 触摸事件
     */
    function handleTouchStart(e) {
        if (e.changedTouches && e.changedTouches.length > 0) {
            touchStartX = e.changedTouches[0].screenX;
        }
    }
    
    /**
     * 处理触摸结束
     * @param {TouchEvent} e - 触摸事件
     */
    function handleTouchEnd(e) {
        if (e.changedTouches && e.changedTouches.length > 0) {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        }
    }
    
    /**
     * 处理滑动手势
     */
    function handleSwipe() {
        const swipeThreshold = 50;
        const swipeDistance = touchEndX - touchStartX;
        
        if (Math.abs(swipeDistance) > swipeThreshold) {
            if (swipeDistance > 0) {
                prevSlide();
            } else {
                nextSlide();
            }
            resetAutoPlay();
        }
    }
    
    // 公开API
    return {
        init: init,
        next: nextSlide,
        prev: prevSlide,
        goTo: goToSlide
    };
})();

// 当DOM加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    if (typeof CarouselModule !== 'undefined') {
        CarouselModule.init();
    }
});
