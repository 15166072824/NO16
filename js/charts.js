/**
 * 图表模块
 * 使用原生Canvas绘制数据图表
 */

const ChartsModule = (function() {
    'use strict';
    
    // 配置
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
        animationDuration: 800,
        padding: {
            top: 30,
            right: 30,
            bottom: 50,
            left: 60
        }
    };
    
    // 示例数据
    const sampleData = {
        bar: {
            labels: ['Q1', 'Q2', 'Q3', 'Q4'],
            values: [120, 180, 150, 220],
            title: '季度销售额(万元)'
        },
        line: {
            labels: ['1月', '2月', '3月', '4月', '5月', '6月'],
            values: [50, 80, 120, 180, 250, 320],
            title: '用户增长趋势'
        },
        pie: {
            labels: ['产品A', '产品B', '产品C', '产品D', '其他'],
            values: [35, 25, 20, 15, 5],
            title: '产品类型分布'
        }
    };
    
    /**
     * 初始化模块
     */
    function init() {
        drawBarChart();
        drawLineChart();
        drawPieChart();
    }
    
    /**
     * 绘制柱状图
     */
    function drawBarChart() {
        const canvas = document.getElementById('barChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const data = sampleData.bar;
        
        canvas.width = canvas.offsetWidth * 2;
        canvas.height = canvas.offsetHeight * 2;
        canvas.style.width = canvas.offsetWidth + 'px';
        canvas.style.height = canvas.offsetHeight + 'px';
        ctx.scale(2, 2);
        
        const width = canvas.offsetWidth;
        const height = canvas.offsetHeight;
        
        const chartArea = {
            x: config.padding.left,
            y: config.padding.top,
            width: width - config.padding.left - config.padding.right,
            height: height - config.padding.top - config.padding.bottom
        };
        
        const maxValue = Math.max(...data.values);
        const barCount = data.values.length;
        const barGroupWidth = chartArea.width / barCount;
        const barWidth = barGroupWidth * 0.6;
        
        ctx.clearRect(0, 0, width, height);
        
        drawGrid(ctx, chartArea, maxValue, 5);
        
        data.values.forEach((value, index) => {
            const barHeight = (value / maxValue) * chartArea.height;
            const x = chartArea.x + index * barGroupWidth + (barGroupWidth - barWidth) / 2;
            const y = chartArea.y + chartArea.height - barHeight;
            
            ctx.fillStyle = config.colors[index % config.colors.length];
            ctx.fillRect(x, y, barWidth, barHeight);
            
            ctx.fillStyle = config.textColor;
            ctx.font = '12px Microsoft YaHei';
            ctx.textAlign = 'center';
            ctx.fillText(data.labels[index], x + barWidth / 2, chartArea.y + chartArea.height + 20);
            
            ctx.fillStyle = '#333';
            ctx.font = 'bold 11px Microsoft YaHei';
            ctx.fillText(value.toString(), x + barWidth / 2, y - 8);
        });
    }
    
    /**
     * 绘制折线图
     */
    function drawLineChart() {
        const canvas = document.getElementById('lineChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const data = sampleData.line;
        
        canvas.width = canvas.offsetWidth * 2;
        canvas.height = canvas.offsetHeight * 2;
        canvas.style.width = canvas.offsetWidth + 'px';
        canvas.style.height = canvas.offsetHeight + 'px';
        ctx.scale(2, 2);
        
        const width = canvas.offsetWidth;
        const height = canvas.offsetHeight;
        
        const chartArea = {
            x: config.padding.left,
            y: config.padding.top,
            width: width - config.padding.left - config.padding.right,
            height: height - config.padding.top - config.padding.bottom
        };
        
        const maxValue = Math.max(...data.values);
        const points = [];
        
        data.values.forEach((value, index) => {
            const x = chartArea.x + (index / (data.values.length - 1)) * chartArea.width;
            const y = chartArea.y + chartArea.height - (value / maxValue) * chartArea.height;
            points.push({ x, y, value });
        });
        
        ctx.clearRect(0, 0, width, height);
        
        drawGrid(ctx, chartArea, maxValue, 5);
        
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
        ctx.lineWidth = 3;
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
        
        points.forEach((point, index) => {
            ctx.beginPath();
            ctx.arc(point.x, point.y, 6, 0, Math.PI * 2);
            ctx.fillStyle = '#fff';
            ctx.fill();
            ctx.strokeStyle = config.colors[0];
            ctx.lineWidth = 2;
            ctx.stroke();
            
            ctx.fillStyle = '#333';
            ctx.font = 'bold 11px Microsoft YaHei';
            ctx.textAlign = 'center';
            ctx.fillText(point.value.toString(), point.x, point.y - 12);
            
            ctx.fillStyle = config.textColor;
            ctx.font = '12px Microsoft YaHei';
            ctx.fillText(data.labels[index], point.x, chartArea.y + chartArea.height + 20);
        });
    }
    
    /**
     * 绘制饼图
     */
    function drawPieChart() {
        const canvas = document.getElementById('pieChart');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const data = sampleData.pie;
        
        canvas.width = canvas.offsetWidth * 2;
        canvas.height = canvas.offsetHeight * 2;
        canvas.style.width = canvas.offsetWidth + 'px';
        canvas.style.height = canvas.offsetHeight + 'px';
        ctx.scale(2, 2);
        
        const width = canvas.offsetWidth;
        const height = canvas.offsetHeight;
        
        const total = data.values.reduce((sum, value) => sum + value, 0);
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) / 2 - 60;
        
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
            
            const midAngle = startAngle + sliceAngle / 2;
            const labelRadius = radius + 25;
            const labelX = centerX + Math.cos(midAngle) * labelRadius;
            const labelY = centerY + Math.sin(midAngle) * labelRadius;
            
            ctx.fillStyle = config.textColor;
            ctx.font = '11px Microsoft YaHei';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            
            const percentage = ((value / total) * 100).toFixed(1) + '%';
            ctx.fillText(percentage, labelX, labelY);
            
            startAngle = endAngle;
        });
        
        const legendY = height - 25;
        const legendItemWidth = 80;
        const legendStartX = (width - data.labels.length * legendItemWidth) / 2;
        
        data.labels.forEach((label, index) => {
            const x = legendStartX + index * legendItemWidth;
            
            ctx.fillStyle = config.colors[index % config.colors.length];
            ctx.fillRect(x, legendY, 12, 12);
            
            ctx.fillStyle = config.textColor;
            ctx.font = '11px Microsoft YaHei';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, x + 18, legendY + 6);
        });
    }
    
    /**
     * 绘制网格和坐标轴
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     * @param {Object} chartArea - 图表区域
     * @param {number} maxValue - 最大值
     * @param {number} gridLines - 网格线数量
     */
    function drawGrid(ctx, chartArea, maxValue, gridLines) {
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
            ctx.font = '11px Microsoft YaHei';
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            ctx.fillText(Math.round(value).toString(), chartArea.x - 10, y);
        }
        
        ctx.strokeStyle = config.axisColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(chartArea.x, chartArea.y);
        ctx.lineTo(chartArea.x, chartArea.y + chartArea.height);
        ctx.lineTo(chartArea.x + chartArea.width, chartArea.y + chartArea.height);
        ctx.stroke();
    }
    
    // 公开API
    return {
        init: init,
        refresh: function() {
            drawBarChart();
            drawLineChart();
            drawPieChart();
        }
    };
})();

// 当DOM加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    if (typeof ChartsModule !== 'undefined') {
        ChartsModule.init();
    }
});

// 窗口大小改变时重新绘制图表
window.addEventListener('resize', function() {
    if (typeof ChartsModule !== 'undefined') {
        setTimeout(function() {
            ChartsModule.refresh();
        }, 100);
    }
});
