/**
 * Theme Maturity Worksheet
 * Displays maturity scatter plots, lifecycle analysis, and development patterns
 */

class ThemeMaturityWorksheet {
    constructor(dashboard) {
        this.dashboard = dashboard;
        this.selectedQuadrant = null;
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Will be implemented when the worksheet is loaded
    }

    async render(data) {
        console.log('🌱 Rendering Theme Maturity worksheet...');
        
        const container = document.getElementById('maturityContent');
        if (!container) return;

        // Create the worksheet layout
        container.innerHTML = this.createWorksheetHTML();

        try {
            await Promise.all([
                this.renderMaturityScatterPlot(data),
                this.renderLifecycleAnalysis(data),
                this.renderMaturityMetrics(data),
                this.renderDevelopmentTimeline(data)
            ]);
            
            this.initializeWorksheetEventListeners();
            console.log('✅ Theme Maturity rendered successfully');
        } catch (error) {
            console.error('❌ Theme Maturity rendering failed:', error);
        }
    }

    createWorksheetHTML() {
        return `
            <div class="maturity-controls">
                <div class="control-group">
                    <label>Maturity Metrics:</label>
                    <select id="maturityMetric" class="select-input">
                        <option value="age_activity">Age vs Recent Activity</option>
                        <option value="volume_growth">Volume vs Growth Rate</option>
                        <option value="quality_consistency">Quality vs Consistency</option>
                    </select>
                </div>
                <div class="control-group">
                    <label>Time Period:</label>
                    <select id="timePeriod" class="select-input">
                        <option value="all">All Time</option>
                        <option value="recent">Last 3 Years</option>
                        <option value="emerging">Last 2 Years</option>
                    </select>
                </div>
                <div class="control-group">
                    <button class="btn btn-sm" id="resetMaturityView">Reset View</button>
                </div>
            </div>

            <div class="maturity-grid">
                <!-- Maturity Scatter Plot -->
                <div class="chart-container maturity-scatter">
                    <div class="chart-header">
                        <h3>Theme Maturity Quadrants</h3>
                        <div class="chart-controls">
                            <button class="btn btn-sm" id="toggleQuadrantLabels">Toggle Labels</button>
                        </div>
                    </div>
                    <div class="chart-content">
                        <div id="maturityScatterPlot" class="chart-plot"></div>
                        <div class="quadrant-labels">
                            <div class="quadrant-label emerging">Emerging Themes</div>
                            <div class="quadrant-label growing">Growing Themes</div>
                            <div class="quadrant-label mature">Mature Themes</div>
                            <div class="quadrant-label declining">Declining Themes</div>
                        </div>
                    </div>
                </div>

                <!-- Lifecycle Analysis -->
                <div class="chart-container">
                    <div class="chart-header">
                        <h3>Theme Lifecycle Stages</h3>
                    </div>
                    <div class="chart-content">
                        <div id="lifecycleAnalysis" class="chart-plot"></div>
                    </div>
                </div>

                <!-- Maturity Metrics -->
                <div class="chart-container">
                    <div class="chart-header">
                        <h3>Maturity Metrics Summary</h3>
                    </div>
                    <div class="chart-content">
                        <div id="maturityMetrics" class="metrics-content"></div>
                    </div>
                </div>

                <!-- Development Timeline -->
                <div class="chart-container">
                    <div class="chart-header">
                        <h3>Theme Development Timeline</h3>
                        <div class="chart-controls">
                            <select id="timelineView" class="select-sm">
                                <option value="emergence">Theme Emergence</option>
                                <option value="growth">Growth Patterns</option>
                                <option value="milestones">Key Milestones</option>
                            </select>
                        </div>
                    </div>
                    <div class="chart-content">
                        <div id="developmentTimeline" class="chart-plot"></div>
                    </div>
                </div>
            </div>
        `;
    }

    initializeWorksheetEventListeners() {
        // Maturity metric selector
        document.getElementById('maturityMetric')?.addEventListener('change', (e) => {
            this.renderMaturityScatterPlot(this.dashboard.filteredData, e.target.value);
        });

        // Time period selector
        document.getElementById('timePeriod')?.addEventListener('change', (e) => {
            this.renderDevelopmentTimeline(this.dashboard.filteredData, e.target.value);
        });

        // Timeline view selector
        document.getElementById('timelineView')?.addEventListener('change', (e) => {
            this.renderDevelopmentTimeline(this.dashboard.filteredData, null, e.target.value);
        });

        // Toggle quadrant labels
        document.getElementById('toggleQuadrantLabels')?.addEventListener('click', () => {
            this.toggleQuadrantLabels();
        });

        // Reset view
        document.getElementById('resetMaturityView')?.addEventListener('click', () => {
            this.resetMaturityView();
        });
    }

    async renderMaturityScatterPlot(data, metric = 'age_activity') {
        const container = document.getElementById('maturityScatterPlot');
        if (!container) return;

        const scatterData = this.prepareMaturityData(data, metric);

        const trace = {
            x: scatterData.xValues,
            y: scatterData.yValues,
            text: scatterData.labels,
            mode: 'markers',
            type: 'scatter',
            marker: {
                size: scatterData.sizes,
                color: scatterData.colors,
                colorscale: [
                    [0, '#ff6b6b'],    // Declining - Red
                    [0.33, '#feca57'], // Emerging - Yellow
                    [0.66, '#48dbfb'], // Growing - Blue
                    [1, '#0be881']     // Mature - Green
                ],
                showscale: true,
                colorbar: {
                    title: 'Maturity Stage',
                    tickvals: [0.125, 0.375, 0.625, 0.875],
                    ticktext: ['Declining', 'Emerging', 'Growing', 'Mature']
                },
                line: {
                    width: 2,
                    color: '#fff'
                }
            },
            hovertemplate: '<b>%{text}</b><br>' +
                          `${scatterData.xLabel}: %{x:.1f}<br>` +
                          `${scatterData.yLabel}: %{y:.1f}<br>` +
                          'Publications: %{marker.size}<br>' +
                          '<extra></extra>'
        };

        const layout = {
            title: `Theme Maturity Analysis: ${scatterData.title}`,
            xaxis: {
                title: scatterData.xLabel,
                showgrid: true,
                zeroline: true,
                zerolinecolor: '#e1e5e9',
                gridcolor: '#f5f5f5'
            },
            yaxis: {
                title: scatterData.yLabel,
                showgrid: true,
                zeroline: true,
                zerolinecolor: '#e1e5e9',
                gridcolor: '#f5f5f5'
            },
            margin: { t: 60, b: 60, l: 80, r: 100 },
            font: { family: 'Inter' },
            hovermode: 'closest',
            shapes: this.getQuadrantLines(scatterData)
        };

        const config = {
            responsive: true,
            displayModeBar: false
        };

        Plotly.newPlot(container, [trace], layout, config);
    }

    prepareMaturityData(data, metric) {
        let xValues, yValues, xLabel, yLabel, title;

        switch (metric) {
            case 'volume_growth':
                xValues = data.map(d => d.publicationCount);
                yValues = data.map(d => this.calculateGrowthRate(d));
                xLabel = 'Publication Volume';
                yLabel = 'Growth Rate (%)';
                title = 'Volume vs Growth Rate';
                break;
            case 'quality_consistency':
                xValues = data.map(d => d.qualityScore);
                yValues = data.map(d => d.qualityStd ? (1 / d.qualityStd) * 10 : 10);
                xLabel = 'Average Quality Score';
                yLabel = 'Quality Consistency';
                title = 'Quality vs Consistency';
                break;
            default: // age_activity
                xValues = data.map(d => this.calculateThemeAge(d));
                yValues = data.map(d => this.calculateRecentActivity(d));
                xLabel = 'Theme Age (years)';
                yLabel = 'Recent Activity Score';
                title = 'Age vs Recent Activity';
        }

        return {
            xValues,
            yValues,
            xLabel,
            yLabel,
            title,
            labels: data.map(d => d.theme),
            sizes: data.map(d => Math.sqrt(d.publicationCount) * 3 + 5),
            colors: data.map(d => this.getMaturityStage(d, metric))
        };
    }

    calculateThemeAge(theme) {
        // Simulate theme age based on publication count and category
        if (theme.category === 'major') return 5 + Math.random() * 10;
        if (theme.category === 'medium') return 3 + Math.random() * 7;
        return 1 + Math.random() * 4;
    }

    calculateRecentActivity(theme) {
        // Simulate recent activity score
        return Math.random() * 100;
    }

    calculateGrowthRate(theme) {
        // Simulate growth rate based on theme characteristics
        if (theme.category === 'minor') return 20 + Math.random() * 50;
        if (theme.category === 'medium') return 5 + Math.random() * 25;
        return -5 + Math.random() * 15;
    }

    getMaturityStage(theme, metric) {
        // Simplified maturity classification
        if (theme.category === 'minor') return 0.25; // Emerging
        if (theme.category === 'medium') return 0.75; // Growing
        return theme.qualityScore > 4.0 ? 1.0 : 0.5; // Mature or Declining
    }

    getQuadrantLines(scatterData) {
        const xMid = (Math.max(...scatterData.xValues) + Math.min(...scatterData.xValues)) / 2;
        const yMid = (Math.max(...scatterData.yValues) + Math.min(...scatterData.yValues)) / 2;

        return [
            {
                type: 'line',
                x0: xMid, x1: xMid,
                y0: Math.min(...scatterData.yValues), y1: Math.max(...scatterData.yValues),
                line: { color: '#ddd', width: 1, dash: 'dash' }
            },
            {
                type: 'line',
                x0: Math.min(...scatterData.xValues), x1: Math.max(...scatterData.xValues),
                y0: yMid, y1: yMid,
                line: { color: '#ddd', width: 1, dash: 'dash' }
            }
        ];
    }

    renderLifecycleAnalysis(data) {
        const container = document.getElementById('lifecycleAnalysis');
        if (!container) return;

        const lifecycleData = this.analyzeLifecycleStages(data);

        const trace = {
            values: lifecycleData.values,
            labels: lifecycleData.labels,
            type: 'pie',
            hole: 0.3,
            marker: {
                colors: ['#ff6b6b', '#feca57', '#48dbfb', '#0be881'],
                line: { color: '#fff', width: 2 }
            },
            textinfo: 'label+percent+value',
            textposition: 'outside',
            hovertemplate: '<b>%{label}</b><br>' +
                          'Themes: %{value}<br>' +
                          'Percentage: %{percent}<br>' +
                          '<extra></extra>'
        };

        const layout = {
            title: 'Theme Lifecycle Distribution',
            showlegend: true,
            legend: {
                orientation: 'v',
                x: 1.02,
                y: 0.5
            },
            margin: { t: 50, b: 50, l: 50, r: 150 },
            font: { family: 'Inter' }
        };

        const config = {
            responsive: true,
            displayModeBar: false
        };

        Plotly.newPlot(container, [trace], layout, config);
    }

    analyzeLifecycleStages(data) {
        const stages = {
            'Emerging': 0,
            'Growing': 0,
            'Mature': 0,
            'Declining': 0
        };

        data.forEach(theme => {
            const stage = this.classifyLifecycleStage(theme);
            stages[stage]++;
        });

        return {
            labels: Object.keys(stages),
            values: Object.values(stages)
        };
    }

    classifyLifecycleStage(theme) {
        const age = this.calculateThemeAge(theme);
        const activity = this.calculateRecentActivity(theme);
        
        if (age < 3 && activity > 60) return 'Emerging';
        if (age < 7 && activity > 40) return 'Growing';
        if (age > 5 && activity > 30) return 'Mature';
        return 'Declining';
    }

    renderMaturityMetrics(data) {
        const container = document.getElementById('maturityMetrics');
        if (!container) return;

        const metrics = this.calculateMaturityMetrics(data);

        container.innerHTML = `
            <div class="metrics-grid">
                <div class="metric-card emerging">
                    <div class="metric-icon"><i class="fas fa-seedling"></i></div>
                    <div class="metric-content">
                        <div class="metric-value">${metrics.emerging}</div>
                        <div class="metric-label">Emerging Themes</div>
                        <div class="metric-detail">High growth potential</div>
                    </div>
                </div>
                <div class="metric-card growing">
                    <div class="metric-icon"><i class="fas fa-chart-line"></i></div>
                    <div class="metric-content">
                        <div class="metric-value">${metrics.growing}</div>
                        <div class="metric-label">Growing Themes</div>
                        <div class="metric-detail">Active development</div>
                    </div>
                </div>
                <div class="metric-card mature">
                    <div class="metric-icon"><i class="fas fa-trophy"></i></div>
                    <div class="metric-content">
                        <div class="metric-value">${metrics.mature}</div>
                        <div class="metric-label">Mature Themes</div>
                        <div class="metric-detail">Established research</div>
                    </div>
                </div>
                <div class="metric-card declining">
                    <div class="metric-icon"><i class="fas fa-exclamation-triangle"></i></div>
                    <div class="metric-content">
                        <div class="metric-value">${metrics.declining}</div>
                        <div class="metric-label">Declining Themes</div>
                        <div class="metric-detail">Needs attention</div>
                    </div>
                </div>
            </div>

            <div class="maturity-insights">
                <h4>Maturity Insights</h4>
                <div class="insights-grid">
                    <div class="insight-card">
                        <h5>Research Portfolio Balance</h5>
                        <p>Good mix of emerging (${metrics.emerging}) and mature (${metrics.mature}) themes indicates healthy research evolution.</p>
                    </div>
                    <div class="insight-card">
                        <h5>Growth Opportunities</h5>
                        <p>Focus on ${metrics.growing} growing themes for maximum impact and resource allocation.</p>
                    </div>
                    <div class="insight-card">
                        <h5>Risk Assessment</h5>
                        <p>${metrics.declining} themes showing decline may need strategic intervention or resource reallocation.</p>
                    </div>
                </div>
            </div>
        `;
    }

    calculateMaturityMetrics(data) {
        const stages = this.analyzeLifecycleStages(data);
        const stageMap = {};
        stages.labels.forEach((label, i) => {
            stageMap[label] = stages.values[i];
        });

        return {
            emerging: stageMap['Emerging'] || 0,
            growing: stageMap['Growing'] || 0,
            mature: stageMap['Mature'] || 0,
            declining: stageMap['Declining'] || 0
        };
    }

    renderDevelopmentTimeline(data, timePeriod = 'all', view = 'emergence') {
        const container = document.getElementById('developmentTimeline');
        if (!container) return;

        const timelineData = this.prepareTimelineData(data, timePeriod, view);

        const traces = timelineData.traces;

        const layout = {
            title: `Theme Development: ${timelineData.title}`,
            xaxis: {
                title: 'Year',
                type: 'date'
            },
            yaxis: {
                title: timelineData.yLabel
            },
            margin: { t: 60, b: 60, l: 80, r: 50 },
            font: { family: 'Inter' },
            hovermode: 'x unified',
            showlegend: true,
            legend: {
                orientation: 'h',
                y: -0.2
            }
        };

        const config = {
            responsive: true,
            displayModeBar: false
        };

        Plotly.newPlot(container, traces, layout, config);
    }

    prepareTimelineData(data, timePeriod, view) {
        const currentYear = new Date().getFullYear();
        const startYear = timePeriod === 'recent' ? currentYear - 3 : 
                         timePeriod === 'emerging' ? currentYear - 2 : 2015;
        
        const years = [];
        for (let year = startYear; year <= currentYear; year++) {
            years.push(year);
        }

        let traces, title, yLabel;

        switch (view) {
            case 'growth':
                traces = this.createGrowthTraces(data, years);
                title = 'Theme Growth Patterns';
                yLabel = 'Publications per Year';
                break;
            case 'milestones':
                traces = this.createMilestoneTraces(data, years);
                title = 'Key Research Milestones';
                yLabel = 'Milestone Events';
                break;
            default: // emergence
                traces = this.createEmergenceTraces(data, years);
                title = 'Theme Emergence Timeline';
                yLabel = 'New Themes Emerged';
        }

        return { traces, title, yLabel };
    }

    createEmergenceTraces(data, years) {
        const emergenceData = years.map(year => {
            // Simulate theme emergence
            return Math.floor(Math.random() * 5) + 1;
        });

        return [{
            x: years,
            y: emergenceData,
            type: 'scatter',
            mode: 'lines+markers',
            name: 'New Themes',
            line: { color: '#0066cc', width: 3 },
            marker: { size: 8, color: '#0066cc' }
        }];
    }

    createGrowthTraces(data, years) {
        const majorThemes = data.filter(d => d.category === 'major').slice(0, 3);
        
        return majorThemes.map((theme, i) => {
            const growthData = years.map(year => {
                // Simulate growth pattern
                const baseGrowth = 10 + i * 5;
                const yearFactor = (year - years[0]) * 2;
                const randomVariation = Math.random() * 10 - 5;
                return Math.max(0, baseGrowth + yearFactor + randomVariation);
            });

            return {
                x: years,
                y: growthData,
                type: 'scatter',
                mode: 'lines+markers',
                name: theme.theme,
                line: { width: 2 },
                marker: { size: 6 }
            };
        });
    }

    createMilestoneTraces(data, years) {
        // Create milestone events
        const milestones = [
            { year: 2020, event: 'COVID-19 Impact on Water Research', value: 15 },
            { year: 2021, event: 'Climate Change Focus Intensifies', value: 12 },
            { year: 2022, event: 'One Health Integration', value: 10 },
            { year: 2023, event: 'AI/ML in Water Research', value: 8 },
            { year: 2024, event: 'Sustainability Frameworks', value: 6 }
        ].filter(m => years.includes(m.year));

        return [{
            x: milestones.map(m => m.year),
            y: milestones.map(m => m.value),
            text: milestones.map(m => m.event),
            type: 'scatter',
            mode: 'markers+text',
            name: 'Key Milestones',
            marker: {
                size: 15,
                color: '#ff6b6b',
                symbol: 'star'
            },
            textposition: 'top center',
            textfont: { size: 10 }
        }];
    }

    toggleQuadrantLabels() {
        const labels = document.querySelector('.quadrant-labels');
        if (labels) {
            labels.style.display = labels.style.display === 'none' ? 'block' : 'none';
        }
    }

    resetMaturityView() {
        document.getElementById('maturityMetric').value = 'age_activity';
        document.getElementById('timePeriod').value = 'all';
        document.getElementById('timelineView').value = 'emergence';
        
        this.render(this.dashboard.filteredData);
    }
}

// Make available globally
window.ThemeMaturityWorksheet = ThemeMaturityWorksheet;
