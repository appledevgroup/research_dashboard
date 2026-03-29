/**
 * Theme Quality Worksheet
 * Displays quality distribution, violin plots, and publication quality analysis
 */

class ThemeQualityWorksheet {
    constructor(dashboard) {
        this.dashboard = dashboard;
        this.sortBy = 'quality_desc';
        this.showOutliers = true;
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Will be implemented when the worksheet is loaded
    }

    async render(data) {
        console.log('⭐ Rendering Theme Quality worksheet...');
        
        const container = document.getElementById('qualityContent');
        if (!container) return;

        // Create the worksheet layout
        container.innerHTML = this.createWorksheetHTML();

        try {
            await Promise.all([
                this.renderQualityDistribution(data),
                this.renderQualityViolinPlot(data),
                this.renderQualityMetrics(data),
                this.renderQualityTrends(data)
            ]);
            
            this.initializeWorksheetEventListeners();
            console.log('✅ Theme Quality rendered successfully');
        } catch (error) {
            console.error('❌ Theme Quality rendering failed:', error);
        }
    }

    createWorksheetHTML() {
        return `
            <div class="quality-controls">
                <div class="control-group">
                    <label>Sort Themes By:</label>
                    <select id="qualitySort" class="select-input">
                        <option value="quality_desc">Quality Score (High to Low)</option>
                        <option value="quality_asc">Quality Score (Low to High)</option>
                        <option value="volume_desc">Publication Volume (High to Low)</option>
                        <option value="consistency">Quality Consistency</option>
                        <option value="alphabetical">Alphabetical</option>
                    </select>
                </div>
                <div class="control-group">
                    <label>
                        <input type="checkbox" id="showOutliers" checked>
                        Show Quality Outliers
                    </label>
                </div>
                <div class="control-group">
                    <label>Quality Threshold:</label>
                    <input type="range" id="qualityThreshold" min="1" max="5" step="0.1" value="3.5" class="slider">
                    <span id="thresholdValue">3.5</span>
                </div>
            </div>

            <div class="quality-grid">
                <!-- Quality Distribution -->
                <div class="chart-container">
                    <div class="chart-header">
                        <h3>Quality Score Distribution</h3>
                        <div class="chart-controls">
                            <select id="distributionType" class="select-sm">
                                <option value="histogram">Histogram</option>
                                <option value="box">Box Plot</option>
                                <option value="density">Density Plot</option>
                            </select>
                        </div>
                    </div>
                    <div class="chart-content">
                        <div id="qualityDistribution" class="chart-plot"></div>
                    </div>
                </div>

                <!-- Quality Violin Plot -->
                <div class="chart-container">
                    <div class="chart-header">
                        <h3>Quality by Theme Category</h3>
                        <div class="chart-controls">
                            <button class="btn btn-sm" id="toggleViolin">Switch to Box Plot</button>
                        </div>
                    </div>
                    <div class="chart-content">
                        <div id="qualityViolinPlot" class="chart-plot quality-violin"></div>
                    </div>
                </div>

                <!-- Quality Metrics -->
                <div class="chart-container">
                    <div class="chart-header">
                        <h3>Quality Metrics Summary</h3>
                    </div>
                    <div class="chart-content">
                        <div id="qualityMetrics" class="metrics-content"></div>
                    </div>
                </div>

                <!-- Quality Trends -->
                <div class="chart-container">
                    <div class="chart-header">
                        <h3>Quality vs Volume Analysis</h3>
                        <div class="chart-controls">
                            <select id="trendAnalysis" class="select-sm">
                                <option value="volume">Quality vs Volume</option>
                                <option value="consistency">Quality vs Consistency</option>
                                <option value="hub">Quality by Hub</option>
                            </select>
                        </div>
                    </div>
                    <div class="chart-content">
                        <div id="qualityTrends" class="chart-plot"></div>
                    </div>
                </div>
            </div>

            <!-- Quality Insights Panel -->
            <div class="quality-insights-panel">
                <h3>Quality Analysis Insights</h3>
                <div id="qualityInsights" class="insights-content"></div>
            </div>
        `;
    }

    initializeWorksheetEventListeners() {
        // Quality sort selector
        document.getElementById('qualitySort')?.addEventListener('change', (e) => {
            this.sortBy = e.target.value;
            this.renderQualityViolinPlot(this.dashboard.filteredData);
        });

        // Distribution type selector
        document.getElementById('distributionType')?.addEventListener('change', (e) => {
            this.renderQualityDistribution(this.dashboard.filteredData, e.target.value);
        });

        // Trend analysis selector
        document.getElementById('trendAnalysis')?.addEventListener('change', (e) => {
            this.renderQualityTrends(this.dashboard.filteredData, e.target.value);
        });

        // Show outliers toggle
        document.getElementById('showOutliers')?.addEventListener('change', (e) => {
            this.showOutliers = e.target.checked;
            this.renderQualityViolinPlot(this.dashboard.filteredData);
        });

        // Quality threshold slider
        document.getElementById('qualityThreshold')?.addEventListener('input', (e) => {
            const threshold = parseFloat(e.target.value);
            document.getElementById('thresholdValue').textContent = threshold.toFixed(1);
            this.updateQualityThreshold(threshold);
        });

        // Toggle violin/box plot
        document.getElementById('toggleViolin')?.addEventListener('click', () => {
            this.toggleViolinPlot();
        });
    }

    async renderQualityDistribution(data, type = 'histogram') {
        const container = document.getElementById('qualityDistribution');
        if (!container) return;

        const qualityScores = data.map(d => d.qualityScore);

        let trace;
        switch (type) {
            case 'box':
                trace = {
                    y: qualityScores,
                    type: 'box',
                    name: 'Quality Scores',
                    boxpoints: this.showOutliers ? 'outliers' : false,
                    marker: { color: '#0066cc' }
                };
                break;
            case 'density':
                trace = {
                    x: qualityScores,
                    type: 'histogram',
                    histnorm: 'probability density',
                    name: 'Quality Distribution',
                    marker: { color: '#0066cc', opacity: 0.7 },
                    nbinsx: 20
                };
                break;
            default: // histogram
                trace = {
                    x: qualityScores,
                    type: 'histogram',
                    name: 'Quality Scores',
                    marker: { 
                        color: '#0066cc',
                        line: { color: '#fff', width: 1 }
                    },
                    nbinsx: 15
                };
        }

        const layout = {
            title: `Quality Score ${type.charAt(0).toUpperCase() + type.slice(1)}`,
            xaxis: type === 'box' ? undefined : { title: 'Quality Score' },
            yaxis: { title: type === 'box' ? 'Quality Score' : 'Frequency' },
            margin: { t: 50, b: 50, l: 60, r: 50 },
            font: { family: 'Inter' },
            showlegend: false
        };

        const config = {
            responsive: true,
            displayModeBar: false
        };

        Plotly.newPlot(container, [trace], layout, config);
    }

    async renderQualityViolinPlot(data) {
        const container = document.getElementById('qualityViolinPlot');
        if (!container) return;

        // Sort data according to selected criteria
        const sortedData = this.sortThemesByQuality(data);

        // Group by category
        const categories = ['major', 'medium', 'minor'];
        const traces = categories.map(category => {
            const categoryData = sortedData.filter(d => d.category === category);
            const qualityScores = categoryData.map(d => d.qualityScore);
            
            return {
                y: qualityScores,
                type: 'violin',
                name: `${category.charAt(0).toUpperCase() + category.slice(1)} Themes`,
                box: { visible: true },
                points: this.showOutliers ? 'outliers' : false,
                meanline: { visible: true },
                marker: { color: this.getCategoryColor(category) },
                hovertemplate: '<b>%{fullData.name}</b><br>' +
                              'Quality Score: %{y:.2f}<br>' +
                              '<extra></extra>'
            };
        });

        const layout = {
            title: 'Quality Distribution by Theme Category',
            yaxis: { 
                title: 'Quality Score',
                range: [1, 5]
            },
            margin: { t: 50, b: 80, l: 60, r: 50 },
            font: { family: 'Inter' },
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

    sortThemesByQuality(data) {
        const sorted = [...data];
        
        switch (this.sortBy) {
            case 'quality_asc':
                return sorted.sort((a, b) => a.qualityScore - b.qualityScore);
            case 'volume_desc':
                return sorted.sort((a, b) => b.publicationCount - a.publicationCount);
            case 'consistency':
                return sorted.sort((a, b) => {
                    const aConsistency = a.qualityStd ? 1 / a.qualityStd : 10;
                    const bConsistency = b.qualityStd ? 1 / b.qualityStd : 10;
                    return bConsistency - aConsistency;
                });
            case 'alphabetical':
                return sorted.sort((a, b) => a.theme.localeCompare(b.theme));
            default: // quality_desc
                return sorted.sort((a, b) => b.qualityScore - a.qualityScore);
        }
    }

    getCategoryColor(category) {
        const colors = {
            major: '#1f77b4',
            medium: '#ff7f0e',
            minor: '#2ca02c'
        };
        return colors[category] || '#999';
    }

    renderQualityMetrics(data) {
        const container = document.getElementById('qualityMetrics');
        if (!container) return;

        const metrics = this.calculateQualityMetrics(data);

        container.innerHTML = `
            <div class="metrics-grid">
                <div class="metric-card">
                    <div class="metric-icon"><i class="fas fa-star"></i></div>
                    <div class="metric-content">
                        <div class="metric-value">${metrics.avgQuality.toFixed(2)}</div>
                        <div class="metric-label">Average Quality</div>
                        <div class="metric-detail">Across all themes</div>
                    </div>
                </div>
                <div class="metric-card">
                    <div class="metric-icon"><i class="fas fa-medal"></i></div>
                    <div class="metric-content">
                        <div class="metric-value">${metrics.highQuality}</div>
                        <div class="metric-label">High Quality Themes</div>
                        <div class="metric-detail">Score ≥ 4.0</div>
                    </div>
                </div>
                <div class="metric-card">
                    <div class="metric-icon"><i class="fas fa-chart-bar"></i></div>
                    <div class="metric-content">
                        <div class="metric-value">${metrics.qualityRange.toFixed(2)}</div>
                        <div class="metric-label">Quality Range</div>
                        <div class="metric-detail">${metrics.minQuality.toFixed(2)} - ${metrics.maxQuality.toFixed(2)}</div>
                    </div>
                </div>
                <div class="metric-card">
                    <div class="metric-icon"><i class="fas fa-balance-scale"></i></div>
                    <div class="metric-content">
                        <div class="metric-value">${metrics.consistency.toFixed(2)}</div>
                        <div class="metric-label">Quality Consistency</div>
                        <div class="metric-detail">Standard deviation</div>
                    </div>
                </div>
            </div>

            <div class="quality-breakdown">
                <h4>Quality Breakdown by Category</h4>
                <div class="breakdown-grid">
                    ${Object.entries(metrics.byCategory).map(([category, stats]) => `
                        <div class="breakdown-item">
                            <div class="breakdown-header">
                                <span class="category-badge ${category}">${category.charAt(0).toUpperCase() + category.slice(1)}</span>
                                <span class="theme-count">${stats.count} themes</span>
                            </div>
                            <div class="breakdown-stats">
                                <div class="stat">Avg: ${stats.avg.toFixed(2)}</div>
                                <div class="stat">Range: ${stats.min.toFixed(2)}-${stats.max.toFixed(2)}</div>
                                <div class="stat">High Quality: ${stats.highQuality}</div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    calculateQualityMetrics(data) {
        const qualityScores = data.map(d => d.qualityScore);
        const avgQuality = qualityScores.reduce((sum, score) => sum + score, 0) / qualityScores.length;
        const minQuality = Math.min(...qualityScores);
        const maxQuality = Math.max(...qualityScores);
        const qualityRange = maxQuality - minQuality;
        const highQuality = qualityScores.filter(score => score >= 4.0).length;
        
        // Calculate standard deviation
        const variance = qualityScores.reduce((sum, score) => sum + Math.pow(score - avgQuality, 2), 0) / qualityScores.length;
        const consistency = Math.sqrt(variance);

        // Calculate by category
        const byCategory = {};
        ['major', 'medium', 'minor'].forEach(category => {
            const categoryData = data.filter(d => d.category === category);
            const categoryScores = categoryData.map(d => d.qualityScore);
            
            if (categoryScores.length > 0) {
                byCategory[category] = {
                    count: categoryScores.length,
                    avg: categoryScores.reduce((sum, score) => sum + score, 0) / categoryScores.length,
                    min: Math.min(...categoryScores),
                    max: Math.max(...categoryScores),
                    highQuality: categoryScores.filter(score => score >= 4.0).length
                };
            }
        });

        return {
            avgQuality,
            minQuality,
            maxQuality,
            qualityRange,
            highQuality,
            consistency,
            byCategory
        };
    }

    renderQualityTrends(data, analysis = 'volume') {
        const container = document.getElementById('qualityTrends');
        if (!container) return;

        switch (analysis) {
            case 'consistency':
                this.renderQualityConsistencyPlot(container, data);
                break;
            case 'hub':
                this.renderQualityByHubPlot(container, data);
                break;
            default: // volume
                this.renderQualityVsVolumePlot(container, data);
        }
    }

    renderQualityVsVolumePlot(container, data) {
        const trace = {
            x: data.map(d => d.publicationCount),
            y: data.map(d => d.qualityScore),
            text: data.map(d => d.theme),
            mode: 'markers',
            type: 'scatter',
            marker: {
                size: data.map(d => Math.sqrt(d.publicationCount) * 2 + 5),
                color: data.map(d => this.getCategoryColor(d.category)),
                opacity: 0.7,
                line: { width: 1, color: '#fff' }
            },
            hovertemplate: '<b>%{text}</b><br>' +
                          'Publications: %{x}<br>' +
                          'Quality Score: %{y:.2f}<br>' +
                          '<extra></extra>'
        };

        const layout = {
            title: 'Quality vs Publication Volume',
            xaxis: { 
                title: 'Publication Count',
                type: 'log'
            },
            yaxis: { 
                title: 'Quality Score',
                range: [1, 5]
            },
            margin: { t: 50, b: 60, l: 60, r: 50 },
            font: { family: 'Inter' },
            hovermode: 'closest'
        };

        const config = {
            responsive: true,
            displayModeBar: false
        };

        Plotly.newPlot(container, [trace], layout, config);
    }

    renderQualityConsistencyPlot(container, data) {
        const trace = {
            x: data.map(d => d.qualityScore),
            y: data.map(d => d.qualityStd || Math.random() * 0.5 + 0.2),
            text: data.map(d => d.theme),
            mode: 'markers',
            type: 'scatter',
            marker: {
                size: 10,
                color: data.map(d => this.getCategoryColor(d.category)),
                opacity: 0.7
            },
            hovertemplate: '<b>%{text}</b><br>' +
                          'Quality Score: %{x:.2f}<br>' +
                          'Quality Std Dev: %{y:.2f}<br>' +
                          '<extra></extra>'
        };

        const layout = {
            title: 'Quality Score vs Consistency',
            xaxis: { title: 'Average Quality Score' },
            yaxis: { title: 'Quality Standard Deviation' },
            margin: { t: 50, b: 60, l: 60, r: 50 },
            font: { family: 'Inter' },
            hovermode: 'closest'
        };

        const config = {
            responsive: true,
            displayModeBar: false
        };

        Plotly.newPlot(container, [trace], layout, config);
    }

    renderQualityByHubPlot(container, data) {
        const hubs = [...new Set(data.map(d => d.hub))];
        const traces = hubs.map(hub => {
            const hubData = data.filter(d => d.hub === hub);
            const qualityScores = hubData.map(d => d.qualityScore);
            
            return {
                y: qualityScores,
                type: 'box',
                name: hub,
                boxpoints: 'outliers'
            };
        });

        const layout = {
            title: 'Quality Distribution by Research Hub',
            yaxis: { 
                title: 'Quality Score',
                range: [1, 5]
            },
            margin: { t: 50, b: 80, l: 60, r: 50 },
            font: { family: 'Inter' },
            showlegend: false
        };

        const config = {
            responsive: true,
            displayModeBar: false
        };

        Plotly.newPlot(container, traces, layout, config);
    }

    updateQualityThreshold(threshold) {
        // Update visualizations based on quality threshold
        console.log(`Quality threshold updated to: ${threshold}`);
        // This would trigger re-rendering with threshold highlighting
    }

    toggleViolinPlot() {
        // Toggle between violin and box plot
        const button = document.getElementById('toggleViolin');
        if (button) {
            const isViolin = button.textContent.includes('Box');
            button.textContent = isViolin ? 'Switch to Violin Plot' : 'Switch to Box Plot';
            // Re-render with different plot type
            this.renderQualityViolinPlot(this.dashboard.filteredData);
        }
    }
}

// Make available globally
window.ThemeQualityWorksheet = ThemeQualityWorksheet;
