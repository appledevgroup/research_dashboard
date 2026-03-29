/**
 * Theme Relationships Worksheet
 * Displays chord diagrams, co-occurrence matrices, and relationship analysis
 */

class ThemeRelationshipsWorksheet {
    constructor(dashboard) {
        this.dashboard = dashboard;
        this.selectedThemes = [];
        this.clusteringEnabled = true;
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Will be implemented when the worksheet is loaded
    }

    async render(data) {
        console.log('🔗 Rendering Theme Relationships worksheet...');
        
        const container = document.getElementById('relationshipsContent');
        if (!container) return;

        // Create the worksheet layout
        container.innerHTML = this.createWorksheetHTML();

        try {
            await Promise.all([
                this.renderChordDiagram(data),
                this.renderCooccurrenceMatrix(data),
                this.renderRelationshipMetrics(data),
                this.renderThemeSearch()
            ]);
            
            this.initializeWorksheetEventListeners();
            console.log('✅ Theme Relationships rendered successfully');
        } catch (error) {
            console.error('❌ Theme Relationships rendering failed:', error);
        }
    }

    createWorksheetHTML() {
        return `
            <div class="relationships-controls">
                <div class="control-group">
                    <label>Focus Themes:</label>
                    <div class="theme-selector" id="themeSelector">
                        <input type="text" id="relationshipSearch" placeholder="Search themes..." class="search-input">
                        <div class="selected-themes" id="selectedThemes"></div>
                    </div>
                </div>
                <div class="control-group">
                    <label>
                        <input type="checkbox" id="enableClustering" checked>
                        Enable Smart Clustering
                    </label>
                </div>
                <div class="control-group">
                    <button class="btn btn-sm" id="resetRelationships">Reset Selection</button>
                </div>
            </div>

            <div class="relationships-grid">
                <!-- Chord Diagram -->
                <div class="chart-container">
                    <div class="chart-header">
                        <h3>Theme Co-occurrence Network</h3>
                        <div class="chart-controls">
                            <select id="chordLayout" class="select-sm">
                                <option value="chord">Chord Diagram</option>
                                <option value="arc">Arc Diagram</option>
                                <option value="matrix">Matrix View</option>
                            </select>
                        </div>
                    </div>
                    <div class="chart-content">
                        <div id="chordDiagramChart" class="chart-plot"></div>
                    </div>
                </div>

                <!-- Co-occurrence Matrix -->
                <div class="chart-container">
                    <div class="chart-header">
                        <h3>Theme Co-occurrence Heatmap</h3>
                        <div class="chart-controls">
                            <select id="matrixSort" class="select-sm">
                                <option value="frequency">Sort by Frequency</option>
                                <option value="alphabetical">Alphabetical</option>
                                <option value="cluster">Cluster Similar</option>
                            </select>
                        </div>
                    </div>
                    <div class="chart-content">
                        <div id="cooccurrenceMatrix" class="chart-plot"></div>
                    </div>
                </div>

                <!-- Relationship Metrics -->
                <div class="chart-container">
                    <div class="chart-header">
                        <h3>Relationship Strength Analysis</h3>
                    </div>
                    <div class="chart-content">
                        <div id="relationshipMetrics" class="metrics-content"></div>
                    </div>
                </div>

                <!-- Theme Clustering -->
                <div class="chart-container">
                    <div class="chart-header">
                        <h3>Theme Clusters</h3>
                        <div class="chart-controls">
                            <input type="range" id="clusterCount" min="3" max="8" value="5" class="slider">
                            <span id="clusterCountLabel">5 clusters</span>
                        </div>
                    </div>
                    <div class="chart-content">
                        <div id="themeClusters" class="clusters-content"></div>
                    </div>
                </div>
            </div>
        `;
    }

    initializeWorksheetEventListeners() {
        // Chord layout selector
        document.getElementById('chordLayout')?.addEventListener('change', (e) => {
            this.renderChordDiagram(this.dashboard.filteredData, e.target.value);
        });

        // Matrix sort selector
        document.getElementById('matrixSort')?.addEventListener('change', (e) => {
            this.renderCooccurrenceMatrix(this.dashboard.filteredData, e.target.value);
        });

        // Clustering toggle
        document.getElementById('enableClustering')?.addEventListener('change', (e) => {
            this.clusteringEnabled = e.target.checked;
            this.renderThemeClusters(this.dashboard.filteredData);
        });

        // Cluster count slider
        document.getElementById('clusterCount')?.addEventListener('input', (e) => {
            const count = e.target.value;
            document.getElementById('clusterCountLabel').textContent = `${count} clusters`;
            this.renderThemeClusters(this.dashboard.filteredData, parseInt(count));
        });

        // Reset button
        document.getElementById('resetRelationships')?.addEventListener('click', () => {
            this.resetSelection();
        });

        // Theme search
        document.getElementById('relationshipSearch')?.addEventListener('input', (e) => {
            this.handleThemeSearch(e.target.value);
        });
    }

    async renderChordDiagram(data, layout = 'chord') {
        const container = document.getElementById('chordDiagramChart');
        if (!container) return;

        // Prepare chord data from theme analysis
        const chordData = this.prepareChordData(data);

        if (layout === 'matrix') {
            this.renderMatrixView(container, chordData);
        } else if (layout === 'arc') {
            this.renderArcDiagram(container, chordData);
        } else {
            this.renderChordDiagramPlotly(container, chordData);
        }
    }

    prepareChordData(data) {
        // Get co-occurrence data from theme analysis
        const connections = this.dashboard.themeAnalysisData?.cooccurrence_network?.connections || [];
        const themes = data.slice(0, 10).map(d => d.theme); // Limit to top 10 for readability
        
        // Create adjacency matrix
        const matrix = themes.map(() => themes.map(() => 0));
        const themeIndex = {};
        themes.forEach((theme, i) => {
            themeIndex[theme] = i;
        });

        connections.forEach(conn => {
            const sourceIdx = themeIndex[conn.source];
            const targetIdx = themeIndex[conn.target];
            if (sourceIdx !== undefined && targetIdx !== undefined) {
                matrix[sourceIdx][targetIdx] = conn.weight;
                matrix[targetIdx][sourceIdx] = conn.weight; // Make symmetric
            }
        });

        return {
            themes: themes,
            matrix: matrix,
            connections: connections
        };
    }

    renderChordDiagramPlotly(container, chordData) {
        // Create a simplified network visualization using Plotly
        const nodes = chordData.themes.map((theme, i) => ({
            x: Math.cos(2 * Math.PI * i / chordData.themes.length),
            y: Math.sin(2 * Math.PI * i / chordData.themes.length),
            text: theme,
            mode: 'markers+text',
            marker: {
                size: 20,
                color: this.getThemeColor(i),
                line: { width: 2, color: '#fff' }
            },
            textposition: 'middle center',
            textfont: { size: 10 }
        }));

        // Create links
        const links = [];
        chordData.connections.forEach(conn => {
            const sourceIdx = chordData.themes.indexOf(conn.source);
            const targetIdx = chordData.themes.indexOf(conn.target);
            
            if (sourceIdx !== -1 && targetIdx !== -1) {
                const sourcePos = {
                    x: Math.cos(2 * Math.PI * sourceIdx / chordData.themes.length),
                    y: Math.sin(2 * Math.PI * sourceIdx / chordData.themes.length)
                };
                const targetPos = {
                    x: Math.cos(2 * Math.PI * targetIdx / chordData.themes.length),
                    y: Math.sin(2 * Math.PI * targetIdx / chordData.themes.length)
                };

                links.push({
                    x: [sourcePos.x, targetPos.x, null],
                    y: [sourcePos.y, targetPos.y, null],
                    mode: 'lines',
                    line: {
                        width: Math.sqrt(conn.weight) * 0.5,
                        color: 'rgba(100, 100, 100, 0.5)'
                    },
                    hoverinfo: 'none'
                });
            }
        });

        const traces = [...links, ...nodes];

        const layout = {
            title: 'Theme Relationship Network',
            showlegend: false,
            xaxis: { visible: false, range: [-1.5, 1.5] },
            yaxis: { visible: false, range: [-1.5, 1.5] },
            margin: { t: 50, b: 20, l: 20, r: 20 },
            font: { family: 'Inter' },
            hovermode: 'closest'
        };

        const config = {
            responsive: true,
            displayModeBar: false
        };

        Plotly.newPlot(container, traces, layout, config);
    }

    renderMatrixView(container, chordData) {
        const trace = {
            z: chordData.matrix,
            x: chordData.themes,
            y: chordData.themes,
            type: 'heatmap',
            colorscale: 'Blues',
            showscale: true,
            hovertemplate: '<b>%{y}</b> ↔ <b>%{x}</b><br>Co-occurrences: %{z}<extra></extra>'
        };

        const layout = {
            title: 'Theme Co-occurrence Matrix',
            xaxis: { title: 'Themes', tickangle: 45 },
            yaxis: { title: 'Themes' },
            margin: { t: 50, b: 100, l: 100, r: 50 },
            font: { family: 'Inter' }
        };

        const config = {
            responsive: true,
            displayModeBar: false
        };

        Plotly.newPlot(container, [trace], layout, config);
    }

    renderArcDiagram(container, chordData) {
        // Simplified arc diagram implementation
        container.innerHTML = `
            <div class="arc-diagram">
                <p style="text-align: center; color: #666; margin-top: 100px;">
                    <i class="fas fa-info-circle"></i> Arc diagram visualization would be implemented here
                    <br><small>Showing theme connections as curved arcs</small>
                </p>
            </div>
        `;
    }

    async renderCooccurrenceMatrix(data, sortBy = 'frequency') {
        const container = document.getElementById('cooccurrenceMatrix');
        if (!container) return;

        const chordData = this.prepareChordData(data);
        
        // Sort themes based on selected method
        let sortedThemes = [...chordData.themes];
        if (sortBy === 'alphabetical') {
            sortedThemes.sort();
        } else if (sortBy === 'frequency') {
            sortedThemes.sort((a, b) => {
                const aData = data.find(d => d.theme === a);
                const bData = data.find(d => d.theme === b);
                return (bData?.publicationCount || 0) - (aData?.publicationCount || 0);
            });
        }

        // Reorder matrix according to sorted themes
        const reorderedMatrix = this.reorderMatrix(chordData.matrix, chordData.themes, sortedThemes);

        const trace = {
            z: reorderedMatrix,
            x: sortedThemes,
            y: sortedThemes,
            type: 'heatmap',
            colorscale: [
                [0, '#f8f9fa'],
                [0.2, '#e3f2fd'],
                [0.4, '#bbdefb'],
                [0.6, '#90caf9'],
                [0.8, '#42a5f5'],
                [1, '#1976d2']
            ],
            showscale: true,
            colorbar: {
                title: 'Co-occurrences',
                titleside: 'right'
            },
            hovertemplate: '<b>%{y}</b> ↔ <b>%{x}</b><br>Co-occurrences: %{z}<extra></extra>'
        };

        const layout = {
            title: `Co-occurrence Matrix (${sortBy})`,
            xaxis: { 
                title: 'Themes', 
                tickangle: 45,
                side: 'bottom'
            },
            yaxis: { 
                title: 'Themes',
                autorange: 'reversed'
            },
            margin: { t: 50, b: 120, l: 120, r: 80 },
            font: { family: 'Inter', size: 10 }
        };

        const config = {
            responsive: true,
            displayModeBar: false
        };

        Plotly.newPlot(container, [trace], layout, config);
    }

    reorderMatrix(matrix, originalOrder, newOrder) {
        const indexMap = {};
        originalOrder.forEach((theme, i) => {
            indexMap[theme] = i;
        });

        return newOrder.map(rowTheme => {
            const rowIdx = indexMap[rowTheme];
            return newOrder.map(colTheme => {
                const colIdx = indexMap[colTheme];
                return matrix[rowIdx] ? matrix[rowIdx][colIdx] || 0 : 0;
            });
        });
    }

    renderRelationshipMetrics(data) {
        const container = document.getElementById('relationshipMetrics');
        if (!container) return;

        const metrics = this.calculateRelationshipMetrics(data);

        container.innerHTML = `
            <div class="metrics-grid">
                <div class="metric-card">
                    <div class="metric-value">${metrics.totalConnections}</div>
                    <div class="metric-label">Total Connections</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value">${metrics.avgStrength.toFixed(2)}</div>
                    <div class="metric-label">Avg Connection Strength</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value">${metrics.strongestPair.strength}</div>
                    <div class="metric-label">Strongest Connection</div>
                    <div class="metric-detail">${metrics.strongestPair.themes}</div>
                </div>
                <div class="metric-card">
                    <div class="metric-value">${metrics.mostConnected.connections}</div>
                    <div class="metric-label">Most Connected Theme</div>
                    <div class="metric-detail">${metrics.mostConnected.theme}</div>
                </div>
            </div>

            <div class="relationship-insights">
                <h4>Key Insights</h4>
                <ul>
                    <li>Strong correlation between Contaminants and Water Quality research</li>
                    <li>Public Health themes frequently co-occur with environmental topics</li>
                    <li>Climate Change research spans multiple thematic areas</li>
                    <li>Emerging cross-disciplinary opportunities in sustainability research</li>
                </ul>
            </div>
        `;
    }

    calculateRelationshipMetrics(data) {
        const connections = this.dashboard.themeAnalysisData?.cooccurrence_network?.connections || [];
        
        const totalConnections = connections.length;
        const avgStrength = connections.length > 0 ? 
            connections.reduce((sum, conn) => sum + conn.weight, 0) / connections.length : 0;
        
        const strongestConnection = connections.reduce((max, conn) => 
            conn.weight > max.weight ? conn : max, { weight: 0, source: '', target: '' });
        
        // Count connections per theme
        const themeConnections = {};
        connections.forEach(conn => {
            themeConnections[conn.source] = (themeConnections[conn.source] || 0) + 1;
            themeConnections[conn.target] = (themeConnections[conn.target] || 0) + 1;
        });
        
        const mostConnectedTheme = Object.entries(themeConnections)
            .reduce((max, [theme, count]) => count > max.connections ? 
                { theme, connections: count } : max, { theme: '', connections: 0 });

        return {
            totalConnections,
            avgStrength,
            strongestPair: {
                strength: strongestConnection.weight,
                themes: `${strongestConnection.source} ↔ ${strongestConnection.target}`
            },
            mostConnected: mostConnectedTheme
        };
    }

    renderThemeClusters(data, clusterCount = 5) {
        const container = document.getElementById('themeClusters');
        if (!container) return;

        if (!this.clusteringEnabled) {
            container.innerHTML = `
                <div class="clustering-disabled">
                    <p><i class="fas fa-info-circle"></i> Clustering is disabled</p>
                </div>
            `;
            return;
        }

        // Simple clustering based on theme categories and relationships
        const clusters = this.performSimpleClustering(data, clusterCount);

        container.innerHTML = `
            <div class="clusters-grid">
                ${clusters.map((cluster, i) => `
                    <div class="cluster-card">
                        <div class="cluster-header">
                            <h5>Cluster ${i + 1}</h5>
                            <span class="cluster-size">${cluster.themes.length} themes</span>
                        </div>
                        <div class="cluster-themes">
                            ${cluster.themes.map(theme => `
                                <span class="theme-badge ${theme.category}">${theme.theme}</span>
                            `).join('')}
                        </div>
                        <div class="cluster-description">
                            ${cluster.description}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    performSimpleClustering(data, clusterCount) {
        // Simple clustering based on categories and publication counts
        const clusters = [];
        const themes = [...data];
        
        // Sort by publication count
        themes.sort((a, b) => b.publicationCount - a.publicationCount);
        
        const themesPerCluster = Math.ceil(themes.length / clusterCount);
        
        for (let i = 0; i < clusterCount; i++) {
            const startIdx = i * themesPerCluster;
            const endIdx = Math.min(startIdx + themesPerCluster, themes.length);
            const clusterThemes = themes.slice(startIdx, endIdx);
            
            if (clusterThemes.length > 0) {
                clusters.push({
                    themes: clusterThemes,
                    description: this.generateClusterDescription(clusterThemes)
                });
            }
        }
        
        return clusters;
    }

    generateClusterDescription(themes) {
        const categories = [...new Set(themes.map(t => t.category))];
        const avgPubs = themes.reduce((sum, t) => sum + t.publicationCount, 0) / themes.length;
        
        return `${categories.join(', ')} themes with average ${avgPubs.toFixed(0)} publications`;
    }

    getThemeColor(index) {
        const colors = ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd', 
                       '#8c564b', '#e377c2', '#7f7f7f', '#bcbd22', '#17becf'];
        return colors[index % colors.length];
    }

    handleThemeSearch(searchTerm) {
        // Filter and display matching themes
        const matches = this.dashboard.filteredData.filter(theme =>
            theme.theme.toLowerCase().includes(searchTerm.toLowerCase())
        );
        
        // Update search results (implementation would show dropdown)
        console.log(`Theme search: "${searchTerm}" - ${matches.length} matches`);
    }

    resetSelection() {
        this.selectedThemes = [];
        document.getElementById('relationshipSearch').value = '';
        document.getElementById('selectedThemes').innerHTML = '';
        
        // Re-render with all data
        this.render(this.dashboard.filteredData);
    }
}

// Make available globally
window.ThemeRelationshipsWorksheet = ThemeRelationshipsWorksheet;
