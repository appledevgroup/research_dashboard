/**
 * Hub Overview Worksheet
 * Displays hub summary cards and distribution visualizations
 */

class HubOverviewWorksheet {
    constructor(dashboard) {
        this.dashboard = dashboard;
        this.chartType = 'donut'; // 'donut' or 'bar'
    }
    
    render() {
        this.renderHubCards();
        this.renderDistributionChart();
        this.initChartControls();
    }
    
    renderHubCards() {
        const hubCards = document.querySelectorAll('.hub-card');
        
        hubCards.forEach(card => {
            const hubName = card.dataset.hub;
            const hubData = this.dashboard.filteredData.hubs[hubName];
            
            if (hubData) {
                card.style.display = 'block';
                this.updateHubCard(card, hubName, hubData);
            } else {
                card.style.display = 'none';
            }
        });
    }
    
    updateHubCard(card, hubName, hubData) {
        // Update publication count
        const publicationsEl = card.querySelector('.hub-publications');
        publicationsEl.textContent = `${hubData.publications.toLocaleString()} publications`;
        
        // Update top themes
        const themesContainer = card.querySelector('.theme-list');
        themesContainer.innerHTML = '';
        hubData.themes.slice(0, 3).forEach(theme => {
            const themeEl = document.createElement('div');
            themeEl.className = 'theme-item';
            themeEl.textContent = theme;
            themesContainer.appendChild(themeEl);
        });
        
        // Update faculty
        const facultyContainer = card.querySelector('.faculty-list');
        facultyContainer.innerHTML = '';
        hubData.faculty.slice(0, 3).forEach(faculty => {
            const facultyEl = document.createElement('div');
            facultyEl.className = 'faculty-item';
            facultyEl.textContent = faculty;
            facultyContainer.appendChild(facultyEl);
        });
        
        // Update trend indicator
        const trendEl = card.querySelector('.trend');
        trendEl.className = `trend ${hubData.trend}`;
        
        const trendIcon = trendEl.querySelector('i');
        const trendText = trendEl.childNodes[1];
        
        switch (hubData.trend) {
            case 'growing':
                trendIcon.className = 'fas fa-arrow-up';
                trendText.textContent = ' Growing';
                break;
            case 'stable':
                trendIcon.className = 'fas fa-minus';
                trendText.textContent = ' Stable';
                break;
            case 'declining':
                trendIcon.className = 'fas fa-arrow-down';
                trendText.textContent = ' Declining';
                break;
        }
        
        // Add click handler for hub selection
        card.onclick = () => this.selectHub(hubName);
    }
    
    renderDistributionChart() {
        const chartContainer = document.getElementById('hubDistributionChart');
        
        if (this.chartType === 'donut') {
            this.renderDonutChart(chartContainer);
        } else {
            this.renderBarChart(chartContainer);
        }
    }
    
    renderDonutChart(container) {
        const hubs = Object.keys(this.dashboard.filteredData.hubs);
        const values = hubs.map(hub => this.dashboard.filteredData.hubs[hub].publications);
        const colors = hubs.map(hub => this.dashboard.getHubColor(hub));
        
        // Clean hub names for display
        const labels = hubs.map(hub => hub === 'None/General' ? 'General' : hub);
        
        const data = [{
            values: values,
            labels: labels,
            type: 'pie',
            hole: 0.4,
            marker: {
                colors: colors,
                line: {
                    color: '#ffffff',
                    width: 2
                }
            },
            textinfo: 'label+percent',
            textposition: 'outside',
            hovertemplate: '<b>%{label}</b><br>' +
                          'Publications: %{value}<br>' +
                          'Percentage: %{percent}<br>' +
                          '<extra></extra>'
        }];
        
        const layout = {
            title: {
                text: 'Publication Distribution by Hub',
                font: { size: 16, color: '#1f2937' }
            },
            showlegend: true,
            legend: {
                orientation: 'v',
                x: 1.02,
                y: 0.5
            },
            margin: { t: 50, b: 50, l: 50, r: 150 },
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)'
        };
        
        const config = {
            responsive: true,
            displayModeBar: false
        };
        
        Plotly.newPlot(container, data, layout, config);
        
        // Add click handler for hub filtering
        container.on('plotly_click', (data) => {
            const hubName = hubs[data.points[0].pointNumber];
            this.selectHub(hubName);
        });
    }
    
    renderBarChart(container) {
        const hubs = Object.keys(this.dashboard.filteredData.hubs);
        const values = hubs.map(hub => this.dashboard.filteredData.hubs[hub].publications);
        const colors = hubs.map(hub => this.dashboard.getHubColor(hub));
        
        // Clean hub names for display
        const labels = hubs.map(hub => hub === 'None/General' ? 'General' : hub);
        
        const data = [{
            x: labels,
            y: values,
            type: 'bar',
            marker: {
                color: colors,
                line: {
                    color: '#ffffff',
                    width: 1
                }
            },
            hovertemplate: '<b>%{x}</b><br>' +
                          'Publications: %{y}<br>' +
                          '<extra></extra>'
        }];
        
        const layout = {
            title: {
                text: 'Publication Count by Hub',
                font: { size: 16, color: '#1f2937' }
            },
            xaxis: {
                title: 'Research Hub',
                tickangle: -45
            },
            yaxis: {
                title: 'Number of Publications'
            },
            margin: { t: 50, b: 100, l: 60, r: 50 },
            paper_bgcolor: 'rgba(0,0,0,0)',
            plot_bgcolor: 'rgba(0,0,0,0)'
        };
        
        const config = {
            responsive: true,
            displayModeBar: false
        };
        
        Plotly.newPlot(container, data, layout, config);
        
        // Add click handler for hub filtering
        container.on('plotly_click', (data) => {
            const hubName = hubs[data.points[0].pointNumber];
            this.selectHub(hubName);
        });
    }
    
    initChartControls() {
        const toggleButton = document.getElementById('chartTypeToggle');
        if (toggleButton) {
            toggleButton.onclick = () => this.toggleChartType();
        }
    }
    
    toggleChartType() {
        this.chartType = this.chartType === 'donut' ? 'bar' : 'donut';
        
        const toggleButton = document.getElementById('chartTypeToggle');
        toggleButton.textContent = this.chartType === 'donut' ? 'Switch to Bar Chart' : 'Switch to Donut Chart';
        
        this.renderDistributionChart();
    }
    
    selectHub(hubName) {
        // Toggle hub selection in filters
        const hubCheckbox = document.querySelector(`#hubFilters input[value="${hubName}"]`);
        if (hubCheckbox) {
            hubCheckbox.checked = !hubCheckbox.checked;
            hubCheckbox.dispatchEvent(new Event('change'));
        }
        
        // Highlight selected hub card
        document.querySelectorAll('.hub-card').forEach(card => {
            card.classList.remove('selected');
        });
        
        const selectedCard = document.querySelector(`[data-hub="${hubName}"]`);
        if (selectedCard && hubCheckbox.checked) {
            selectedCard.classList.add('selected');
        }
    }
    
    // Utility method to get hub statistics
    getHubStatistics() {
        const hubs = Object.keys(this.dashboard.filteredData.hubs);
        const totalPublications = hubs.reduce((sum, hub) => {
            return sum + this.dashboard.filteredData.hubs[hub].publications;
        }, 0);
        
        return {
            totalHubs: hubs.length,
            totalPublications,
            largestHub: hubs.reduce((largest, hub) => {
                return this.dashboard.filteredData.hubs[hub].publications > 
                       this.dashboard.filteredData.hubs[largest].publications ? hub : largest;
            }),
            averagePublications: Math.round(totalPublications / hubs.length)
        };
    }
}

// Make available globally
window.HubOverviewWorksheet = HubOverviewWorksheet;
