/**
 * Theme Filters Module
 * Manages all filtering functionality for the Research Theme Deep-Dive dashboard
 */

class ThemeFilters {
    constructor(dashboard) {
        this.dashboard = dashboard;
        this.searchTimeout = null;
        this.availableThemes = [];
        this.initializeFilters();
    }

    initializeFilters() {
        console.log('🔧 Initializing theme filters...');
        
        this.setupEventListeners();
        this.initializeThemeSearch();
        this.updateAvailableThemes();
    }

    setupEventListeners() {
        // Category filters
        document.querySelectorAll('#themeCategoryFilters input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.dashboard.applyFilters();
            });
        });

        // Hub filters
        document.querySelectorAll('#hubFilters input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.dashboard.applyFilters();
            });
        });

        // Quality range sliders
        const minQuality = document.getElementById('minQuality');
        const maxQuality = document.getElementById('maxQuality');
        
        if (minQuality && maxQuality) {
            minQuality.addEventListener('input', () => {
                this.updateQualityRange();
                this.dashboard.applyFilters();
            });
            
            maxQuality.addEventListener('input', () => {
                this.updateQualityRange();
                this.dashboard.applyFilters();
            });
        }

        // Publication count slider
        const minPubCount = document.getElementById('minPubCount');
        if (minPubCount) {
            minPubCount.addEventListener('input', () => {
                this.updatePubCountDisplay();
                this.dashboard.applyFilters();
            });
        }

        // Analysis mode selector
        const analysisMode = document.getElementById('analysisMode');
        if (analysisMode) {
            analysisMode.addEventListener('change', () => {
                this.handleAnalysisModeChange();
                this.dashboard.applyFilters();
            });
        }

        // Theme search
        const themeSearch = document.getElementById('themeSearchInput');
        if (themeSearch) {
            themeSearch.addEventListener('input', (e) => {
                this.handleThemeSearch(e.target.value);
            });
            
            themeSearch.addEventListener('focus', () => {
                this.showSearchResults();
            });
            
            themeSearch.addEventListener('blur', () => {
                // Delay hiding to allow clicking on results
                setTimeout(() => this.hideSearchResults(), 200);
            });
        }

        // Clear filters button
        const clearFilters = document.getElementById('clearFilters');
        if (clearFilters) {
            clearFilters.addEventListener('click', () => {
                this.clearAllFilters();
            });
        }
    }

    initializeThemeSearch() {
        const searchContainer = document.getElementById('searchResults');
        if (searchContainer) {
            searchContainer.style.display = 'none';
        }
    }

    updateAvailableThemes() {
        if (this.dashboard.data) {
            this.availableThemes = this.dashboard.data.map(item => ({
                theme: item.theme,
                category: item.category,
                publicationCount: item.publicationCount,
                qualityScore: item.qualityScore,
                hub: item.hub
            }));
        }
    }

    handleThemeSearch(searchTerm) {
        // Clear previous timeout
        if (this.searchTimeout) {
            clearTimeout(this.searchTimeout);
        }

        // Debounce search
        this.searchTimeout = setTimeout(() => {
            this.performThemeSearch(searchTerm);
        }, 300);
    }

    performThemeSearch(searchTerm) {
        const searchResults = document.getElementById('searchResults');
        if (!searchResults) return;

        if (searchTerm.length < 2) {
            this.hideSearchResults();
            this.dashboard.filters.searchTerms = [];
            this.dashboard.applyFilters();
            return;
        }

        // Find matching themes
        const matches = this.availableThemes.filter(theme =>
            theme.theme.toLowerCase().includes(searchTerm.toLowerCase())
        );

        // Update search results display
        this.displaySearchResults(matches, searchTerm);

        // Update dashboard filters
        this.dashboard.filters.searchTerms = [searchTerm];
        this.dashboard.applyFilters();
    }

    displaySearchResults(matches, searchTerm) {
        const searchResults = document.getElementById('searchResults');
        if (!searchResults) return;

        if (matches.length === 0) {
            searchResults.innerHTML = `
                <div class="search-result-item">
                    <div class="search-result-meta">No themes found for "${searchTerm}"</div>
                </div>
            `;
        } else {
            searchResults.innerHTML = matches.slice(0, 8).map(match => `
                <div class="search-result-item" data-theme="${match.theme}">
                    <div>${this.highlightSearchTerm(match.theme, searchTerm)}</div>
                    <div class="search-result-meta">
                        ${match.category} • ${match.publicationCount} pubs • ${match.qualityScore.toFixed(1)} quality
                    </div>
                </div>
            `).join('');

            // Add click handlers to search results
            searchResults.querySelectorAll('.search-result-item').forEach(item => {
                item.addEventListener('click', () => {
                    this.selectThemeFromSearch(item.dataset.theme);
                });
            });
        }

        this.showSearchResults();
    }

    highlightSearchTerm(text, searchTerm) {
        const regex = new RegExp(`(${searchTerm})`, 'gi');
        return text.replace(regex, '<strong>$1</strong>');
    }

    selectThemeFromSearch(themeName) {
        const searchInput = document.getElementById('themeSearchInput');
        if (searchInput) {
            searchInput.value = themeName;
        }

        this.dashboard.filters.searchTerms = [themeName];
        this.dashboard.applyFilters();
        this.hideSearchResults();
    }

    showSearchResults() {
        const searchResults = document.getElementById('searchResults');
        if (searchResults) {
            searchResults.style.display = 'block';
        }
    }

    hideSearchResults() {
        const searchResults = document.getElementById('searchResults');
        if (searchResults) {
            searchResults.style.display = 'none';
        }
    }

    updateQualityRange() {
        const minQuality = document.getElementById('minQuality');
        const maxQuality = document.getElementById('maxQuality');
        const rangeText = document.getElementById('qualityRangeText');

        if (minQuality && maxQuality && rangeText) {
            const min = parseFloat(minQuality.value);
            const max = parseFloat(maxQuality.value);

            // Ensure min <= max
            if (min > max) {
                minQuality.value = max;
            }

            rangeText.textContent = `${min.toFixed(1)} - ${max.toFixed(1)}`;
        }
    }

    updatePubCountDisplay() {
        const minPubCount = document.getElementById('minPubCount');
        const pubCountText = document.getElementById('pubCountText');

        if (minPubCount && pubCountText) {
            const count = parseInt(minPubCount.value);
            pubCountText.textContent = `≥ ${count} publications`;
        }
    }

    handleAnalysisModeChange() {
        const analysisMode = document.getElementById('analysisMode');
        if (!analysisMode) return;

        const mode = analysisMode.value;
        console.log(`Analysis mode changed to: ${mode}`);

        // Adjust filters based on analysis mode
        switch (mode) {
            case 'relationships':
                this.optimizeForRelationships();
                break;
            case 'maturity':
                this.optimizeForMaturity();
                break;
            case 'quality':
                this.optimizeForQuality();
                break;
            default: // overview
                this.resetToOverview();
        }
    }

    optimizeForRelationships() {
        // Focus on themes with strong connections
        const minPubCount = document.getElementById('minPubCount');
        if (minPubCount) {
            minPubCount.value = 20; // Higher threshold for relationship analysis
            this.updatePubCountDisplay();
        }

        // Enable major and medium themes
        this.setCategories(['major', 'medium']);
    }

    optimizeForMaturity() {
        // Include all categories for maturity analysis
        this.setCategories(['major', 'medium', 'minor']);
        
        // Reset publication count threshold
        const minPubCount = document.getElementById('minPubCount');
        if (minPubCount) {
            minPubCount.value = 1;
            this.updatePubCountDisplay();
        }
    }

    optimizeForQuality() {
        // Focus on themes with sufficient data for quality analysis
        const minPubCount = document.getElementById('minPubCount');
        if (minPubCount) {
            minPubCount.value = 10;
            this.updatePubCountDisplay();
        }

        this.setCategories(['major', 'medium']);
    }

    resetToOverview() {
        // Default settings for overview
        this.setCategories(['major', 'medium']);
        
        const minPubCount = document.getElementById('minPubCount');
        if (minPubCount) {
            minPubCount.value = 1;
            this.updatePubCountDisplay();
        }
    }

    setCategories(categories) {
        document.querySelectorAll('#themeCategoryFilters input[type="checkbox"]').forEach(checkbox => {
            checkbox.checked = categories.includes(checkbox.value);
        });
    }

    clearAllFilters() {
        console.log('🧹 Clearing all theme filters...');

        // Reset category checkboxes
        document.querySelectorAll('#themeCategoryFilters input[type="checkbox"]').forEach(checkbox => {
            checkbox.checked = ['major', 'medium'].includes(checkbox.value);
        });

        // Reset hub checkboxes
        document.querySelectorAll('#hubFilters input[type="checkbox"]').forEach(checkbox => {
            checkbox.checked = true;
        });

        // Reset quality range
        const minQuality = document.getElementById('minQuality');
        const maxQuality = document.getElementById('maxQuality');
        if (minQuality && maxQuality) {
            minQuality.value = 1;
            maxQuality.value = 5;
            this.updateQualityRange();
        }

        // Reset publication count
        const minPubCount = document.getElementById('minPubCount');
        if (minPubCount) {
            minPubCount.value = 1;
            this.updatePubCountDisplay();
        }

        // Clear search
        const searchInput = document.getElementById('themeSearchInput');
        if (searchInput) {
            searchInput.value = '';
        }
        this.hideSearchResults();

        // Reset analysis mode
        const analysisMode = document.getElementById('analysisMode');
        if (analysisMode) {
            analysisMode.value = 'overview';
        }

        // Clear dashboard filters
        this.dashboard.filters.searchTerms = [];
        this.dashboard.applyFilters();
    }

    getFilterSummary() {
        const categories = Array.from(
            document.querySelectorAll('#themeCategoryFilters input:checked')
        ).map(cb => cb.value);

        const hubs = Array.from(
            document.querySelectorAll('#hubFilters input:checked')
        ).map(cb => cb.value);

        const minQuality = document.getElementById('minQuality')?.value || 1;
        const maxQuality = document.getElementById('maxQuality')?.value || 5;
        const minPubCount = document.getElementById('minPubCount')?.value || 1;
        const analysisMode = document.getElementById('analysisMode')?.value || 'overview';
        const searchTerms = this.dashboard.filters.searchTerms || [];

        return {
            categories,
            hubs,
            qualityRange: [parseFloat(minQuality), parseFloat(maxQuality)],
            minPubCount: parseInt(minPubCount),
            analysisMode,
            searchTerms,
            activeFilters: this.countActiveFilters()
        };
    }

    countActiveFilters() {
        let count = 0;

        // Count category filters (if not default)
        const categories = Array.from(
            document.querySelectorAll('#themeCategoryFilters input:checked')
        ).map(cb => cb.value);
        if (!this.arraysEqual(categories, ['major', 'medium'])) count++;

        // Count hub filters (if not all selected)
        const hubs = Array.from(
            document.querySelectorAll('#hubFilters input:checked')
        ).map(cb => cb.value);
        const allHubs = Array.from(
            document.querySelectorAll('#hubFilters input')
        ).map(cb => cb.value);
        if (hubs.length !== allHubs.length) count++;

        // Count quality range (if not default)
        const minQuality = parseFloat(document.getElementById('minQuality')?.value || 1);
        const maxQuality = parseFloat(document.getElementById('maxQuality')?.value || 5);
        if (minQuality !== 1 || maxQuality !== 5) count++;

        // Count publication count (if not default)
        const minPubCount = parseInt(document.getElementById('minPubCount')?.value || 1);
        if (minPubCount !== 1) count++;

        // Count search terms
        if (this.dashboard.filters.searchTerms.length > 0) count++;

        return count;
    }

    arraysEqual(a, b) {
        if (a.length !== b.length) return false;
        return a.every((val, i) => val === b[i]);
    }

    // Public method to update filters from external sources
    updateFilters(newFilters) {
        if (newFilters.categories) {
            this.setCategories(newFilters.categories);
        }

        if (newFilters.qualityRange) {
            const [min, max] = newFilters.qualityRange;
            document.getElementById('minQuality').value = min;
            document.getElementById('maxQuality').value = max;
            this.updateQualityRange();
        }

        if (newFilters.minPubCount) {
            document.getElementById('minPubCount').value = newFilters.minPubCount;
            this.updatePubCountDisplay();
        }

        if (newFilters.searchTerms) {
            const searchInput = document.getElementById('themeSearchInput');
            if (searchInput && newFilters.searchTerms.length > 0) {
                searchInput.value = newFilters.searchTerms[0];
            }
        }

        this.dashboard.applyFilters();
    }
}

// Make available globally
window.ThemeFilters = ThemeFilters;
