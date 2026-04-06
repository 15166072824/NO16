// 导航栏交互
function setupNavbar() {
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');
    const navItems = document.querySelectorAll('.nav-links a');

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', function() {
            navLinks.classList.toggle('active');
        });
    }

    // 高亮当前页面的导航链接
    const currentUrl = window.location.href;
    navItems.forEach(item => {
        if (currentUrl.includes(item.getAttribute('href'))) {
            item.classList.add('active');
        }
    });
}

// 轮播图功能
function setupCarousel() {
    const carouselItems = document.querySelectorAll('.carousel-item');
    const indicators = document.querySelectorAll('.carousel-indicators span');
    let currentIndex = 0;

    function showSlide(index) {
        carouselItems.forEach((item, i) => {
            item.classList.remove('active');
            indicators[i].classList.remove('active');
        });
        carouselItems[index].classList.add('active');
        indicators[index].classList.add('active');
        currentIndex = index;
    }

    function nextSlide() {
        const nextIndex = (currentIndex + 1) % carouselItems.length;
        showSlide(nextIndex);
    }

    // 自动轮播
    setInterval(nextSlide, 5000);

    // 点击指示器切换幻灯片
    indicators.forEach((indicator, index) => {
        indicator.addEventListener('click', () => showSlide(index));
    });
}

// 滚动效果
function setupScrollReveal() {
    const scrollElements = document.querySelectorAll('.scroll-reveal');

    function checkScroll() {
        scrollElements.forEach(element => {
            const elementTop = element.getBoundingClientRect().top;
            const windowHeight = window.innerHeight;

            if (elementTop < windowHeight * 0.85) {
                element.classList.add('active');
            }
        });
    }

    window.addEventListener('scroll', checkScroll);
    checkScroll(); // 初始检查
}

// 表单提交功能
function setupFormSubmission() {
    const form = document.querySelector('form');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();

            // 获取表单数据
            const formData = new FormData(form);
            const data = Object.fromEntries(formData);

            // 模拟表单提交
            console.log('表单数据:', data);

            // 显示成功消息
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = '提交成功！';
            submitBtn.style.backgroundColor = '#28a745';

            // 重置表单
            form.reset();

            // 恢复按钮状态
            setTimeout(() => {
                submitBtn.textContent = originalText;
                submitBtn.style.backgroundColor = '#007bff';
            }, 2000);
        });
    }
}

// 数据图表功能
function setupCharts() {
    const chartElements = document.querySelectorAll('.chart');
    chartElements.forEach(chart => {
        // 模拟图表数据
        const chartType = chart.dataset.type || 'bar';
        
        // 创建简单的图表
        if (chartType === 'bar') {
            createBarChart(chart);
        } else if (chartType === 'line') {
            createLineChart(chart);
        } else if (chartType === 'pie') {
            createPieChart(chart);
        }
    });
}

function createBarChart(chart) {
    const canvas = document.createElement('canvas');
    canvas.width = chart.clientWidth;
    canvas.height = chart.clientHeight;
    chart.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    const data = [65, 59, 80, 81, 56, 55, 40];
    const labels = ['一月', '二月', '三月', '四月', '五月', '六月', '七月'];
    const barWidth = canvas.width / data.length * 0.8;
    const maxValue = Math.max(...data);

    data.forEach((value, index) => {
        const barHeight = (value / maxValue) * (canvas.height - 40);
        const x = index * (canvas.width / data.length) + (canvas.width / data.length - barWidth) / 2;
        const y = canvas.height - barHeight - 20;

        ctx.fillStyle = '#007bff';
        ctx.fillRect(x, y, barWidth, barHeight);

        ctx.fillStyle = '#333';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(labels[index], x + barWidth / 2, canvas.height - 5);
    });
}

function createLineChart(chart) {
    const canvas = document.createElement('canvas');
    canvas.width = chart.clientWidth;
    canvas.height = chart.clientHeight;
    chart.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    const data = [65, 59, 80, 81, 56, 55, 40];
    const labels = ['一月', '二月', '三月', '四月', '五月', '六月', '七月'];
    const maxValue = Math.max(...data);

    ctx.beginPath();
    data.forEach((value, index) => {
        const x = (index / (data.length - 1)) * (canvas.width - 40) + 20;
        const y = canvas.height - (value / maxValue) * (canvas.height - 40) - 20;

        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    ctx.strokeStyle = '#007bff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 绘制数据点
    data.forEach((value, index) => {
        const x = (index / (data.length - 1)) * (canvas.width - 40) + 20;
        const y = canvas.height - (value / maxValue) * (canvas.height - 40) - 20;

        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        ctx.fillStyle = '#007bff';
        ctx.fill();
    });

    // 绘制标签
    labels.forEach((label, index) => {
        const x = (index / (data.length - 1)) * (canvas.width - 40) + 20;
        ctx.fillStyle = '#333';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(label, x, canvas.height - 5);
    });
}

function createPieChart(chart) {
    const canvas = document.createElement('canvas');
    canvas.width = chart.clientWidth;
    canvas.height = chart.clientHeight;
    chart.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    const data = [30, 20, 25, 25];
    const colors = ['#007bff', '#28a745', '#ffc107', '#dc3545'];
    const labels = ['产品A', '产品B', '产品C', '产品D'];
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 20;

    let startAngle = 0;
    data.forEach((value, index) => {
        const sliceAngle = (value / 100) * 2 * Math.PI;
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
        ctx.closePath();
        ctx.fillStyle = colors[index];
        ctx.fill();
        
        startAngle += sliceAngle;
    });

    // 绘制图例
    labels.forEach((label, index) => {
        const x = centerX + radius + 30;
        const y = 50 + index * 30;
        
        ctx.fillStyle = colors[index];
        ctx.fillRect(x, y - 10, 20, 20);
        
        ctx.fillStyle = '#333';
        ctx.font = '14px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`${label}: ${data[index]}%`, x + 30, y + 10);
    });
}

// 平滑滚动
function setupSmoothScroll() {
    const links = document.querySelectorAll('a[href^="#"]');
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

// 页面加载完成后执行
window.addEventListener('DOMContentLoaded', function() {
    setupNavbar();
    setupCarousel();
    setupScrollReveal();
    setupFormSubmission();
    setupCharts();
    setupSmoothScroll();
});