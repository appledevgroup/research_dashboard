// Landing Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Add click handlers for navigation tiles
    const tiles = document.querySelectorAll('.tile:not(.tile-coming-soon)');
    
    tiles.forEach(tile => {
        tile.addEventListener('click', function() {
            const dashboard = this.getAttribute('data-dashboard');
            navigateToDashboard(dashboard);
        });
        
        // Add keyboard navigation
        tile.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                const dashboard = this.getAttribute('data-dashboard');
                navigateToDashboard(dashboard);
            }
        });
        
        // Make tiles focusable
        tile.setAttribute('tabindex', '0');
    });
    
    // Handle coming soon tiles
    const comingSoonTiles = document.querySelectorAll('.tile-coming-soon');
    comingSoonTiles.forEach(tile => {
        tile.addEventListener('click', function(e) {
            e.preventDefault();
            showComingSoonMessage();
        });
    });
});

function navigateToDashboard(dashboard) {
    // Show loading modal
    showLoadingModal();
    
    // Navigate based on dashboard type
    setTimeout(() => {
        switch(dashboard) {
            case 'research-landscape':
                window.location.href = '../research-landscape/research-landscape.html';
                break;
            case 'faculty-insights':
                window.location.href = '../faculty-profiles/faculty-profiles.html';
                break;
            case 'hub-analysis':
                window.location.href = '../hub-comparison/hub-comparison.html';
                break;
            case 'research-themes':
                // Navigate to research themes dashboard when available
                console.log('Research themes dashboard coming soon');
                hideLoadingModal();
                break;
            case 'publication-analytics':
                // Navigate to publication analytics dashboard when available
                console.log('Publication analytics dashboard coming soon');
                hideLoadingModal();
                break;
            default:
                console.log('Dashboard not found:', dashboard);
                hideLoadingModal();
        }
    }, 1000);
}

function showLoadingModal() {
    const modal = document.getElementById('loading-modal');
    if (modal) {
        modal.style.display = 'block';
    }
}

function hideLoadingModal() {
    const modal = document.getElementById('loading-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function showComingSoonMessage() {
    alert('This feature is coming soon! Stay tuned for updates.');
}

// Close modal when clicking outside
window.addEventListener('click', function(event) {
    const modal = document.getElementById('loading-modal');
    if (event.target === modal) {
        hideLoadingModal();
    }
});

// Add smooth scrolling for any anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
});
