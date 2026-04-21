/**
 * 图表模块
 * 使用原生Canvas绘制数据图表
 * 优化版本：支持响应式适配、性能优化
 */

const ChartsModule = (function() {
    'use strict';
    
    const config = {
        colors: [
            '#3498db',
            '#e74c3c',
            '#2ecc71',
            '#f39c12',
            '#9b59b6',
            '#1abc9c'
        ],
        gridColor: '#e0e0e0',
        textColor: '#666',
        axisColor: '#999',
        padding: {
            desktop: { top: 30, right: 30, bottom: 50, left: 60 },
            mobile: { top: 20, right: 15, bottom: 40, left: 40 }
        },
        fonts: {
            desktop: { label: '12px', value: '11px', legend: '11px' },
            mobile: { label: '10px', value: '9px', legend: '9px' }
        }
    };
    
    const sampleData = {
        bar: {
            labels: ['Q1', 'Q2', 'Q3', 'Q4'],
            values: [120, 180, 150, 220]
        },
        line: {
            labels: ['1月', '2月', '3月', '4月', '5月', '6月'],
            values: [50, 80, 120, 180, 250, 320]
        },
        pie: {
            labels: ['产品A', '产品B', '产品C', '产品D', '其他'],
            values: [35, 25, 20, 15, 5]
        }
    };
    
    let resizeTimer = null;
    const resizeDelay = 200;
    
    let isInitialized = false;
    let observer = null;
    
    function getDeviceInfo() {
        const width = window.innerWidth;
        const isMobile = width <= 768;
        const dpr = window.devicePixelRatio || 1;
        
        return {
            isMobile,
            dpr,
            padding: isMobile ? config.padding.mobile : config.padding.desktop,
            fonts: isMobile ? config.fonts.mobile : config.fonts.desktop
        };
    }
    
    function init() {
        if (isInitialized) return;
        
        setupIntersectionObserver();
        drawAllCharts();
        bindEvents();
        
        isInitialized = true;
        console.log('图表模块已初始化（优化版本）');
    }
    
    function setupIntersectionObserver() {
        if ('IntersectionObserver' in window) {
            observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const chartId = entry.target.id;
                        redrawChart(chartId);
                    }
                });
            }, { threshold: 0.1 });
            
            ['barChart', 'lineChart', 'pieChart'].forEach(id => {
                const canvas = document.getElementById(id);
                if (canvas) {
                    observer.observe(canvas);
                }
            });
        }
    }
    
    function bindEvents() {
        window.addEventListener('resize', handleResize);
        document.addEventListener('visibilitychange', handleVisibilityChange);
    }
    
    function handleResize() {
        if (resizeTimer) {
            clearTimeout(resizeTimer);
        }
        
        resizeTimer = setTimeout(() => {
            drawAllCharts();
        }, resizeDelay);
    }
    
    function handleVisibilityChange() {
        if (document.visibilityState === 'visible') {
            drawAllCharts();
        }
    }
    
    function drawAllCharts() {
        try {
            drawBarChart();
            drawLineChart();
            drawPieChart();
        } catch (error) {
            console.error('图表绘制错误:', error);
        }
    }
    
    function redrawChart(chartId) {
        try {
            switch (chartId) {
                case 'barChart':
                    drawBarChart();
                    break;
                case 'lineChart':
                    drawLineChart();
                    break;
                case 'pieChart':
                    drawPieChart();
                    break;
            }
        } catch (error) {
            console.error(`重绘图表 ${chartId} 失败:`, error);
        }
    }
    
    function setupCanvas(canvas) {
        if (!canvas) return null;
        
        const device = getDeviceInfo();
        const wrapper = canvas.parentElement;
        
        const displayWidth = wrapper.clientWidth || canvas.offsetWidth || 300;
        const displayHeight = wrapper.clientHeight || canvas.offsetHeight || 200;
        
        canvas.width = displayWidth * device.dpr;
        canvas.height = displayHeight * device.dpr;
        
        canvas.style.width = displayWidth + 'px';
        canvas.style.height = displayHeight + 'px';
        
        const ctx = canvas.getContext('2d');
        ctx.scale(device.dpr, device.dpr);
        
        return {
            ctx,
            width: displayWidth,
            height: displayHeight,
            device
        };
    }
    
    function drawBarChart() {
        const canvas = document.getElementById('barChart');
        const setup = setupCanvas(canvas);
        if (!setup) return;
        
        const { ctx, width, height, device } = setup;
        const data = sampleData.bar;
        const padding = device.padding;
        
        const chartArea = {
            x: padding.left,
            y: padding.top,
            width: width - padding.left - padding.right,
            height: height - padding.top - padding.bottom
        };
        
        if (chartArea.width <= 0 || chartArea.height <= 0) {
            console.warn('柱状图区域太小，跳过绘制');
            return;
        }
        
        const maxValue = Math.max(...data.values);
        const barCount = data.values.length;
        const barGroupWidth = chartArea.width / barCount;
        const barWidth = Math.max(barGroupWidth * 0.6, 20);
        
        ctx.clearRect(0, 0, width, height);
        
        drawGrid(ctx, chartArea, maxValue, 5, device);
        
        data.values.forEach((value, index) => {
            const barHeight = (value / maxValue) * chartArea.height;
            const x = chartArea.x + index * barGroupWidth + (barGroupWidth - barWidth) / 2;
            const y = chartArea.y + chartArea.height - barHeight;
            
            ctx.fillStyle = config.colors[index % config.colors.length];
            ctx.fillRect(x, y, barWidth, barHeight);
            
            ctx.fillStyle = config.textColor;
            ctx.font = `${device.fonts.label} Microsoft YaHei`;
            ctx.textAlign = 'center';
            ctx.fillText(data.labels[index], x + barWidth / 2, chartArea.y + chartArea.height + 15);
            
            if (barHeight > 20) {
                ctx.fillStyle = '#333';
                ctx.font = `bold ${device.fonts.value} Microsoft YaHei`;
                ctx.fillText(value.toString(), x + barWidth / 2, y - 6);
            }
        });
    }
    
    function drawLineChart() {
        const canvas = document.getElementById('lineChart');
        const setup = setupCanvas(canvas);
        if (!setup) return;
        
        const { ctx, width, height, device } = setup;
        const data = sampleData.line;
        const padding = device.padding;
        
        const chartArea = {
            x: padding.left,
            y: padding.top,
            width: width - padding.left - padding.right,
            height: height - padding.top - padding.bottom
        };
        
        if (chartArea.width <= 0 || chartArea.height <= 0) {
            console.warn('折线图区域太小，跳过绘制');
            return;
        }
        
        const maxValue = Math.max(...data.values);
        const points = [];
        
        data.values.forEach((value, index) => {
            const x = chartArea.x + (index / (data.values.length - 1)) * chartArea.width;
            const y = chartArea.y + chartArea.height - (value / maxValue) * chartArea.height;
            points.push({ x, y, value });
        });
        
        ctx.clearRect(0, 0, width, height);
        
        drawGrid(ctx, chartArea, maxValue, 5, device);
        
        ctx.beginPath();
        ctx.moveTo(points[0].x, chartArea.y + chartArea.height);
        points.forEach((point, index) => {
            if (index === 0) {
                ctx.lineTo(point.x, point.y);
            } else {
                ctx.lineTo(point.x, point.y);
            }
        });
        ctx.lineTo(points[points.length - 1].x, chartArea.y + chartArea.height);
        ctx.closePath();
        ctx.fillStyle = 'rgba(52, 152, 219, 0.2)';
        ctx.fill();
        
        ctx.beginPath();
        ctx.strokeStyle = config.colors[0];
        ctx.lineWidth = device.isMobile ? 2 : 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        points.forEach((point, index) => {
            if (index === 0) {
                ctx.moveTo(point.x, point.y);
            } else {
                ctx.lineTo(point.x, point.y);
            }
        });
        ctx.stroke();
        
        const pointRadius = device.isMobile ? 4 : 6;
        points.forEach((point, index) => {
            ctx.beginPath();
            ctx.arc(point.x, point.y, pointRadius, 0, Math.PI * 2);
            ctx.fillStyle = '#fff';
            ctx.fill();
            ctx.strokeStyle = config.colors[0];
            ctx.lineWidth = 2;
            ctx.stroke();
            
            if (chartArea.height > 100) {
                ctx.fillStyle = '#333';
                ctx.font = `bold ${device.fonts.value} Microsoft YaHei`;
                ctx.textAlign = 'center';
                ctx.fillText(point.value.toString(), point.x, point.y - 10);
            }
            
            ctx.fillStyle = config.textColor;
            ctx.font = `${device.fonts.label} Microsoft YaHei`;
            ctx.fillText(data.labels[index], point.x, chartArea.y + chartArea.height + 15);
        });
    }
    
    function drawPieChart() {
        const canvas = document.getElementById('pieChart');
        const setup = setupCanvas(canvas);
        if (!setup) return;
        
        const { ctx, width, height, device } = setup;
        const data = sampleData.pie;
        
        const total = data.values.reduce((sum, value) => sum + value, 0);
        const centerX = width / 2;
        const centerY = height / 2 - 20;
        
        const minDimension = Math.min(width, height);
        const radius = Math.max(minDimension / 2 - (device.isMobile ? 50 : 60), 30);
        
        ctx.clearRect(0, 0, width, height);
        
        let startAngle = -Math.PI / 2;
        
        data.values.forEach((value, index) => {
            const sliceAngle = (value / total) * 2 * Math.PI;
            const endAngle = startAngle + sliceAngle;
            
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, startAngle, endAngle);
            ctx.closePath();
            ctx.fillStyle = config.colors[index % config.colors.length];
            ctx.fill();
            
            if (!device.isMobile && sliceAngle > 0.2) {
                const midAngle = startAngle + sliceAngle / 2;
                const labelRadius = radius + 20;
                const labelX = centerX + Math.cos(midAngle) * labelRadius;
                const labelY = centerY + Math.sin(midAngle) * labelRadius;
                
                ctx.fillStyle = config.textColor;
                ctx.font = `${device.fonts.legend} Microsoft YaHei`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                
                const percentage = ((value / total) * 100).toFixed(1) + '%';
                ctx.fillText(percentage, labelX, labelY);
            }
            
            startAngle = endAngle;
        });
        
        drawPieLegend(ctx, width, height, data, device);
    }
    
    function drawPieLegend(ctx, width, height, data, device) {
        const legendY = height - (device.isMobile ? 35 : 30);
        const totalLabels = data.labels.length;
        
        let legendItemWidth;
        if (device.isMobile) {
            legendItemWidth = width / Math.min(totalLabels, 3);
        } else {
            legendItemWidth = Math.min(80, width / totalLabels);
        }
        
        const itemsPerRow = device.isMobile ? 3 : totalLabels;
        const rows = Math.ceil(totalLabels / itemsPerRow);
        const startY = legendY - (rows - 1) * 18;
        
        data.labels.forEach((label, index) => {
            const row = Math.floor(index / itemsPerRow);
            const col = index % itemsPerRow;
            
            const rowItemWidth = (row === rows - 1 && totalLabels % itemsPerRow !== 0)
                ? width / (totalLabels % itemsPerRow)
                : width / itemsPerRow;
            
            const x = col * rowItemWidth + rowItemWidth / 2 - 30;
            const y = startY + row * 18;
            
            ctx.fillStyle = config.colors[index % config.colors.length];
            ctx.fillRect(x, y, 10, 10);
            
            ctx.fillStyle = config.textColor;
            ctx.font = `${device.fonts.legend} Microsoft YaHei`;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, x + 14, y + 5);
        });
    }
    
    function drawGrid(ctx, chartArea, maxValue, gridLines, device) {
        ctx.strokeStyle = config.gridColor;
        ctx.lineWidth = 1;
        
        for (let i = 0; i <= gridLines; i++) {
            const y = chartArea.y + (i / gridLines) * chartArea.height;
            const value = maxValue * (1 - i / gridLines);
            
            ctx.beginPath();
            ctx.moveTo(chartArea.x, y);
            ctx.lineTo(chartArea.x + chartArea.width, y);
            ctx.stroke();
            
            ctx.fillStyle = config.textColor;
            ctx.font = `${device.fonts.value} Microsoft YaHei`;
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            ctx.fillText(Math.round(value).toString(), chartArea.x - 8, y);
        }
        
        ctx.strokeStyle = config.axisColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(chartArea.x, chartArea.y);
        ctx.lineTo(chartArea.x, chartArea.y + chartArea.height);
        ctx.lineTo(chartArea.x + chartArea.width, chartArea.y + chartArea.height);
        ctx.stroke();
    }
    
    function refresh() {
        if (resizeTimer) {
            clearTimeout(resizeTimer);
        }
        drawAllCharts();
    }
    
    function destroy() {
        if (resizeTimer) {
            clearTimeout(resizeTimer);
            resizeTimer = null;
        }
        
        if (observer) {
            observer.disconnect();
            observer = null;
        }
        
        window.removeEventListener('resize', handleResize);
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        
        isInitialized = false;
    }
    
    return {
        init,
        refresh,
        destroy,
        getDeviceInfo
    };
})();

document.addEventListener('DOMContentLoaded', function() {
    if (typeof ChartsModule !== 'undefined') {
        ChartsModule.init();
    }
});

window.addEventListener('beforeunload', function() {
    if (typeof ChartsModule !== 'undefined' && typeof ChartsModule.destroy === 'function') {
        ChartsModule.destroy();
    }
});
