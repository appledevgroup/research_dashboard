/**
 * Theme Overview Worksheet
 * Displays theme distribution, ecosystem network, and gap analysis
 */

class ThemeOverviewWorksheet {
    constructor(dashboard) {
        this.dashboard = dashboard;
        this.currentChartType = 'donut';
        this.networkLayout = 'force';
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Chart toggle button
        document.getElementById('distributionChartToggle')?.addEventListener('click', () => {
            this.toggleDistributionChart();
        });

        // Network layout selector
        document.getElementById('networkLayout')?.addEventListener('change', (e) => {
            this.networkLayout = e.target.value;
            this.renderEcosystemNetwork(this.dashboard.filteredData);
        });

        // Reset zoom button
        document.getElementById('resetZoom')?.addEventListener('click', () => {
            this.resetNetworkZoom();
        });
    }

    async render(data) {
        console.log('🎨 Rendering Theme Overview worksheet...');
        
        try {
            await Promise.all([
                this.renderThemeDistribution(data),
                this.renderEcosystemNetwork(data),
                this.renderGapAnalysis(data)
            ]);
            
            console.log('✅ Theme Overview rendered successfully');
        } catch (error) {
            console.error('❌ Theme Overview rendering failed:', error);
        }
    }

    async renderThemeDistribution(data) {
        const container = document.getElementById('themeDistributionChart');
        if (!container) return;

        // Prepare data by category
        const categoryData = this.prepareDistributionData(data);

        if (this.currentChartType === 'donut') {
            this.renderDonutChart(container, categoryData);
        } else {
            this.renderTreemapChart(container, categoryData);
        }
    }

    prepareDistributionData(data) {
        const categories = {
            major: { themes: [], totalPubs: 0, color: '#1f77b4' },
            medium: { themes: [], totalPubs: 0, color: '#ff7f0e' },
            minor: { themes: [], totalPubs: 0, color: '#2ca02c' }
        };

        data.forEach(item => {
            if (categories[item.category]) {
                categories[item.category].themes.push(item);
                categories[item.category].totalPubs += item.publicationCount;
            }
        });

        return categories;
    }

    renderDonutChart(container, categoryData) {
        const values = Object.values(categoryData).map(cat => cat.totalPubs);
        const labels = Object.keys(categoryData).map(key => {
            const count = categoryData[key].themes.length;
            return `${key.charAt(0).toUpperCase() + key.slice(1)} (${count} themes)`;
        });
        const colors = Object.values(categoryData).map(cat => cat.color);

        const trace = {
            type: 'pie',
            values: values,
            labels: labels,
            hole: 0.4,
            marker: {
                colors: colors,
                line: { color: '#fff', width: 2 }
            },
            textinfo: 'label+percent',
            textposition: 'outside',
            hovertemplate: '<b>%{label}</b><br>' +
                          'Publications: %{value}<br>' +
                          'Percentage: %{percent}<br>' +
                          '<extra></extra>'
        };

        const layout = {
            title: {
                text: 'Theme Distribution by Category',
                font: { size: 16, family: 'Inter' }
            },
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

    renderTreemapChart(container, categoryData) {
        const allThemes = [];
        const parents = [];
        const values = [];
        const colors = [];

        // Add root
        allThemes.push('Research Themes');
        parents.push('');
        values.push(0);
        colors.push('#f8f9fa');

        // Add categories
        Object.entries(categoryData).forEach(([category, data]) => {
            const categoryLabel = `${category.charAt(0).toUpperCase() + category.slice(1)} Themes`;
            allThemes.push(categoryLabel);
            parents.push('Research Themes');
            values.push(0);
            colors.push(data.color);

            // Add individual themes
            data.themes.forEach(theme => {
                allThemes.push(theme.theme);
                parents.push(categoryLabel);
                values.push(theme.publicationCount);
                colors.push(this.getThemeColor(theme.qualityScore));
            });
        });

        const trace = {
            type: 'treemap',
            labels: allThemes,
            parents: parents,
            values: values,
            marker: {
                colors: colors,
                line: { width: 1, color: '#fff' }
            },
            textinfo: 'label+value',
            hovertemplate: '<b>%{label}</b><br>' +
                          'Publications: %{value}<br>' +
                          '<extra></extra>'
        };

        const layout = {
            title: {
                text: 'Theme Hierarchy and Publication Volume',
                font: { size: 16, family: 'Inter' }
            },
            margin: { t: 50, b: 20, l: 20, r: 20 },
            font: { family: 'Inter' }
        };

        const config = {
            responsive: true,
            displayModeBar: false
        };

        Plotly.newPlot(container, [trace], layout, config);
    }

    getThemeColor(qualityScore) {
        // Color themes based on quality score
        if (qualityScore >= 4.5) return '#2e7d32'; // Dark green
        if (qualityScore >= 4.0) return '#66bb6a'; // Light green
        if (qualityScore >= 3.5) return '#ffb74d'; // Orange
        return '#ef5350'; // Red
    }

    async renderEcosystemNetwork(data) {
        const container = document.getElementById('ecosystemNetworkChart');
        if (!container) return;

        // Clear previous network
        d3.select(container).selectAll('*').remove();

        const width = container.clientWidth;
        const height = container.clientHeight;

        const svg = d3.select(container)
            .append('svg')
            .attr('width', width)
            .attr('height', height);

        // Prepare network data
        const networkData = this.prepareNetworkData(data);
        
        // Create force simulation
        const simulation = this.createForceSimulation(networkData, width, height);

        // Render network elements
        this.renderNetworkElements(svg, networkData, simulation);

        // Store simulation for zoom reset
        this.networkSimulation = simulation;
    }

    prepareNetworkData(data) {
        const nodes = data.map(theme => ({
            id: theme.theme,
            group: theme.category,
            size: Math.sqrt(theme.publicationCount) * 3,
            quality: theme.qualityScore,
            publications: theme.publicationCount,
            hub: theme.hub
        }));

        const links = [];
        
        // Create links based on theme analysis co-occurrence data
        if (this.dashboard.themeAnalysisData?.cooccurrence_network?.connections) {
            this.dashboard.themeAnalysisData.cooccurrence_network.connections.forEach(conn => {
                const sourceNode = nodes.find(n => n.id === conn.source);
                const targetNode = nodes.find(n => n.id === conn.target);
                
                if (sourceNode && targetNode) {
                    links.push({
                        source: conn.source,
                        target: conn.target,
                        value: conn.weight,
                        strength: Math.min(conn.weight / 50, 1) // Normalize strength
                    });
                }
            });
        }

        return { nodes, links };
    }

    createForceSimulation(networkData, width, height) {
        return d3.forceSimulation(networkData.nodes)
            .force('link', d3.forceLink(networkData.links)
                .id(d => d.id)
                .strength(d => d.strength * 0.3))
            .force('charge', d3.forceManyBody()
                .strength(-100))
            .force('center', d3.forceCenter(width / 2, height / 2))
            .force('collision', d3.forceCollide()
                .radius(d => d.size + 5));
    }

    renderNetworkElements(svg, networkData, simulation) {
        // Create links
        const link = svg.append('g')
            .attr('class', 'links')
            .selectAll('line')
            .data(networkData.links)
            .enter().append('line')
            .attr('class', 'network-link')
            .attr('stroke-width', d => Math.sqrt(d.value) * 0.5)
            .style('stroke', '#999')
            .style('stroke-opacity', 0.6);

        // Create nodes
        const node = svg.append('g')
            .attr('class', 'nodes')
            .selectAll('circle')
            .data(networkData.nodes)
            .enter().append('circle')
            .attr('class', 'network-node')
            .attr('r', d => d.size)
            .attr('fill', d => this.getNodeColor(d.group))
            .attr('stroke', '#fff')
            .attr('stroke-width', 2)
            .call(this.createDragBehavior(simulation));

        // Add labels
        const label = svg.append('g')
            .attr('class', 'labels')
            .selectAll('text')
            .data(networkData.nodes)
            .enter().append('text')
            .attr('class', 'network-label')
            .text(d => d.size > 15 ? d.id : '') // Only show labels for larger nodes
            .style('font-size', '10px')
            .style('font-family', 'Inter')
            .style('fill', '#333')
            .style('text-anchor', 'middle')
            .style('pointer-events', 'none');

        // Add tooltips
        this.addNetworkTooltips(node);

        // Update positions on simulation tick
        simulation.on('tick', () => {
            link
                .attr('x1', d => d.source.x)
                .attr('y1', d => d.source.y)
                .attr('x2', d => d.target.x)
                .attr('y2', d => d.target.y);

            node
                .attr('cx', d => d.x)
                .attr('cy', d => d.y);

            label
                .attr('x', d => d.x)
                .attr('y', d => d.y + 4);
        });
    }

    getNodeColor(category) {
        const colors = {
            major: '#1f77b4',
            medium: '#ff7f0e',
            minor: '#2ca02c'
        };
        return colors[category] || '#999';
    }

    createDragBehavior(simulation) {
        return d3.drag()
            .on('start', (event, d) => {
                if (!event.active) simulation.alphaTarget(0.3).restart();
                d.fx = d.x;
                d.fy = d.y;
            })
            .on('drag', (event, d) => {
                d.fx = event.x;
                d.fy = event.y;
            })
            .on('end', (event, d) => {
                if (!event.active) simulation.alphaTarget(0);
                d.fx = null;
                d.fy = null;
            });
    }

    addNetworkTooltips(nodes) {
        nodes
            .on('mouseover', (event, d) => {
                // Highlight connected nodes
                this.highlightConnectedNodes(d.id);
                
                // Show tooltip
                const tooltip = d3.select('body').append('div')
                    .attr('class', 'network-tooltip')
                    .style('opacity', 0)
                    .style('position', 'absolute')
                    .style('background', 'rgba(0, 0, 0, 0.8)')
                    .style('color', 'white')
                    .style('padding', '8px 12px')
                    .style('border-radius', '4px')
                    .style('font-size', '12px')
                    .style('pointer-events', 'none')
                    .style('z-index', '1000');

                tooltip.html(`
                    <strong>${d.id}</strong><br/>
                    Publications: ${d.publications}<br/>
                    Quality Score: ${d.quality.toFixed(2)}<br/>
                    Hub: ${d.hub}<br/>
                    Category: ${d.group}
                `)
                .style('left', (event.pageX + 10) + 'px')
                .style('top', (event.pageY - 10) + 'px')
                .transition()
                .duration(200)
                .style('opacity', 1);
            })
            .on('mouseout', () => {
                // Remove highlights
                this.clearNodeHighlights();
                
                // Remove tooltip
                d3.selectAll('.network-tooltip').remove();
            });
    }

    highlightConnectedNodes(nodeId) {
        // This would highlight connected nodes in a real implementation
        console.log(`Highlighting connections for: ${nodeId}`);
    }

    clearNodeHighlights() {
        // Clear any highlights
        d3.selectAll('.network-link').classed('highlighted', false);
    }

    renderGapAnalysis(data) {
        const gapOpportunities = document.getElementById('gapOpportunities');
        const gapRecommendations = document.getElementById('gapRecommendations');
        
        if (!gapOpportunities || !gapRecommendations) return;

        // Analyze gaps and opportunities
        const analysis = this.analyzeResearchGaps(data);

        // Render opportunities
        gapOpportunities.innerHTML = `
            <h4><i class="fas fa-lightbulb"></i> Research Opportunities</h4>
            ${analysis.opportunities.map(opp => `
                <div class="gap-item">
                    <div class="gap-item-title">${opp.title}</div>
                    <div class="gap-item-desc">${opp.description}</div>
                </div>
            `).join('')}
        `;

        // Render recommendations
        gapRecommendations.innerHTML = `
            <h4><i class="fas fa-target"></i> Strategic Recommendations</h4>
            ${analysis.recommendations.map(rec => `
                <div class="gap-item">
                    <div class="gap-item-title">${rec.title}</div>
                    <div class="gap-item-desc">${rec.description}</div>
                </div>
            `).join('')}
        `;
    }

    analyzeResearchGaps(data) {
        const opportunities = [
            {
                title: 'Cross-Hub Collaboration',
                description: 'Increase collaboration between Aquatic Ecology and FEW Hub on water quality themes'
            },
            {
                title: 'Emerging Technology Integration',
                description: 'Expand modeling & simulation applications in climate change research'
            },
            {
                title: 'Policy-Science Bridge',
                description: 'Strengthen connections between water policy and public health research'
            }
        ];

        const recommendations = [
            {
                title: 'Focus on High-Impact Themes',
                description: 'Prioritize research in Water Quality and Public Health for maximum impact'
            },
            {
                title: 'Develop Minor Themes',
                description: 'Invest in emerging themes with high quality scores but low publication volume'
            },
            {
                title: 'Quality Enhancement',
                description: 'Improve research quality in themes with high volume but lower scores'
            }
        ];

        return { opportunities, recommendations };
    }

    toggleDistributionChart() {
        this.currentChartType = this.currentChartType === 'donut' ? 'treemap' : 'donut';
        
        const button = document.getElementById('distributionChartToggle');
        if (button) {
            button.textContent = this.currentChartType === 'donut' ? 
                'Switch to Treemap' : 'Switch to Donut';
        }
        
        this.renderThemeDistribution(this.dashboard.filteredData);
    }

    resetNetworkZoom() {
        if (this.networkSimulation) {
            this.networkSimulation.alpha(0.3).restart();
        }
    }
}

// Make available globally
window.ThemeOverviewWorksheet = ThemeOverviewWorksheet;
