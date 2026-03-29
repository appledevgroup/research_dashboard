// Water Alliance Dashboard - Main JavaScript
class WaterAllianceDashboard {
    constructor() {
        this.dashboardStats = null;
        this.init();
    }

    async init() {
        await this.loadDashboardStats();
        this.setupEventListeners();
        this.updateLastModified();
        this.animateStatsOnLoad();
    }

    // Load dashboard statistics from Excel file
    async loadDashboardStats() {
        try {
            console.log('📊 Loading dashboard stats from Excel data...');
            
            // Try to load Excel data from server
            const response = await fetch('./categorized_papers_final_20250728_211656.xlsx');
            if (!response.ok) {
                throw new Error(`Failed to fetch Excel file: ${response.status}`);
            }
            
            const arrayBuffer = await response.arrayBuffer();
            const workbook = XLSX.read(arrayBuffer, { type: 'array' });
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];
            const rawData = XLSX.utils.sheet_to_json(sheet);
            
            console.log(`📋 Loaded ${rawData.length} rows from Excel`);
            
            // Calculate dynamic stats
            this.dashboardStats = this.calculateStatsFromExcelData(rawData);
            this.updateStatsDisplay();
            
        } catch (error) {
            console.warn('Failed to load Excel data, using fallback stats:', error);
            // Use fallback stats when Excel file cannot be loaded
            this.dashboardStats = {
                total_publications: 749,
                active_faculty: 60,
                research_areas: 58,
                time_range: '2020-2024'
            };
            this.updateStatsDisplay();
        }
    }

    // Calculate dashboard statistics from Excel data
    calculateStatsFromExcelData(rawData) {
        console.log('⚙️ Calculating dashboard stats from Excel data...');
        
        // Get unique publications (avoid double counting)
        const uniqueArticleIds = [...new Set(rawData.map(row => row.ArticleId).filter(id => id))];
        const totalPublications = uniqueArticleIds.length;
        
        // Get unique faculty members
        const uniqueFaculty = [...new Set(rawData.map(row => row.Name).filter(name => name && name.trim()))];
        const activeFaculty = uniqueFaculty.length;
        
        // Get unique research areas/themes
        const uniqueThemes = [...new Set(rawData.map(row => row.Subcategory).filter(theme => theme && theme.trim()))];
        const researchAreas = uniqueThemes.length;
        
        // Calculate time range from actual publication dates
        const years = rawData
            .map(row => {
                if (row.PublishDate) {
                    const date = new Date(row.PublishDate);
                    return date.getFullYear();
                }
                return null;
            })
            .filter(year => year && !isNaN(year) && year > 1900)
            .sort((a, b) => a - b);
        
        const minYear = years.length > 0 ? Math.min(...years) : 2020;
        const maxYear = years.length > 0 ? Math.max(...years) : 2024;
        const timeRange = `${minYear}-${maxYear}`;
        
        const stats = {
            total_publications: totalPublications,
            active_faculty: activeFaculty,
            research_areas: researchAreas,
            time_range: timeRange
        };
        
        console.log('📊 Calculated stats:', stats);
        return stats;
    }

    // Update stats display with actual data
    updateStatsDisplay() {
        if (!this.dashboardStats) return;

        const statsElements = {
            'total-publications': this.formatNumber(this.dashboardStats.total_publications),
            'active-faculty': this.formatNumber(this.dashboardStats.active_faculty),
            'research-areas': this.formatNumber(this.dashboardStats.research_areas),
            'time-range': this.dashboardStats.time_range
        };

        Object.entries(statsElements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });
    }


    // Format numbers with commas
    formatNumber(num) {
        return num.toLocaleString();
    }

    // Setup event listeners for tiles and other interactive elements
    setupEventListeners() {
        // Add click handlers for navigation tiles
        const tiles = document.querySelectorAll('.tile');
        tiles.forEach(tile => {
            tile.addEventListener('click', (e) => this.handleTileClick(e));
            tile.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.handleTileClick(e);
                }
            });
            
            // Make tiles focusable for accessibility
            tile.setAttribute('tabindex', '0');
            tile.setAttribute('role', 'button');
        });

        // Add hover effects for better UX
        tiles.forEach(tile => {
            tile.addEventListener('mouseenter', () => this.handleTileHover(tile, true));
            tile.addEventListener('mouseleave', () => this.handleTileHover(tile, false));
        });

        // Footer links
        const footerLinks = document.querySelectorAll('.footer-link');
        footerLinks.forEach(link => {
            link.addEventListener('click', (e) => this.handleFooterLinkClick(e));
        });
    }

    // Handle tile click events
    handleTileClick(event) {
        const tile = event.currentTarget;
        const dashboardType = tile.getAttribute('data-dashboard');
        
        // Check if it's the coming soon tile
        if (tile.classList.contains('tile-coming-soon')) {
            this.showComingSoonMessage();
            return;
        }

        // Show loading modal
        this.showLoadingModal();

        // Simulate loading time and then show placeholder message
        setTimeout(() => {
            this.hideLoadingModal();
            this.navigateToDashboard(dashboardType);
        }, 2000);
    }

    // Handle tile hover effects
    handleTileHover(tile, isHovering) {
        if (tile.classList.contains('tile-coming-soon')) return;
        
        const icon = tile.querySelector('.tile-icon');
        const arrow = tile.querySelector('.tile-arrow');
        
        if (isHovering) {
            icon.style.transform = 'scale(1.05)';
            arrow.style.transform = 'scale(1.1)';
        } else {
            icon.style.transform = 'scale(1)';
            arrow.style.transform = 'scale(1)';
        }
    }

    // Navigate to specific dashboard (placeholder for now)
    navigateToDashboard(dashboardType) {
        // Dashboard URLs mapping
        const dashboardUrls = {
            'research-landscape': 'dashboards/research-landscape/index.html',
            'faculty-insights': 'dashboards/faculty-profiles/index.html',
            'research-themes': 'dashboards/research-themes/index.html',
            'publication-analytics': '#placeholder-publications',
            'hub-analysis': 'dashboards/hub-comparison/index.html'
        };

        const dashboardUrl = dashboardUrls[dashboardType];
        
        if (dashboardUrl && !dashboardUrl.startsWith('#')) {
            // Navigate to actual dashboard
            window.location.href = dashboardUrl;
        } else {
            // Show placeholder message for unimplemented dashboards
            const dashboardNames = {
                'faculty-insights': 'Faculty Research Profiles Dashboard',
                'research-themes': 'Research Theme Analysis Dashboard',
                'publication-analytics': 'Publication & Journal Insights Dashboard',
                'hub-analysis': 'Research Hub Comparison Dashboard'
            };

            const dashboardName = dashboardNames[dashboardType] || 'Dashboard';
            
            alert(`🚀 ${dashboardName}\n\nThis dashboard will be implemented in the next phase of development.\n\nIt will include:\n• Interactive visualizations\n• Advanced filtering options\n• Detailed analytics\n• Export capabilities`);
        }
    }

    // Show coming soon message
    showComingSoonMessage() {
        alert(`🔮 Collaboration Intelligence Tool\n\nComing Soon!\n\nThis AI-powered tool will help you:\n• Discover collaboration opportunities\n• Form optimal research teams\n• Identify expertise gaps\n• Generate smart recommendations\n\nStay tuned for updates!`);
    }

    // Show loading modal
    showLoadingModal() {
        const modal = document.getElementById('loading-modal');
        if (modal) {
            modal.style.display = 'block';
            document.body.style.overflow = 'hidden';
        }
    }

    // Hide loading modal
    hideLoadingModal() {
        const modal = document.getElementById('loading-modal');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }

    // Handle footer link clicks
    handleFooterLinkClick(event) {
        event.preventDefault();
        const linkText = event.target.textContent;
        
        if (linkText === 'User Guide') {
            alert(`📖 User Guide\n\nWelcome to the Water Alliance Research Analytics Hub!\n\nThis dashboard provides comprehensive insights into:\n• Research trends and patterns\n• Faculty expertise and collaboration\n• Publication analytics\n• Cross-hub comparisons\n\nClick on any tile to explore detailed analytics.`);
        } else if (linkText === 'API Documentation') {
            alert(`🔧 API Documentation\n\nAPI endpoints will be available in future releases.\n\nPlanned features:\n• RESTful API for data access\n• Real-time data updates\n• Custom query capabilities\n• Export functionality\n\nContact the development team for early access.`);
        }
    }

    // Update last modified timestamp
    updateLastModified() {
        const lastUpdatedElement = document.getElementById('last-updated');
        if (lastUpdatedElement) {
            const now = new Date();
            const options = { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            };
            lastUpdatedElement.textContent = now.toLocaleDateString('en-US', options);
        }
    }

    // Animate stats on page load
    animateStatsOnLoad() {
        const statNumbers = document.querySelectorAll('.stat-number');
        
        statNumbers.forEach((stat, index) => {
            stat.style.opacity = '0';
            stat.style.transform = 'translateY(20px)';
            
            setTimeout(() => {
                stat.style.transition = 'all 0.6s ease';
                stat.style.opacity = '1';
                stat.style.transform = 'translateY(0)';
            }, index * 150);
        });
    }

    // Utility method to show notifications
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Style the notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6',
            color: 'white',
            padding: '1rem 1.5rem',
            borderRadius: '8px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
            zIndex: '1001',
            fontSize: '0.875rem',
            fontWeight: '500',
            maxWidth: '300px',
            opacity: '0',
            transform: 'translateX(100%)',
            transition: 'all 0.3s ease'
        });
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new WaterAllianceDashboard();
});

// Handle window resize for responsive behavior
window.addEventListener('resize', () => {
    // Recalculate any dynamic layouts if needed
    console.log('Window resized, recalculating layouts...');
});

// Handle escape key to close modals
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const modal = document.getElementById('loading-modal');
        if (modal && modal.style.display === 'block') {
            const dashboard = new WaterAllianceDashboard();
            dashboard.hideLoadingModal();
        }
    }
});

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
    module.exports = WaterAllianceDashboard;
}
    