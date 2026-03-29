/**
 * Hub Evolution Worksheet
 * Shows timeline trends and development patterns for research hubs
 */

class HubEvolutionWorksheet {
    constructor(dashboard) {
        this.dashboard = dashboard;
        this.timelineView = 'publications'; // 'publications', 'themes', 'faculty'
        this.selectedHubs = [];
    }
    
    render() {
        this.renderEvolutionContent();
        this.renderTimelineChart();
        this.renderTrendAnalysis();
    }
    
    renderEvolutionContent() {
        const container = document.getElementById('evolutionContent');
        
        container.innerHTML = `
            <div class="evolution-controls">
                <div class="control-group">
                    <label>Timeline View:</label>
                    <select id="timelineView" class="select-input">
                        <option value="publications">Publication Trends</option>
                        <option value="themes">Theme Evolution</option>
                        <option value="faculty">Faculty Growth</option>
                        <option value="impact">Impact Metrics</option>
                    </select>
                </div>
                
                <div class="control-group">
                    <label>Hub Selection:</label>
                    <div class="hub-toggles" id="hubToggles">
                        ${this.renderHubToggles()}
                    </div>
                </div>
                
                <div class="control-group">
                    <label>Time Period:</label>
                    <select id="timePeriod" class="select-input">
                        <option value="all">All Years (2020-2024)</option>
                        <option value="recent">Recent (2022-2024)</option>
                        <option value="early">Early Period (2020-2022)</option>
                    </select>
                </div>
                
                <button class="btn btn-secondary" id="exportTimeline">
                    <i class="fas fa-download"></i> Export Timeline
                </button>
            </div>
            
            <div class="evolution-timeline">
                <h4>Hub Evolution Timeline</h4>
                <div id="evolutionTimelineChart" class="chart-plot" style="height: 400px;"></div>
            </div>
            
            <div class="trend-analysis">
                <h4>Trend Analysis</h4>
                <div class="trend-grid" id="trendGrid"></div>
            </div>
            
            <div class="milestone-timeline">
                <h4>Key Milestones & Events</h4>
                <div id="milestoneTimeline" class="milestone-container"></div>
            </div>
            
            <div class="growth-metrics">
                <h4>Growth Metrics Summary</h4>
                <div id="growthMetrics" class="metrics-summary"></div>
            </div>
        `;
        
        this.initEvolutionControls();
        this.selectedHubs = Object.keys(this.dashboard.filteredData.hubs);
    }
    
    renderHubToggles() {
        const hubs = Object.keys(this.dashboard.filteredData.hubs);
        return hubs.map(hub => {
            const displayName = hub === 'None/General' ? 'General' : hub;
            const color = this.dashboard.getHubColor(hub);
            return `
                <label class="hub-toggle">
                    <input type="checkbox" value="${hub}" checked>
                    <span class="toggle-indicator" style="background-color: ${color}"></span>
                    ${displayName}
                </label>
            `;
        }).join('');
    }
    
    initEvolutionControls() {
        // Timeline view selector
        document.getElementById('timelineView').addEventListener('change', (e) => {
            this.timelineView = e.target.value;
            this.renderTimelineChart();
        });
        
        // Hub toggles
        document.querySelectorAll('#hubToggles input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.updateSelectedHubs();
                this.renderTimelineChart();
            });
        });
        
        // Time period selector
        document.getElementById('timePeriod').addEventListener('change', () => {
            this.renderTimelineChart();
        });
        
        // Export timeline
        document.getElementById('exportTimeline').addEventListener('click', () => {
            this.exportTimelineData();
        });
    }
    
    updateSelectedHubs() {
        this.selectedHubs = [];
        document.querySelectorAll('#hubToggles input[type="checkbox"]:checked').forEach(checkbox => {
            this.selectedHubs.push(checkbox.value);
        });
    }
    
    renderTimelineChart() {
        const container = document.getElementById('evolutionTimelineChart');
        
        switch (this.timelineView) {
            case 'publications':
                this.renderPublicationTimeline(container);
                break;
            case 'themes':
                this.renderThemeEvolution(container);
                break;
            case 'faculty':
                this.renderFacultyGrowth(container);
                break;
            case 'impact':
                this.renderImpactMetrics(container);
                break;
        }
    }
    
    renderPublicationTimeline(container) {
        const years = [2020, 2021, 2022, 2023, 2024];
        const traces = [];
        
        this.selectedHubs.forEach(hub => {
            const hubData = this.dashboard.filteredData.hubs[hub];
            const timelineData = this.dashboard.data.timeline[hub] || this.generateTimelineData(hub, years);
            
            traces.push({
                x: years,
                y: timelineData.map(d => d.publications),
                type: 'scatter',
                mode: 'lines+markers',
                name: hub === 'None/General' ? 'General' : hub,
                line: {
                    color: this.dashboard.getHubColor(hub),
                    width: 3
                },
                marker: {
                    size: 8,
                    color: this.dashboard.getHubColor(hub)
                },
                hovertemplate: '<b>%{fullData.name}</b><br>' +
                              'Year: %{x}<br>' +
                              'Publications: %{y}<br>' +
                              '<extra></extra>'
            });
        });
        
        const layout = {
            title: 'Publication Trends Over Time',
            xaxis: {
                title: 'Year',
                tickmode: 'array',
                tickvals: years
            },
            yaxis: {
                title: 'Number of Publications'
            },
            margin: { t: 50, b: 60, l: 60, r: 20 },
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)',
            showlegend: true,
            legend: { x: 0, y: 1.1, orientation: 'h' }
        };
        
        Plotly.newPlot(container, traces, layout, { responsive: true, displayModeBar: false });
    }
    
    renderThemeEvolution(container) {
        // Show how research themes have evolved over time
        const years = [2020, 2021, 2022, 2023, 2024];
        const traces = [];
        
        // Sample theme evolution data
        const themeEvolution = {
            'Water Quality': [20, 25, 30, 35, 40],
            'Climate Change': [15, 18, 22, 28, 35],
            'Public Health': [18, 22, 25, 30, 32],
            'Sustainability': [12, 15, 18, 20, 25],
            'Water Management': [16, 18, 20, 22, 24]
        };
        
        Object.entries(themeEvolution).forEach(([theme, values]) => {
            traces.push({
                x: years,
                y: values,
                type: 'scatter',
                mode: 'lines+markers',
                name: theme,
                stackgroup: 'one',
                hovertemplate: '<b>%{fullData.name}</b><br>' +
                              'Year: %{x}<br>' +
                              'Publications: %{y}<br>' +
                              '<extra></extra>'
            });
        });
        
        const layout = {
            title: 'Research Theme Evolution',
            xaxis: {
                title: 'Year',
                tickmode: 'array',
                tickvals: years
            },
            yaxis: {
                title: 'Publications per Theme'
            },
            margin: { t: 50, b: 60, l: 60, r: 20 },
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)',
            showlegend: true,
            legend: { x: 0, y: 1.1, orientation: 'h' }
        };
        
        Plotly.newPlot(container, traces, layout, { responsive: true, displayModeBar: false });
    }
    
    renderFacultyGrowth(container) {
        const years = [2020, 2021, 2022, 2023, 2024];
        const traces = [];
        
        this.selectedHubs.forEach(hub => {
            // Generate sample faculty growth data
            const baseCount = this.dashboard.filteredData.hubs[hub].faculty.length;
            const growthData = years.map((year, index) => {
                return Math.max(1, baseCount - 2 + index);
            });
            
            traces.push({
                x: years,
                y: growthData,
                type: 'scatter',
                mode: 'lines+markers',
                name: hub === 'None/General' ? 'General' : hub,
                line: {
                    color: this.dashboard.getHubColor(hub),
                    width: 3
                },
                marker: {
                    size: 8,
                    color: this.dashboard.getHubColor(hub)
                }
            });
        });
        
        const layout = {
            title: 'Faculty Growth Over Time',
            xaxis: {
                title: 'Year',
                tickmode: 'array',
                tickvals: years
            },
            yaxis: {
                title: 'Number of Active Faculty'
            },
            margin: { t: 50, b: 60, l: 60, r: 20 },
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)',
            showlegend: true,
            legend: { x: 0, y: 1.1, orientation: 'h' }
        };
        
        Plotly.newPlot(container, traces, layout, { responsive: true, displayModeBar: false });
    }
    
    renderImpactMetrics(container) {
        const years = [2020, 2021, 2022, 2023, 2024];
        const traces = [];
        
        this.selectedHubs.forEach(hub => {
            // Generate sample impact metrics (citations, h-index, etc.)
            const impactData = years.map((year, index) => {
                return 50 + (index * 10) + Math.random() * 20;
            });
            
            traces.push({
                x: years,
                y: impactData,
                type: 'scatter',
                mode: 'lines+markers',
                name: hub === 'None/General' ? 'General' : hub,
                line: {
                    color: this.dashboard.getHubColor(hub),
                    width: 3
                },
                marker: {
                    size: 8,
                    color: this.dashboard.getHubColor(hub)
                }
            });
        });
        
        const layout = {
            title: 'Research Impact Trends',
            xaxis: {
                title: 'Year',
                tickmode: 'array',
                tickvals: years
            },
            yaxis: {
                title: 'Impact Score'
            },
            margin: { t: 50, b: 60, l: 60, r: 20 },
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)',
            showlegend: true,
            legend: { x: 0, y: 1.1, orientation: 'h' }
        };
        
        Plotly.newPlot(container, traces, layout, { responsive: true, displayModeBar: false });
    }
    
    renderTrendAnalysis() {
        const container = document.getElementById('trendGrid');
        
        const trends = this.selectedHubs.map(hub => {
            const hubData = this.dashboard.filteredData.hubs[hub];
            const timelineData = this.dashboard.data.timeline[hub] || this.generateTimelineData(hub, [2020, 2021, 2022, 2023, 2024]);
            
            // Calculate growth rate
            const firstYear = timelineData[0].publications;
            const lastYear = timelineData[timelineData.length - 1].publications;
            const growthRate = ((lastYear - firstYear) / firstYear * 100).toFixed(1);
            
            return {
                hub: hub === 'None/General' ? 'General' : hub,
                color: this.dashboard.getHubColor(hub),
                trend: hubData.trend,
                growthRate: growthRate,
                totalPublications: hubData.publications,
                peakYear: 2023, // Sample data
                avgYearlyGrowth: (growthRate / 4).toFixed(1)
            };
        });
        
        container.innerHTML = trends.map(trend => `
            <div class="trend-card">
                <div class="trend-header">
                    <h5 style="color: ${trend.color}">${trend.hub}</h5>
                    <span class="trend-badge ${trend.trend}">${trend.trend}</span>
                </div>
                <div class="trend-metrics">
                    <div class="metric">
                        <span class="metric-value">${trend.growthRate}%</span>
                        <span class="metric-label">5-Year Growth</span>
                    </div>
                    <div class="metric">
                        <span class="metric-value">${trend.avgYearlyGrowth}%</span>
                        <span class="metric-label">Avg Yearly Growth</span>
                    </div>
                    <div class="metric">
                        <span class="metric-value">${trend.peakYear}</span>
                        <span class="metric-label">Peak Year</span>
                    </div>
                </div>
            </div>
        `).join('');
        
        this.renderMilestoneTimeline();
        this.renderGrowthMetrics();
    }
    
    renderMilestoneTimeline() {
        const container = document.getElementById('milestoneTimeline');
        
        // Sample milestone data
        const milestones = [
            { year: 2020, event: 'Water Alliance Research Initiative Launched', type: 'launch' },
            { year: 2021, event: 'FEW Hub Established', type: 'hub' },
            { year: 2022, event: 'One Health Hub Integration', type: 'hub' },
            { year: 2023, event: 'Major Climate Research Grant Awarded', type: 'funding' },
            { year: 2024, event: 'Cross-Hub Collaboration Program Initiated', type: 'collaboration' }
        ];
        
        container.innerHTML = `
            <div class="milestone-track">
                ${milestones.map(milestone => `
                    <div class="milestone-item ${milestone.type}">
                        <div class="milestone-year">${milestone.year}</div>
                        <div class="milestone-event">${milestone.event}</div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    renderGrowthMetrics() {
        const container = document.getElementById('growthMetrics');
        
        // Calculate overall growth metrics
        const totalPublications = this.selectedHubs.reduce((sum, hub) => {
            return sum + this.dashboard.filteredData.hubs[hub].publications;
        }, 0);
        
        const avgGrowthRate = this.selectedHubs.reduce((sum, hub) => {
            const hubData = this.dashboard.filteredData.hubs[hub];
            return sum + (hubData.trend === 'growing' ? 15 : hubData.trend === 'stable' ? 5 : -5);
        }, 0) / this.selectedHubs.length;
        
        container.innerHTML = `
            <div class="summary-metrics">
                <div class="summary-metric">
                    <div class="summary-value">${totalPublications.toLocaleString()}</div>
                    <div class="summary-label">Total Publications</div>
                </div>
                <div class="summary-metric">
                    <div class="summary-value">${avgGrowthRate.toFixed(1)}%</div>
                    <div class="summary-label">Average Growth Rate</div>
                </div>
                <div class="summary-metric">
                    <div class="summary-value">${this.selectedHubs.length}</div>
                    <div class="summary-label">Active Hubs</div>
                </div>
                <div class="summary-metric">
                    <div class="summary-value">5</div>
                    <div class="summary-label">Years of Data</div>
                </div>
            </div>
        `;
    }
    
    generateTimelineData(hub, years) {
        const hubData = this.dashboard.filteredData.hubs[hub];
        const basePublications = hubData.publications / years.length;
        
        return years.map((year, index) => ({
            year,
            publications: Math.floor(basePublications * (0.8 + Math.random() * 0.4))
        }));
    }
    
    exportTimelineData() {
        const exportData = {
            timestamp: new Date().toISOString(),
            timelineView: this.timelineView,
            selectedHubs: this.selectedHubs,
            data: this.dashboard.data.timeline
        };
        
        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `hub-evolution-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

// Make available globally
window.HubEvolutionWorksheet = HubEvolutionWorksheet;
