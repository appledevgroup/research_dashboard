/**
 * Hub Filters Module
 * Manages all filter interactions and state for the hub comparison dashboard
 */

class HubFilters {
    constructor(dashboard) {
        this.dashboard = dashboard;
        this.initEventListeners();
    }
    
    initEventListeners() {
        // Hub checkboxes
        document.querySelectorAll('#hubFilters input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                this.updateHubFilter(e.target.value, e.target.checked);
            });
        });
        
        // Date range sliders
        const startYear = document.getElementById('startYear');
        const endYear = document.getElementById('endYear');
        
        startYear.addEventListener('input', () => this.updateDateRange());
        endYear.addEventListener('input', () => this.updateDateRange());
        
        // Theme search
        const themeSearch = document.getElementById('themeSearch');
        themeSearch.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTheme(e.target.value.trim());
                e.target.value = '';
            }
        });
        
        // Comparison mode
        document.getElementById('comparisonMode').addEventListener('change', (e) => {
            this.updateComparisonMode(e.target.value);
        });
    }
    
    updateHubFilter(hubName, isChecked) {
        if (isChecked) {
            if (!this.dashboard.filters.hubs.includes(hubName)) {
                this.dashboard.filters.hubs.push(hubName);
            }
        } else {
            this.dashboard.filters.hubs = this.dashboard.filters.hubs.filter(h => h !== hubName);
        }
        
        this.dashboard.applyFilters();
    }
    
    updateDateRange() {
        const startYear = parseInt(document.getElementById('startYear').value);
        const endYear = parseInt(document.getElementById('endYear').value);
        
        // Ensure start year is not greater than end year
        if (startYear > endYear) {
            document.getElementById('startYear').value = endYear;
            this.dashboard.filters.dateRange = [endYear, endYear];
        } else {
            this.dashboard.filters.dateRange = [startYear, endYear];
        }
        
        // Update display
        document.getElementById('dateRangeText').textContent = 
            `${this.dashboard.filters.dateRange[0]} - ${this.dashboard.filters.dateRange[1]}`;
        
        this.dashboard.applyFilters();
    }
    
    addTheme(themeName) {
        if (themeName && !this.dashboard.filters.themes.includes(themeName)) {
            this.dashboard.filters.themes.push(themeName);
            this.renderThemeTags();
            this.dashboard.applyFilters();
        }
    }
    
    removeTheme(themeName) {
        this.dashboard.filters.themes = this.dashboard.filters.themes.filter(t => t !== themeName);
        this.renderThemeTags();
        this.dashboard.applyFilters();
    }
    
    renderThemeTags() {
        const container = document.getElementById('selectedThemes');
        container.innerHTML = '';
        
        this.dashboard.filters.themes.forEach(theme => {
            const tag = document.createElement('div');
            tag.className = 'theme-tag';
            tag.innerHTML = `
                ${theme}
                <span class="remove" onclick="window.hubDashboard.filters.removeTheme('${theme}')">&times;</span>
            `;
            container.appendChild(tag);
        });
    }
    
    updateComparisonMode(mode) {
        this.dashboard.filters.comparisonMode = mode;
        this.dashboard.applyFilters();
    }
    
    // Preset filter combinations
    applyPreset(presetName) {
        switch (presetName) {
            case 'all-hubs':
                this.dashboard.filters.hubs = ['Aquatic Ecology', 'FEW Hub', 'One Health Hub', 'None/General'];
                break;
            case 'major-hubs':
                this.dashboard.filters.hubs = ['Aquatic Ecology', 'One Health Hub'];
                break;
            case 'specialized-hubs':
                this.dashboard.filters.hubs = ['FEW Hub', 'One Health Hub'];
                break;
            case 'recent-years':
                this.dashboard.filters.dateRange = [2022, 2024];
                break;
            case 'full-period':
                this.dashboard.filters.dateRange = [2020, 2024];
                break;
        }
        
        this.updateUI();
        this.dashboard.applyFilters();
    }
    
    updateUI() {
        // Update hub checkboxes
        document.querySelectorAll('#hubFilters input[type="checkbox"]').forEach(checkbox => {
            checkbox.checked = this.dashboard.filters.hubs.includes(checkbox.value);
        });
        
        // Update date range
        document.getElementById('startYear').value = this.dashboard.filters.dateRange[0];
        document.getElementById('endYear').value = this.dashboard.filters.dateRange[1];
        document.getElementById('dateRangeText').textContent = 
            `${this.dashboard.filters.dateRange[0]} - ${this.dashboard.filters.dateRange[1]}`;
        
        // Update comparison mode
        document.getElementById('comparisonMode').value = this.dashboard.filters.comparisonMode;
        
        // Update theme tags
        this.renderThemeTags();
    }
}

// Make available globally for the dashboard
window.HubFilters = HubFilters;
