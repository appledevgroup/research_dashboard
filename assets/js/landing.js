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

    // Load dashboard statistics from JSON file
    async loadDashboardStats() {
        try {
            const response = await fetch('dashboard_stats.json');
            this.dashboardStats = await response.json();
            this.updateStatsDisplay();
        } catch (error) {
            console.warn('Could not load dashboard stats, using defaults');
            // Use default stats if file not found
            this.dashboardStats = {
                total_publications: 2040,
                active_faculty: 60,
                research_areas: 58,
                research_hubs: 4,
                time_range: "2020-2024"
            };
        }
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
        const dashboardNames = {
            'research-landscape': 'Research Landscape Dashboard',
            'faculty-insights': 'Faculty Research Profiles Dashboard',
            'research-themes': 'Research Theme Analysis Dashboard',
            'publication-analytics': 'Publication & Journal Insights Dashboard',
            'hub-analysis': 'Research Hub Comparison Dashboard'
        };

        const dashboardName = dashboardNames[dashboardType] || 'Dashboard';
        
        alert(`🚀 ${dashboardName}\n\nThis dashboard will be implemented in the next phase of development.\n\nIt will include:\n• Interactive visualizations\n• Advanced filtering options\n• Detailed analytics\n• Export capabilities`);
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
