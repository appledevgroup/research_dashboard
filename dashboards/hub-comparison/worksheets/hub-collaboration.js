/**
 * Hub Collaboration Worksheet
 * Displays cross-hub collaboration networks and metrics (with placeholder data)
 */

class HubCollaborationWorksheet {
    constructor(dashboard) {
        this.dashboard = dashboard;
        this.networkData = null;
    }
    
    render() {
        this.renderCollaborationContent();
        this.renderNetworkVisualization();
        this.renderCollaborationMetrics();
    }
    
    renderCollaborationContent() {
        const container = document.getElementById('collaborationContent');
        
        container.innerHTML = `
            <div class="placeholder-indicator">
                <i class="fas fa-info-circle"></i>
                <strong>Note:</strong> Cross-hub collaboration metrics use sample data. 
                Advanced collaboration analysis requires additional data processing.
                <span class="sample-data-badge">Sample Data</span>
            </div>
            
            <div class="collaboration-controls">
                <div class="control-group">
                    <label>Network View:</label>
                    <select id="networkView" class="select-input">
                        <option value="all">All Collaborations</option>
                        <option value="strong">Strong Connections Only</option>
                        <option value="recent">Recent Collaborations</option>
                    </select>
                </div>
                
                <div class="control-group">
                    <label>Collaboration Threshold:</label>
                    <input type="range" id="collaborationThreshold" min="0" max="1" step="0.1" value="0.3" class="slider">
                    <span id="thresholdValue">0.3</span>
                </div>
                
                <button class="btn btn-secondary" id="refreshNetwork">
                    <i class="fas fa-sync-alt"></i> Refresh Network
                </button>
            </div>
            
            <div class="collaboration-network">
                <h4>Hub Collaboration Network <span class="sample-data-badge">Sample Data</span></h4>
                <div id="collaborationNetworkChart" class="chart-plot" style="height: 400px;"></div>
            </div>
            
            <div class="collaboration-metrics">
                <div class="collaboration-card">
                    <div class="collaboration-value" id="totalConnections">15</div>
                    <div class="collaboration-label">Total Connections</div>
                </div>
                
                <div class="collaboration-card">
                    <div class="collaboration-value" id="strongConnections">6</div>
                    <div class="collaboration-label">Strong Partnerships</div>
                </div>
                
                <div class="collaboration-card">
                    <div class="collaboration-value" id="avgCollaboration">0.42</div>
                    <div class="collaboration-label">Avg Collaboration Score</div>
                </div>
                
                <div class="collaboration-card">
                    <div class="collaboration-value" id="crossHubProjects">28</div>
                    <div class="collaboration-label">Cross-Hub Projects</div>
                </div>
            </div>
            
            <div class="collaboration-details">
                <h4>Collaboration Strength Matrix</h4>
                <div id="collaborationMatrix" class="chart-plot" style="height: 350px;"></div>
            </div>
            
            <div class="collaboration-opportunities">
                <h4>Collaboration Opportunities <span class="sample-data-badge">Sample Data</span></h4>
                <div class="opportunities-grid" id="opportunitiesGrid"></div>
            </div>
        `;
        
        this.initCollaborationControls();
    }
    
    initCollaborationControls() {
        // Network view selector
        document.getElementById('networkView').addEventListener('change', (e) => {
            this.updateNetworkView(e.target.value);
        });
        
        // Collaboration threshold slider
        const thresholdSlider = document.getElementById('collaborationThreshold');
        const thresholdValue = document.getElementById('thresholdValue');
        
        thresholdSlider.addEventListener('input', (e) => {
            thresholdValue.textContent = e.target.value;
            this.updateCollaborationThreshold(parseFloat(e.target.value));
        });
        
        // Refresh network button
        document.getElementById('refreshNetwork').addEventListener('click', () => {
            this.renderNetworkVisualization();
        });
    }
    
    renderNetworkVisualization() {
        const container = document.getElementById('collaborationNetworkChart');
        
        // Generate sample network data
        const hubs = Object.keys(this.dashboard.filteredData.hubs);
        const nodes = hubs.map((hub, index) => ({
            id: hub,
            label: hub === 'None/General' ? 'General' : hub,
            size: this.dashboard.filteredData.hubs[hub].publications / 20,
            color: this.dashboard.getHubColor(hub),
            x: Math.cos(2 * Math.PI * index / hubs.length) * 100,
            y: Math.sin(2 * Math.PI * index / hubs.length) * 100
        }));
        
        // Generate collaboration edges (sample data)
        const edges = [];
        for (let i = 0; i < hubs.length; i++) {
            for (let j = i + 1; j < hubs.length; j++) {
                const strength = Math.random() * 0.8 + 0.2; // Random collaboration strength
                const collaborationKey = `${hubs[i]}-${hubs[j]}`;
                
                if (this.dashboard.data.collaborations[collaborationKey] || strength > 0.4) {
                    edges.push({
                        source: hubs[i],
                        target: hubs[j],
                        strength: strength,
                        width: strength * 5,
                        projects: Math.floor(strength * 20)
                    });
                }
            }
        }
        
        this.renderD3Network(container, nodes, edges);
    }
    
    renderD3Network(container, nodes, edges) {
        // Clear previous content
        d3.select(container).selectAll("*").remove();
        
        const width = container.clientWidth;
        const height = 400;
        
        const svg = d3.select(container)
            .append("svg")
            .attr("width", width)
            .attr("height", height);
        
        // Create scales
        const xScale = d3.scaleLinear()
            .domain([-150, 150])
            .range([50, width - 50]);
        
        const yScale = d3.scaleLinear()
            .domain([-150, 150])
            .range([50, height - 50]);
        
        // Draw edges
        const lines = svg.selectAll(".edge")
            .data(edges)
            .enter()
            .append("line")
            .attr("class", "edge")
            .attr("x1", d => xScale(nodes.find(n => n.id === d.source).x))
            .attr("y1", d => yScale(nodes.find(n => n.id === d.source).y))
            .attr("x2", d => xScale(nodes.find(n => n.id === d.target).x))
            .attr("y2", d => yScale(nodes.find(n => n.id === d.target).y))
            .attr("stroke", "#94a3b8")
            .attr("stroke-width", d => d.width)
            .attr("opacity", 0.6);
        
        // Draw nodes
        const nodeGroups = svg.selectAll(".node")
            .data(nodes)
            .enter()
            .append("g")
            .attr("class", "node")
            .attr("transform", d => `translate(${xScale(d.x)}, ${yScale(d.y)})`);
        
        nodeGroups.append("circle")
            .attr("r", d => Math.max(d.size, 15))
            .attr("fill", d => d.color)
            .attr("stroke", "#ffffff")
            .attr("stroke-width", 2);
        
        nodeGroups.append("text")
            .attr("text-anchor", "middle")
            .attr("dy", "0.35em")
            .attr("font-size", "10px")
            .attr("font-weight", "bold")
            .attr("fill", "#ffffff")
            .text(d => d.label.substring(0, 8));
        
        // Add tooltips
        nodeGroups.append("title")
            .text(d => `${d.label}\n${this.dashboard.filteredData.hubs[d.id].publications} publications`);
        
        lines.append("title")
            .text(d => `${nodes.find(n => n.id === d.source).label} ↔ ${nodes.find(n => n.id === d.target).label}\nCollaboration Strength: ${d.strength.toFixed(2)}\nProjects: ${d.projects}`);
    }
    
    renderCollaborationMetrics() {
        // Update collaboration metrics with sample data
        const hubs = Object.keys(this.dashboard.filteredData.hubs);
        const totalPossibleConnections = (hubs.length * (hubs.length - 1)) / 2;
        const activeConnections = Math.floor(totalPossibleConnections * 0.7);
        const strongConnections = Math.floor(activeConnections * 0.4);
        
        document.getElementById('totalConnections').textContent = activeConnections;
        document.getElementById('strongConnections').textContent = strongConnections;
        document.getElementById('avgCollaboration').textContent = (Math.random() * 0.4 + 0.3).toFixed(2);
        document.getElementById('crossHubProjects').textContent = Math.floor(activeConnections * 2.5);
        
        this.renderCollaborationMatrix();
        this.renderCollaborationOpportunities();
    }
    
    renderCollaborationMatrix() {
        const container = document.getElementById('collaborationMatrix');
        const hubs = Object.keys(this.dashboard.filteredData.hubs);
        const hubLabels = hubs.map(hub => hub === 'None/General' ? 'General' : hub);
        
        // Generate collaboration strength matrix
        const z = [];
        for (let i = 0; i < hubs.length; i++) {
            const row = [];
            for (let j = 0; j < hubs.length; j++) {
                if (i === j) {
                    row.push(1); // Self-collaboration = 1
                } else {
                    row.push(Math.random() * 0.8 + 0.1); // Random collaboration strength
                }
            }
            z.push(row);
        }
        
        const data = [{
            z: z,
            x: hubLabels,
            y: hubLabels,
            type: 'heatmap',
            colorscale: [
                [0, '#f1f5f9'],
                [0.5, '#3b82f6'],
                [1, '#1e40af']
            ],
            showscale: true,
            hovertemplate: '<b>%{y} ↔ %{x}</b><br>Collaboration Strength: %{z:.2f}<extra></extra>'
        }];
        
        const layout = {
            title: '',
            xaxis: { title: 'Research Hub' },
            yaxis: { title: 'Research Hub' },
            margin: { t: 20, b: 60, l: 80, r: 50 },
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)'
        };
        
        Plotly.newPlot(container, data, layout, { responsive: true, displayModeBar: false });
    }
    
    renderCollaborationOpportunities() {
        const container = document.getElementById('opportunitiesGrid');
        
        // Generate sample collaboration opportunities
        const opportunities = [
            {
                hubs: ['Aquatic Ecology', 'FEW Hub'],
                theme: 'Water-Food Security Nexus',
                potential: 'High',
                description: 'Explore sustainable aquaculture and agricultural water management'
            },
            {
                hubs: ['One Health Hub', 'Aquatic Ecology'],
                theme: 'Waterborne Disease Prevention',
                potential: 'High',
                description: 'Integrate ecosystem health with public health monitoring'
            },
            {
                hubs: ['FEW Hub', 'None/General'],
                theme: 'Climate-Resilient Agriculture',
                potential: 'Medium',
                description: 'Develop adaptive farming practices for climate change'
            },
            {
                hubs: ['One Health Hub', 'None/General'],
                theme: 'Environmental Health Policy',
                potential: 'Medium',
                description: 'Create evidence-based environmental health regulations'
            }
        ];
        
        container.innerHTML = opportunities.map(opp => `
            <div class="opportunity-card">
                <div class="opportunity-header">
                    <h5>${opp.theme}</h5>
                    <span class="potential-badge ${opp.potential.toLowerCase()}">${opp.potential} Potential</span>
                </div>
                <div class="opportunity-hubs">
                    ${opp.hubs.map(hub => `<span class="hub-tag">${hub === 'None/General' ? 'General' : hub}</span>`).join(' + ')}
                </div>
                <div class="opportunity-description">
                    ${opp.description}
                </div>
            </div>
        `).join('');
    }
    
    updateNetworkView(viewType) {
        // Update network based on view type
        this.renderNetworkVisualization();
    }
    
    updateCollaborationThreshold(threshold) {
        // Update network based on collaboration threshold
        this.renderNetworkVisualization();
    }
}

// Make available globally
window.HubCollaborationWorksheet = HubCollaborationWorksheet;
