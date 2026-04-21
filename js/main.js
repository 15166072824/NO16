/**
 * 主入口文件
 * 协调各模块的初始化和交互
 */

(function() {
    'use strict';
    
    /**
     * 初始化所有模块
     */
    function initApp() {
        console.log('简约展示型官网初始化中...');
        
        if (typeof NavigationModule !== 'undefined') {
            NavigationModule.init();
            console.log('导航模块已初始化');
        }
        
        if (typeof CarouselModule !== 'undefined') {
            CarouselModule.init();
            console.log('轮播模块已初始化');
        }
        
        if (typeof ChartsModule !== 'undefined') {
            ChartsModule.init();
            console.log('图表模块已初始化');
        }
        
        if (typeof FormModule !== 'undefined') {
            FormModule.init();
            console.log('表单模块已初始化');
        }
        
        initScrollAnimations();
        
        console.log('简约展示型官网初始化完成！');
    }
    
    /**
     * 初始化滚动动画
     */
    function initScrollAnimations() {
        const sections = document.querySelectorAll('.section');
        
        const observerOptions = {
            root: null,
            rootMargin: '0px',
            threshold: 0.1
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('section-visible');
                }
            });
        }, observerOptions);
        
        sections.forEach(section => {
            observer.observe(section);
        });
    }
    
    /**
     * 页面加载完成后初始化
     */
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initApp);
    } else {
        initApp();
    }
    
    window.addEventListener('load', function() {
        console.log('页面资源加载完成');
    });
    
})();
