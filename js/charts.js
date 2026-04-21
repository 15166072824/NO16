/**
 * 图表模块 - 完全动态自适应版本
 * 所有参数基于画布实际尺寸动态计算，实现流畅的连续适配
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
        
        scaling: {
            paddingLeftFactor: 0.15,
            paddingRightFactor: 0.05,
            paddingTopFactor: 0.08,
            paddingBottomFactor: 0.15,
            
            minPaddingLeft: 30,
            maxPaddingLeft: 80,
            minPaddingRight: 10,
            maxPaddingRight: 40,
            minPaddingTop: 15,
            maxPaddingTop: 40,
            minPaddingBottom: 25,
            maxPaddingBottom: 60,
            
            minFontSize: 8,
            maxFontSize: 14,
            fontSizeFactor: 0.03,
            
            minPointRadius: 3,
            maxPointRadius: 7,
            minLineWidth: 1.5,
            maxLineWidth: 3,
            
            pieRadiusFactor: 0.35,
            pieMinRadius: 25,
            pieMaxRadius: 100,
            
            barWidthFactor: 0.5,
            barMinWidth: 15,
            barMaxWidth: 60,
            
            legendItemMinWidth: 50,
            legendItemMaxWidth: 90,
            legendSpacing: 15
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
    const resizeDelay = 150;
    let isInitialized = false;
    let observer = null;
    
    function clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    }
    
    function linearScale(value, inMin, inMax, outMin, outMax) {
        if (inMax - inMin === 0) return outMin;
        return outMin + ((value - inMin) / (inMax - inMin)) * (outMax - outMin);
    }
    
    function calculateDynamicParams(canvasWidth, canvasHeight) {
        const minDimension = Math.min(canvasWidth, canvasHeight);
        const maxDimension = Math.max(canvasWidth, canvasHeight);
        
        const params = {
            width: canvasWidth,
            height: canvasHeight,
            minDimension,
            maxDimension
        };
        
        params.paddingLeft = clamp(
            canvasWidth * config.scaling.paddingLeftFactor,
            config.scaling.minPaddingLeft,
            config.scaling.maxPaddingLeft
        );
        
        params.paddingRight = clamp(
            canvasWidth * config.scaling.paddingRightFactor,
            config.scaling.minPaddingRight,
            config.scaling.maxPaddingRight
        );
        
        params.paddingTop = clamp(
            canvasHeight * config.scaling.paddingTopFactor,
            config.scaling.minPaddingTop,
            config.scaling.maxPaddingTop
        );
        
        params.paddingBottom = clamp(
            canvasHeight * config.scaling.paddingBottomFactor,
            config.scaling.minPaddingBottom,
            config.scaling.maxPaddingBottom
        );
        
        params.labelFontSize = clamp(
            minDimension * config.scaling.fontSizeFactor,
            config.scaling.minFontSize,
            config.scaling.maxFontSize
        );
        
        params.valueFontSize = Math.max(params.labelFontSize - 1, config.scaling.minFontSize);
        params.legendFontSize = Math.max(params.labelFontSize - 2, config.scaling.minFontSize);
        
        params.pointRadius = clamp(
            linearScale(minDimension, 100, 400, config.scaling.minPointRadius, config.scaling.maxPointRadius),
            config.scaling.minPointRadius,
            config.scaling.maxPointRadius
        );
        
        params.lineWidth = clamp(
            linearScale(minDimension, 100, 400, config.scaling.minLineWidth, config.scaling.maxLineWidth),
            config.scaling.minLineWidth,
            config.scaling.maxLineWidth
        );
        
        params.showValueLabels = canvasHeight > 150 && params.valueFontSize >= 9;
        params.showXAxisLabels = canvasWidth > 200 && params.labelFontSize >= 9;
        params.showYAxisLabels = canvasHeight > 120 && params.valueFontSize >= 8;
        
        params.showPiePercentageLabels = canvasWidth > 280 && minDimension > 150;
        params.pieLegendRows = Math.ceil(sampleData.pie.labels.length / 
            Math.max(1, Math.floor(canvasWidth / 80)));
        
        return params;
    }
    
    function calculateChartArea(params) {
        return {
            x: params.paddingLeft,
            y: params.paddingTop,
            width: params.width - params.paddingLeft - params.paddingRight,
            height: params.height - params.paddingTop - params.paddingBottom
        };
    }
    
    function init() {
        if (isInitialized) return;
        
        setupIntersectionObserver();
        drawAllCharts();
        bindEvents();
        
        isInitialized = true;
        console.log('图表模块已初始化（完全动态自适应版本）');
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
        
        const dpr = window.devicePixelRatio || 1;
        const wrapper = canvas.parentElement;
        
        let displayWidth = wrapper.clientWidth || canvas.offsetWidth || 300;
        let displayHeight = wrapper.clientHeight || canvas.offsetHeight || 200;
        
        if (displayWidth <= 0) displayWidth = 300;
        if (displayHeight <= 0) displayHeight = 200;
        
        canvas.width = displayWidth * dpr;
        canvas.height = displayHeight * dpr;
        
        canvas.style.width = displayWidth + 'px';
        canvas.style.height = displayHeight + 'px';
        
        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);
        
        const params = calculateDynamicParams(displayWidth, displayHeight);
        
        return {
            ctx,
            params,
            chartArea: calculateChartArea(params)
        };
    }
    
    function measureText(ctx, text, fontSize) {
        ctx.font = `${fontSize}px Microsoft YaHei`;
        return ctx.measureText(text).width;
    }
    
    function drawBarChart() {
        const canvas = document.getElementById('barChart');
        const setup = setupCanvas(canvas);
        if (!setup) return;
        
        const { ctx, params, chartArea } = setup;
        const data = sampleData.bar;
        
        if (chartArea.width <= 10 || chartArea.height <= 10) {
            console.warn('柱状图区域太小，跳过绘制');
            return;
        }
        
        ctx.clearRect(0, 0, params.width, params.height);
        
        const maxValue = Math.max(...data.values);
        const barCount = data.values.length;
        const barGroupWidth = chartArea.width / barCount;
        
        const barWidth = clamp(
            barGroupWidth * config.scaling.barWidthFactor,
            config.scaling.barMinWidth,
            Math.min(barGroupWidth * 0.8, config.scaling.barMaxWidth)
        );
        
        const gridLineCount = Math.max(3, Math.min(6, Math.floor(chartArea.height / 40)));
        drawGrid(ctx, chartArea, maxValue, gridLineCount, params);
        
        data.values.forEach((value, index) => {
            const barHeight = (value / maxValue) * chartArea.height;
            const x = chartArea.x + index * barGroupWidth + (barGroupWidth - barWidth) / 2;
            const y = chartArea.y + chartArea.height - barHeight;
            
            ctx.fillStyle = config.colors[index % config.colors.length];
            ctx.fillRect(x, y, barWidth, barHeight);
            
            if (params.showXAxisLabels) {
                ctx.fillStyle = config.textColor;
                ctx.font = `${params.labelFontSize}px Microsoft YaHei`;
                ctx.textAlign = 'center';
                
                const labelY = chartArea.y + chartArea.height + params.labelFontSize + 5;
                ctx.fillText(data.labels[index], x + barWidth / 2, labelY);
            }
            
            if (params.showValueLabels && barHeight > params.valueFontSize * 2) {
                ctx.fillStyle = '#333';
                ctx.font = `bold ${params.valueFontSize}px Microsoft YaHei`;
                ctx.textAlign = 'center';
                ctx.fillText(value.toString(), x + barWidth / 2, y - 4);
            }
        });
    }
    
    function drawLineChart() {
        const canvas = document.getElementById('lineChart');
        const setup = setupCanvas(canvas);
        if (!setup) return;
        
        const { ctx, params, chartArea } = setup;
        const data = sampleData.line;
        
        if (chartArea.width <= 10 || chartArea.height <= 10) {
            console.warn('折线图区域太小，跳过绘制');
            return;
        }
        
        ctx.clearRect(0, 0, params.width, params.height);
        
        const maxValue = Math.max(...data.values);
        const points = [];
        
        data.values.forEach((value, index) => {
            const x = chartArea.x + (index / (data.values.length - 1)) * chartArea.width;
            const y = chartArea.y + chartArea.height - (value / maxValue) * chartArea.height;
            points.push({ x, y, value });
        });
        
        const gridLineCount = Math.max(3, Math.min(6, Math.floor(chartArea.height / 40)));
        drawGrid(ctx, chartArea, maxValue, gridLineCount, params);
        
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
        ctx.fillStyle = 'rgba(52, 152, 219, 0.15)';
        ctx.fill();
        
        ctx.beginPath();
        ctx.strokeStyle = config.colors[0];
        ctx.lineWidth = params.lineWidth;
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
            ctx.arc(point.x, point.y, params.pointRadius, 0, Math.PI * 2);
            ctx.fillStyle = '#fff';
            ctx.fill();
            ctx.strokeStyle = config.colors[0];
            ctx.lineWidth = 2;
            ctx.stroke();
            
            if (params.showValueLabels && chartArea.height > 120) {
                ctx.fillStyle = '#333';
                ctx.font = `bold ${params.valueFontSize}px Microsoft YaHei`;
                ctx.textAlign = 'center';
                ctx.fillText(point.value.toString(), point.x, point.y - params.pointRadius - 4);
            }
            
            if (params.showXAxisLabels) {
                ctx.fillStyle = config.textColor;
                ctx.font = `${params.labelFontSize}px Microsoft YaHei`;
                ctx.textAlign = 'center';
                const labelY = chartArea.y + chartArea.height + params.labelFontSize + 5;
                ctx.fillText(data.labels[index], point.x, labelY);
            }
        });
    }
    
    function drawPieChart() {
        const canvas = document.getElementById('pieChart');
        const setup = setupCanvas(canvas);
        if (!setup) return;
        
        const { ctx, params } = setup;
        const data = sampleData.pie;
        
        if (params.width <= 20 || params.height <= 20) {
            console.warn('饼图区域太小，跳过绘制');
            return;
        }
        
        ctx.clearRect(0, 0, params.width, params.height);
        
        const total = data.values.reduce((sum, value) => sum + value, 0);
        
        const availableHeight = params.height - params.paddingTop - params.legendFontSize * 4 - 20;
        const availableWidth = params.width - params.paddingLeft - params.paddingRight;
        
        const radius = clamp(
            Math.min(availableWidth, availableHeight) * config.scaling.pieRadiusFactor,
            config.scaling.pieMinRadius,
            config.scaling.pieMaxRadius
        );
        
        const centerX = params.width / 2;
        const centerY = params.paddingTop + radius + 10;
        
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
            
            if (params.showPiePercentageLabels && sliceAngle > 0.15) {
                const midAngle = startAngle + sliceAngle / 2;
                const labelRadius = radius + params.legendFontSize + 8;
                const labelX = centerX + Math.cos(midAngle) * labelRadius;
                const labelY = centerY + Math.sin(midAngle) * labelRadius;
                
                ctx.fillStyle = config.textColor;
                ctx.font = `${params.legendFontSize}px Microsoft YaHei`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                
                const percentage = ((value / total) * 100).toFixed(1) + '%';
                ctx.fillText(percentage, labelX, labelY);
            }
            
            startAngle = endAngle;
        });
        
        drawPieLegendDynamic(ctx, params, data);
    }
    
    function drawPieLegendDynamic(ctx, params, data) {
        const totalLabels = data.labels.length;
        if (totalLabels === 0) return;
        
        const legendFontSize = params.legendFontSize;
        const markerSize = Math.max(8, legendFontSize * 0.8);
        const textSpacing = Math.max(4, legendFontSize * 0.4);
        const itemSpacing = Math.max(10, legendFontSize * 1.2);
        
        const itemWidths = data.labels.map(label => 
            markerSize + textSpacing + measureText(ctx, label, legendFontSize)
        );
        const maxItemWidth = Math.max(...itemWidths);
        
        const minItemsPerRow = 1;
        const maxItemsPerRow = Math.min(totalLabels, Math.max(1, Math.floor(params.width / (maxItemWidth + itemSpacing))));
        
        let bestItemsPerRow = maxItemsPerRow;
        let bestRowCount = Math.ceil(totalLabels / bestItemsPerRow);
        let bestTotalHeight = bestRowCount * (markerSize + 5);
        
        for (let testItems = maxItemsPerRow; testItems >= minItemsPerRow; testItems--) {
            const rowCount = Math.ceil(totalLabels / testItems);
            const itemsInLastRow = totalLabels % testItems || testItems;
            const rowWidth = testItems * maxItemWidth + (testItems - 1) * itemSpacing;
            const lastRowWidth = itemsInLastRow * maxItemWidth + (itemsInLastRow - 1) * itemSpacing;
            
            if (rowWidth <= params.width * 0.9 && lastRowWidth <= params.width * 0.9) {
                bestItemsPerRow = testItems;
                bestRowCount = rowCount;
                bestTotalHeight = rowCount * (markerSize + 5);
                break;
            }
        }
        
        const itemsPerRow = bestItemsPerRow;
        const rowCount = bestRowCount;
        
        const legendStartY = params.height - bestTotalHeight - 10;
        const totalRowWidth = itemsPerRow * maxItemWidth + (itemsPerRow - 1) * itemSpacing;
        const legendStartX = Math.max(10, (params.width - totalRowWidth) / 2);
        
        data.labels.forEach((label, index) => {
            const row = Math.floor(index / itemsPerRow);
            const col = index % itemsPerRow;
            
            const itemsInThisRow = (row === rowCount - 1 && totalLabels % itemsPerRow !== 0)
                ? totalLabels % itemsPerRow
                : itemsPerRow;
            
            const thisRowWidth = itemsInThisRow * maxItemWidth + (itemsInThisRow - 1) * itemSpacing;
            const thisRowStartX = Math.max(10, (params.width - thisRowWidth) / 2);
            
            const x = thisRowStartX + col * (maxItemWidth + itemSpacing);
            const y = legendStartY + row * (markerSize + 5);
            
            ctx.fillStyle = config.colors[index % config.colors.length];
            ctx.fillRect(x, y, markerSize, markerSize);
            
            ctx.fillStyle = config.textColor;
            ctx.font = `${legendFontSize}px Microsoft YaHei`;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, x + markerSize + textSpacing, y + markerSize / 2);
        });
    }
    
    function drawGrid(ctx, chartArea, maxValue, gridLines, params) {
        ctx.strokeStyle = config.gridColor;
        ctx.lineWidth = 1;
        
        for (let i = 0; i <= gridLines; i++) {
            const y = chartArea.y + (i / gridLines) * chartArea.height;
            const value = maxValue * (1 - i / gridLines);
            
            ctx.beginPath();
            ctx.moveTo(chartArea.x, y);
            ctx.lineTo(chartArea.x + chartArea.width, y);
            ctx.stroke();
            
            if (params.showYAxisLabels) {
                ctx.fillStyle = config.textColor;
                ctx.font = `${params.valueFontSize}px Microsoft YaHei`;
                ctx.textAlign = 'right';
                ctx.textBaseline = 'middle';
                ctx.fillText(Math.round(value).toString(), chartArea.x - 5, y);
            }
        }
        
        ctx.strokeStyle = config.axisColor;
        ctx.lineWidth = 1.5;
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
        calculateDynamicParams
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
