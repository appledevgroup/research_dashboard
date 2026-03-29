/**
 * Hub Comparison Worksheet
 * Provides side-by-side analysis and comparison of selected research hubs
 */

class HubComparisonWorksheet {
    constructor(dashboard) {
        this.dashboard = dashboard;
        this.selectedHubs = [];
        this.maxComparisons = 3;
    }
    
    render() {
        this.renderComparisonSelector();
        this.renderComparisonCharts();
    }
    
    renderComparisonSelector() {
        const container = document.getElementById('comparisonContent');
        
        container.innerHTML = `
            <div class="comparison-selector">
                <h3>Select Hubs to Compare</h3>
                <div class="hub-selector">
                    <label>Hub 1:</label>
                    <select id="hubSelect1" class="hub-select">
                        <option value="">Select a hub...</option>
                        ${this.getHubOptions()}
                    </select>
                    
                    <label>Hub 2:</label>
                    <select id="hubSelect2" class="hub-select">
                        <option value="">Select a hub...</option>
                        ${this.getHubOptions()}
                    </select>
                    
                    <label>Hub 3 (Optional):</label>
                    <select id="hubSelect3" class="hub-select">
                        <option value="">Select a hub...</option>
                        ${this.getHubOptions()}
                    </select>
                    
                    <button class="btn btn-primary" id="compareBtn">Compare Selected Hubs</button>
                </div>
            </div>
            
            <div class="comparison-results" id="comparisonResults">
                <p class="text-muted">Select hubs above to see detailed comparison analysis.</p>
            </div>
        `;
        
        this.initComparisonControls();
    }
    
    getHubOptions() {
        const availableHubs = Object.keys(this.dashboard.filteredData.hubs);
        return availableHubs.map(hub => {
            const displayName = hub === 'None/General' ? 'General' : hub;
            return `<option value="${hub}">${displayName}</option>`;
        }).join('');
    }
    
    initComparisonControls() {
        // Hub selection dropdowns
        ['hubSelect1', 'hubSelect2', 'hubSelect3'].forEach(selectId => {
            const select = document.getElementById(selectId);
            if (select) {
                select.addEventListener('change', () => this.updateSelectedHubs());
            }
        });
        
        // Compare button
        const compareBtn = document.getElementById('compareBtn');
        if (compareBtn) {
            compareBtn.addEventListener('click', () => this.performComparison());
        }
    }
    
    updateSelectedHubs() {
        this.selectedHubs = [];
        
        ['hubSelect1', 'hubSelect2', 'hubSelect3'].forEach(selectId => {
            const select = document.getElementById(selectId);
            if (select && select.value) {
                this.selectedHubs.push(select.value);
            }
        });
        
        // Enable/disable compare button
        const compareBtn = document.getElementById('compareBtn');
        if (compareBtn) {
            compareBtn.disabled = this.selectedHubs.length < 2;
        }
    }
    
    performComparison() {
        if (this.selectedHubs.length < 2) {
            alert('Please select at least 2 hubs to compare.');
            return;
        }
        
        this.renderComparisonResults();
    }
    
    renderComparisonResults() {
        const container = document.getElementById('comparisonResults');
        
        container.innerHTML = `
            <div class="comparison-grid">
                <div class="comparison-chart">
                    <h4>Publication Volume Comparison</h4>
                    <div id="volumeComparisonChart" class="chart-plot" style="height: 300px;"></div>
                </div>
                
                <div class="comparison-chart">
                    <h4>Research Theme Distribution</h4>
                    <div id="themeComparisonChart" class="chart-plot" style="height: 300px;"></div>
                </div>
                
                <div class="comparison-chart">
                    <h4>Hub Characteristics Radar</h4>
                    <div id="radarComparisonChart" class="chart-plot" style="height: 300px;"></div>
                </div>
                
                <div class="comparison-chart">
                    <h4>Comparative Metrics Table</h4>
                    <div id="metricsTable" class="metrics-table"></div>
                </div>
            </div>
            
            <div class="venn-diagram-container">
                <h4>Shared vs Unique Research Themes</h4>
                <div id="vennDiagram" class="chart-plot" style="height: 400px;"></div>
            </div>
        `;
        
        this.renderVolumeComparison();
        this.renderThemeComparison();
        this.renderRadarComparison();
        this.renderMetricsTable();
        this.renderVennDiagram();
    }
    
    renderVolumeComparison() {
        const container = document.getElementById('volumeComparisonChart');
        
        const hubNames = this.selectedHubs.map(hub => hub === 'None/General' ? 'General' : hub);
        const publications = this.selectedHubs.map(hub => this.dashboard.filteredData.hubs[hub].publications);
        const colors = this.selectedHubs.map(hub => this.dashboard.getHubColor(hub));
        
        const data = [{
            x: hubNames,
            y: publications,
            type: 'bar',
            marker: {
                color: colors,
                line: { color: '#ffffff', width: 1 }
            },
            text: publications.map(p => p.toLocaleString()),
            textposition: 'auto',
            hovertemplate: '<b>%{x}</b><br>Publications: %{y}<extra></extra>'
        }];
        
        const layout = {
            title: '',
            xaxis: { title: 'Research Hub' },
            yaxis: { title: 'Number of Publications' },
            margin: { t: 20, b: 60, l: 60, r: 20 },
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)'
        };
        
        Plotly.newPlot(container, data, layout, { responsive: true, displayModeBar: false });
    }
    
    renderThemeComparison() {
        const container = document.getElementById('themeComparisonChart');
        
        // Create stacked bar chart showing top themes for each hub
        const allThemes = new Set();
        this.selectedHubs.forEach(hub => {
            this.dashboard.filteredData.hubs[hub].themes.forEach(theme => allThemes.add(theme));
        });
        
        const topThemes = Array.from(allThemes).slice(0, 8); // Show top 8 themes
        const traces = [];
        
        this.selectedHubs.forEach((hub, index) => {
            const hubThemes = this.dashboard.filteredData.hubs[hub].themes;
            const values = topThemes.map(theme => hubThemes.includes(theme) ? 1 : 0);
            
            traces.push({
                x: topThemes,
                y: values,
                type: 'bar',
                name: hub === 'None/General' ? 'General' : hub,
                marker: { color: this.dashboard.getHubColor(hub) }
            });
        });
        
        const layout = {
            title: '',
            xaxis: { title: 'Research Themes', tickangle: -45 },
            yaxis: { title: 'Hub Coverage' },
            barmode: 'group',
            margin: { t: 20, b: 100, l: 60, r: 20 },
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)',
            showlegend: true,
            legend: { x: 0, y: 1.1, orientation: 'h' }
        };
        
        Plotly.newPlot(container, traces, layout, { responsive: true, displayModeBar: false });
    }
    
    renderRadarComparison() {
        const container = document.getElementById('radarComparisonChart');
        
        const categories = ['Publication Volume', 'Theme Diversity', 'Faculty Count', 'Growth Rate', 'Collaboration'];
        const traces = [];
        
        this.selectedHubs.forEach(hub => {
            const hubData = this.dashboard.filteredData.hubs[hub];
            const maxPubs = Math.max(...this.selectedHubs.map(h => this.dashboard.filteredData.hubs[h].publications));
            
            // Normalize metrics to 0-100 scale
            const values = [
                (hubData.publications / maxPubs) * 100, // Publication Volume
                (hubData.themes.length / 10) * 100, // Theme Diversity (max 10)
                (hubData.faculty.length / 5) * 100, // Faculty Count (max 5 shown)
                hubData.trend === 'growing' ? 80 : hubData.trend === 'stable' ? 50 : 20, // Growth Rate
                Math.random() * 60 + 40 // Collaboration (placeholder)
            ];
            
            traces.push({
                type: 'scatterpolar',
                r: values,
                theta: categories,
                fill: 'toself',
                name: hub === 'None/General' ? 'General' : hub,
                line: { color: this.dashboard.getHubColor(hub) },
                fillcolor: this.dashboard.getHubColor(hub) + '40'
            });
        });
        
        const layout = {
            polar: {
                radialaxis: {
                    visible: true,
                    range: [0, 100]
                }
            },
            margin: { t: 20, b: 20, l: 20, r: 20 },
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)',
            showlegend: true,
            legend: { x: 0, y: 1.1, orientation: 'h' }
        };
        
        Plotly.newPlot(container, traces, layout, { responsive: true, displayModeBar: false });
    }
    
    renderMetricsTable() {
        const container = document.getElementById('metricsTable');
        
        let tableHTML = `
            <table class="comparison-table">
                <thead>
                    <tr>
                        <th>Metric</th>
                        ${this.selectedHubs.map(hub => `<th>${hub === 'None/General' ? 'General' : hub}</th>`).join('')}
                    </tr>
                </thead>
                <tbody>
        `;
        
        const metrics = [
            {
                name: 'Total Publications',
                getValue: (hub) => this.dashboard.filteredData.hubs[hub].publications.toLocaleString()
            },
            {
                name: 'Research Themes',
                getValue: (hub) => this.dashboard.filteredData.hubs[hub].themes.length
            },
            {
                name: 'Active Faculty',
                getValue: (hub) => this.dashboard.filteredData.hubs[hub].faculty.length
            },
            {
                name: 'Growth Trend',
                getValue: (hub) => this.dashboard.filteredData.hubs[hub].trend.charAt(0).toUpperCase() + this.dashboard.filteredData.hubs[hub].trend.slice(1)
            },
            {
                name: 'Top Theme',
                getValue: (hub) => this.dashboard.filteredData.hubs[hub].themes[0]
            }
        ];
        
        metrics.forEach(metric => {
            tableHTML += `
                <tr>
                    <td class="metric-name">${metric.name}</td>
                    ${this.selectedHubs.map(hub => `<td>${metric.getValue(hub)}</td>`).join('')}
                </tr>
            `;
        });
        
        tableHTML += '</tbody></table>';
        container.innerHTML = tableHTML;
    }
    
    renderVennDiagram() {
        const container = document.getElementById('vennDiagram');
        
        if (this.selectedHubs.length === 2) {
            this.renderTwoWayVenn(container);
        } else if (this.selectedHubs.length === 3) {
            this.renderThreeWayVenn(container);
        } else {
            container.innerHTML = '<p class="text-muted">Venn diagram available for 2-3 hub comparison.</p>';
        }
    }
    
    renderTwoWayVenn(container) {
        const hub1Themes = new Set(this.dashboard.filteredData.hubs[this.selectedHubs[0]].themes);
        const hub2Themes = new Set(this.dashboard.filteredData.hubs[this.selectedHubs[1]].themes);
        
        const intersection = new Set([...hub1Themes].filter(x => hub2Themes.has(x)));
        const hub1Only = new Set([...hub1Themes].filter(x => !hub2Themes.has(x)));
        const hub2Only = new Set([...hub2Themes].filter(x => !hub1Themes.has(x)));
        
        const hub1Name = this.selectedHubs[0] === 'None/General' ? 'General' : this.selectedHubs[0];
        const hub2Name = this.selectedHubs[1] === 'None/General' ? 'General' : this.selectedHubs[1];
        
        container.innerHTML = `
            <div class="venn-summary">
                <div class="venn-stats">
                    <div class="venn-stat">
                        <div class="venn-value">${hub1Only.size}</div>
                        <div class="venn-label">Unique to ${hub1Name}</div>
                    </div>
                    <div class="venn-stat">
                        <div class="venn-value">${intersection.size}</div>
                        <div class="venn-label">Shared Themes</div>
                    </div>
                    <div class="venn-stat">
                        <div class="venn-value">${hub2Only.size}</div>
                        <div class="venn-label">Unique to ${hub2Name}</div>
                    </div>
                </div>
                
                <div class="theme-lists">
                    <div class="theme-column">
                        <h5>${hub1Name} Only</h5>
                        <div class="theme-items">
                            ${Array.from(hub1Only).slice(0, 5).map(theme => `<span class="theme-badge">${theme}</span>`).join('')}
                        </div>
                    </div>
                    
                    <div class="theme-column">
                        <h5>Shared</h5>
                        <div class="theme-items">
                            ${Array.from(intersection).slice(0, 5).map(theme => `<span class="theme-badge shared">${theme}</span>`).join('')}
                        </div>
                    </div>
                    
                    <div class="theme-column">
                        <h5>${hub2Name} Only</h5>
                        <div class="theme-items">
                            ${Array.from(hub2Only).slice(0, 5).map(theme => `<span class="theme-badge">${theme}</span>`).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
    
    renderThreeWayVenn(container) {
        // Simplified three-way comparison
        const allThemes = new Set();
        const hubThemes = this.selectedHubs.map(hub => new Set(this.dashboard.filteredData.hubs[hub].themes));
        
        hubThemes.forEach(themes => {
            themes.forEach(theme => allThemes.add(theme));
        });
        
        const sharedByAll = Array.from(allThemes).filter(theme => 
            hubThemes.every(hubSet => hubSet.has(theme))
        );
        
        const hubNames = this.selectedHubs.map(hub => hub === 'None/General' ? 'General' : hub);
        
        container.innerHTML = `
            <div class="three-way-comparison">
                <div class="shared-themes">
                    <h5>Themes Shared by All Hubs (${sharedByAll.length})</h5>
                    <div class="theme-items">
                        ${sharedByAll.slice(0, 8).map(theme => `<span class="theme-badge shared">${theme}</span>`).join('')}
                    </div>
                </div>
                
                <div class="hub-unique-themes">
                    ${this.selectedHubs.map((hub, index) => {
                        const uniqueThemes = Array.from(hubThemes[index]).filter(theme => 
                            !hubThemes.filter((_, i) => i !== index).some(otherSet => otherSet.has(theme))
                        );
                        
                        return `
                            <div class="unique-column">
                                <h5>${hubNames[index]} Unique (${uniqueThemes.length})</h5>
                                <div class="theme-items">
                                    ${uniqueThemes.slice(0, 5).map(theme => `<span class="theme-badge">${theme}</span>`).join('')}
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }
}

// Make available globally
window.HubComparisonWorksheet = HubComparisonWorksheet;
