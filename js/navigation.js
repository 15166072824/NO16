/**
 * 导航模块
 * 实现导航栏切换和平滑滚动功能
 */

const NavigationModule = (function() {
    'use strict';
    
    // DOM元素
    let navToggle;
    let navMenu;
    let navLinks;
    let sections;
    
    // 配置
    const config = {
        scrollOffset: 70,
        activeClass: 'active'
    };
    
    /**
     * 初始化模块
     */
    function init() {
        cacheDOM();
        bindEvents();
        updateActiveNavLink();
    }
    
    /**
     * 缓存DOM元素
     */
    function cacheDOM() {
        navToggle = document.getElementById('navToggle');
        navMenu = document.getElementById('navMenu');
        navLinks = document.querySelectorAll('.nav-link');
        sections = document.querySelectorAll('section[id]');
    }
    
    /**
     * 绑定事件
     */
    function bindEvents() {
        if (navToggle) {
            navToggle.addEventListener('click', toggleMobileMenu);
        }
        
        navLinks.forEach(link => {
            link.addEventListener('click', handleNavClick);
        });
        
        window.addEventListener('scroll', throttle(updateActiveNavLink, 100));
    }
    
    /**
     * 切换移动端菜单
     */
    function toggleMobileMenu() {
        if (navToggle) {
            navToggle.classList.toggle(config.activeClass);
        }
        if (navMenu) {
            navMenu.classList.toggle(config.activeClass);
        }
    }
    
    /**
     * 关闭移动端菜单
     */
    function closeMobileMenu() {
        if (navToggle) {
            navToggle.classList.remove(config.activeClass);
        }
        if (navMenu) {
            navMenu.classList.remove(config.activeClass);
        }
    }
    
    /**
     * 处理导航点击
     * @param {Event} e - 点击事件
     */
    function handleNavClick(e) {
        const href = this.getAttribute('href');
        
        if (href && href.startsWith('#')) {
            e.preventDefault();
            
            closeMobileMenu();
            
            const targetId = href.substring(1);
            scrollToSection(targetId);
            
            setActiveLink(this);
        }
    }
    
    /**
     * 平滑滚动到指定区块
     * @param {string} sectionId - 区块ID
     */
    function scrollToSection(sectionId) {
        const targetSection = document.getElementById(sectionId);
        
        if (targetSection) {
            const sectionPosition = targetSection.getBoundingClientRect().top + window.pageYOffset;
            const offsetPosition = sectionPosition - config.scrollOffset;
            
            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    }
    
    /**
     * 设置活跃的导航链接
     * @param {HTMLElement} activeLink - 活跃的链接元素
     */
    function setActiveLink(activeLink) {
        navLinks.forEach(link => {
            link.classList.remove(config.activeClass);
        });
        
        if (activeLink) {
            activeLink.classList.add(config.activeClass);
        }
    }
    
    /**
     * 根据滚动位置更新活跃导航链接
     */
    function updateActiveNavLink() {
        const scrollPosition = window.scrollY + config.scrollOffset + 100;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                const correspondingLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);
                
                if (correspondingLink && !correspondingLink.classList.contains(config.activeClass)) {
                    setActiveLink(correspondingLink);
                }
            }
        });
    }
    
    /**
     * 节流函数
     * @param {Function} func - 要节流的函数
     * @param {number} limit - 时间限制(ms)
     * @returns {Function} 节流后的函数
     */
    function throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }
    
    // 公开API
    return {
        init: init,
        scrollToSection: scrollToSection
    };
})();

// 当DOM加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    if (typeof NavigationModule !== 'undefined') {
        NavigationModule.init();
    }
});
