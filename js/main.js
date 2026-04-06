document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    initScrollEffects();
    initForm();
    initChart();
    initMobileMenu();
});

function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const navHeight = document.querySelector('.navbar').offsetHeight;
                const targetPosition = targetSection.offsetTop - navHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                document.querySelector('.nav-menu').classList.remove('active');
            }
        });
    });
}

function initScrollEffects() {
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', function() {
        let current = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            const navHeight = navbar.offsetHeight;
            
            if (window.scrollY >= sectionTop - navHeight - 100) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + current) {
                link.classList.add('active');
            }
        });
        
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.15)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
        }
        
        animateStats();
    });
}

function animateStats() {
    const statNumbers = document.querySelectorAll('.stat-number');
    const dataSection = document.querySelector('#data');
    const dataSectionTop = dataSection.offsetTop;
    const dataSectionHeight = dataSection.clientHeight;
    
    if (window.scrollY + window.innerHeight > dataSectionTop + 200) {
        statNumbers.forEach(stat => {
            const target = parseInt(stat.getAttribute('data-target'));
            const current = parseInt(stat.textContent);
            
            if (current < target) {
                const increment = Math.ceil(target / 50);
                const newCurrent = Math.min(current + increment, target);
                stat.textContent = newCurrent;
                
                if (newCurrent < target) {
                    setTimeout(() => animateStats(), 30);
                }
            }
        });
    }
}

function initChart() {
    const canvas = document.getElementById('chart');
    const ctx = canvas.getContext('2d');
    
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    
    const data = [65, 78, 90, 85, 95, 88, 92, 98, 94, 90, 96, 93];
    const labels = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    
    function drawChart() {
        const width = canvas.width;
        const height = canvas.height;
        const padding = 40;
        const chartWidth = width - padding * 2;
        const chartHeight = height - padding * 2;
        
        ctx.clearRect(0, 0, width, height);
        
        ctx.strokeStyle = '#e0e0e0';
        ctx.lineWidth = 1;
        
        for (let i = 0; i <= 5; i++) {
            const y = padding + (chartHeight / 5) * i;
            ctx.beginPath();
            ctx.moveTo(padding, y);
            ctx.lineTo(width - padding, y);
            ctx.stroke();
            
            ctx.fillStyle = '#666';
            ctx.font = '12px Microsoft YaHei';
            ctx.textAlign = 'right';
            ctx.fillText((100 - i * 20).toString(), padding - 10, y + 4);
        }
        
        const barWidth = chartWidth / data.length - 10;
        const maxValue = 100;
        
        data.forEach((value, index) => {
            const x = padding + (chartWidth / data.length) * index + 5;
            const barHeight = (value / maxValue) * chartHeight;
            const y = height - padding - barHeight;
            
            const gradient = ctx.createLinearGradient(x, y, x, height - padding);
            gradient.addColorStop(0, '#667eea');
            gradient.addColorStop(1, '#764ba2');
            
            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, barWidth, barHeight);
            
            ctx.fillStyle = '#666';
            ctx.font = '11px Microsoft YaHei';
            ctx.textAlign = 'center';
            ctx.fillText(labels[index], x + barWidth / 2, height - padding + 20);
        });
    }
    
    drawChart();
    
    window.addEventListener('resize', function() {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
        drawChart();
    });
}

function initForm() {
    const form = document.getElementById('contactForm');
    const modal = document.getElementById('modal');
    const closeBtn = document.querySelector('.close');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const messageInput = document.getElementById('message');
    
    const nameError = document.getElementById('nameError');
    const emailError = document.getElementById('emailError');
    const messageError = document.getElementById('messageError');
    
    function validateName() {
        const value = nameInput.value.trim();
        if (value.length < 2) {
            nameInput.classList.add('error');
            nameInput.classList.remove('success');
            nameError.classList.add('show');
            return false;
        } else {
            nameInput.classList.remove('error');
            nameInput.classList.add('success');
            nameError.classList.remove('show');
            return true;
        }
    }
    
    function validateEmail() {
        const value = emailInput.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            emailInput.classList.add('error');
            emailInput.classList.remove('success');
            emailError.classList.add('show');
            return false;
        } else {
            emailInput.classList.remove('error');
            emailInput.classList.add('success');
            emailError.classList.remove('show');
            return true;
        }
    }
    
    function validateMessage() {
        const value = messageInput.value.trim();
        if (value.length < 10) {
            messageInput.classList.add('error');
            messageInput.classList.remove('success');
            messageError.classList.add('show');
            return false;
        } else {
            messageInput.classList.remove('error');
            messageInput.classList.add('success');
            messageError.classList.remove('show');
            return true;
        }
    }
    
    nameInput.addEventListener('input', validateName);
    emailInput.addEventListener('input', validateEmail);
    messageInput.addEventListener('input', validateMessage);
    
    nameInput.addEventListener('blur', function() {
        if (nameInput.value.trim() === '') {
            nameInput.classList.remove('error', 'success');
            nameError.classList.remove('show');
        }
    });
    
    emailInput.addEventListener('blur', function() {
        if (emailInput.value.trim() === '') {
            emailInput.classList.remove('error', 'success');
            emailError.classList.remove('show');
        }
    });
    
    messageInput.addEventListener('blur', function() {
        if (messageInput.value.trim() === '') {
            messageInput.classList.remove('error', 'success');
            messageError.classList.remove('show');
        }
    });
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const isNameValid = validateName();
        const isEmailValid = validateEmail();
        const isMessageValid = validateMessage();
        
        if (isNameValid && isEmailValid && isMessageValid) {
            modal.style.display = 'block';
            form.reset();
            [nameInput, emailInput, messageInput].forEach(input => {
                input.classList.remove('success', 'error');
            });
        }
    });
    
    closeBtn.addEventListener('click', function() {
        modal.style.display = 'none';
    });
    
    window.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
}

function initMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    hamburger.addEventListener('click', function() {
        navMenu.classList.toggle('active');
    });
}