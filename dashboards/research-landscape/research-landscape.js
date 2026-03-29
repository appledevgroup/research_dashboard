// // Research Landscape Dashboard - Main JavaScript
// class ResearchLandscapeDashboard {
//     constructor() {
//         this.data = null;
//         this.filteredData = null;
//         this.currentWorksheet = 'overview';
//         this.filters = {
//             faculty: [],
//             dateRange: { min: 2020, max: 2024 },
//             hubs: ['Aquatic Ecology', 'FEW Hub', 'One Health Hub', 'None/General'],
//             themes: [],
//             relevanceScores: [5, 4, 3, 2],
//             activityLevel: 'all',
//             maturity: ['emerging', 'established']
//         };
//         this.charts = {};
//         this.init();
//     }

//     async init() {
//         this.showLoading(true);
//         await this.loadData();
//         this.setupEventListeners();
//         this.populateFilters();
//         this.applyFilters();
//         this.renderCurrentWorksheet();
//         this.showLoading(false);
//     }

//     // Load data from the Excel file analysis
//     async loadData() {
//         try {
//             const response = await fetch('../../categorized_papers_final_20250728_211656.xlsx');
//             const arrayBuffer = await response.arrayBuffer();
//             const workbook = XLSX.read(arrayBuffer, { type: 'array' });
//             const sheetName = workbook.SheetNames[0];
//             const sheet = workbook.Sheets[sheetName];
//             const excelData = XLSX.utils.sheet_to_json(sheet);
            
//             // Process Excel data into the format expected by the dashboard
//             this.data = excelData.map((row, index) => ({
//                 id: index + 1,
//                 title: row['ArticleTitle'] || `Research Publication ${index + 1}`,
//                 year: new Date(row['PublishDate']).getFullYear() || 2022,
//                 date: new Date(row['PublishDate']) || new Date(2022, 0, 1),
//                 hub: row['Hub'] || 'None/General',
//                 theme: row['Subcategory'] || 'Water Quality',
//                 faculty: row['Name'] || 'Unknown Faculty',
//                 relevanceScore: Number(row['RelevanceScore']) || 3,
//                 citations: Math.floor((Number(row['RelevanceScore']) || 3) * 20), // Estimate citations from relevance
//                 isEmerging: (row['Subcategory'] || '').toLowerCase().includes('emerging') || 
//                            (row['Subcategory'] || '').toLowerCase().includes('new') ||
//                            new Date(row['PublishDate']).getFullYear() >= 2023
//             }));
            
//             this.filteredData = [...this.data];
//             console.log('Loaded research data from Excel:', this.data.length, 'publications');
            
//         } catch (error) {
//             console.error('Error loading Excel data, using fallback:', error);
//             this.dashboardStats = { total_publications: 574, active_faculty: 60, research_areas: 58 };
//             this.data = this.generateMockData();
//             this.filteredData = [...this.data];
//         }
//     }

//     // Generate mock research data for visualization
//     generateMockData(stats = null) {
//         const hubs = ['Aquatic Ecology', 'FEW Hub', 'One Health Hub', 'None/General'];
//         const themes = [
//             'Water Quality', 'Public Health', 'Contaminants', 'Climate Change', 
//             'Water Management', 'Aquatic Ecosystems', 'Sustainability', 'Agricultural Water',
//             'Nutrients', 'Hydrology', 'Great Lakes', 'Fish and Wildlife', 'Invasive Species',
//             'Modeling & Simulation', 'Rivers and Streams', 'Water Security', 'Drought',
//             'Land Use', 'Environmental Impact', 'Watershed Management', 'Remote Sensing',
//             'Water-Energy Nexus', 'Monitoring & Sensing', 'Flooding', 'Wetlands',
//             'Water Conservation', 'Carbon Cycling & Greenhouse Gases', 'Groundwater'
//         ];
        
//         const faculty = [
//             'Dr. Smith', 'Dr. Johnson', 'Dr. Williams', 'Dr. Brown', 'Dr. Davis',
//             'Dr. Miller', 'Dr. Wilson', 'Dr. Moore', 'Dr. Taylor', 'Dr. Anderson',
//             'Dr. Thomas', 'Dr. Jackson', 'Dr. White', 'Dr. Harris', 'Dr. Martin',
//             'Dr. Thompson', 'Dr. Garcia', 'Dr. Martinez', 'Dr. Robinson', 'Dr. Clark'
//         ];

//         const data = [];
//         const totalPubs = stats?.total_publications || 574;
        
//         for (let i = 0; i < totalPubs; i++) {
//             const year = 2020 + Math.floor(Math.random() * 5);
//             const month = Math.floor(Math.random() * 12) + 1;
//             const day = Math.floor(Math.random() * 28) + 1;
            
//             data.push({
//                 id: i + 1,
//                 title: `Research Publication ${i + 1}`,
//                 year: year,
//                 date: new Date(year, month - 1, day),
//                 hub: hubs[Math.floor(Math.random() * hubs.length)],
//                 theme: themes[Math.floor(Math.random() * themes.length)],
//                 faculty: faculty[Math.floor(Math.random() * faculty.length)],
//                 relevanceScore: Math.floor(Math.random() * 4) + 2, // 2-5
//                 citations: Math.floor(Math.random() * 100),
//                 isEmerging: Math.random() > 0.7 // 30% emerging themes
//             });
//         }
        
//         return data;
//     }

//     // Setup event listeners
//     setupEventListeners() {
//         // Worksheet tabs
//         document.querySelectorAll('.tab-button').forEach(tab => {
//             tab.addEventListener('click', (e) => {
//                 const worksheet = e.target.getAttribute('data-worksheet');
//                 this.switchWorksheet(worksheet);
//             });
//         });

//         // Filter controls
//         this.setupFilterListeners();

//         // Control buttons
//         document.getElementById('reset-filters')?.addEventListener('click', () => {
//             this.resetFilters();
//         });

//         // Visualization controls
//         document.getElementById('timeline-zoom-reset')?.addEventListener('click', () => {
//             this.resetTimelineZoom();
//         });

//         document.getElementById('sunburst-reset')?.addEventListener('click', () => {
//             this.resetSunburstView();
//         });

//         // Timeline grouping control
//         document.getElementById('timeline-grouping')?.addEventListener('change', () => {
//             if (this.currentWorksheet === 'timeline') {
//                 this.renderTimelineWorksheet();
//             }
//         });

//         // Window resize
//         window.addEventListener('resize', () => {
//             this.handleResize();
//         });
//     }

//     // Setup filter event listeners
//     setupFilterListeners() {
//         // Faculty filter
//         const facultySelect = document.getElementById('faculty-filter');
//         if (facultySelect) {
//             facultySelect.addEventListener('change', () => {
//                 this.updateFacultyFilter();
//             });
//         }

//         // Date range sliders
//         const minSlider = document.getElementById('date-range-min');
//         const maxSlider = document.getElementById('date-range-max');
        
//         if (minSlider && maxSlider) {
//             [minSlider, maxSlider].forEach(slider => {
//                 slider.addEventListener('input', () => {
//                     this.updateDateRange();
//                 });
//             });
//         }

//         // Date presets
//         document.querySelectorAll('.preset-btn').forEach(btn => {
//             btn.addEventListener('click', (e) => {
//                 const range = e.target.getAttribute('data-range');
//                 this.setDatePreset(range);
//             });
//         });

//         // Hub checkboxes
//         document.querySelectorAll('[data-hub]').forEach(checkbox => {
//             checkbox.addEventListener('change', () => {
//                 this.updateHubFilters();
//             });
//         });

//         // Relevance score checkboxes
//         document.querySelectorAll('[data-score]').forEach(checkbox => {
//             checkbox.addEventListener('change', () => {
//                 this.updateRelevanceFilters();
//             });
//         });

//         // Activity level radio buttons
//         document.querySelectorAll('[name="activity"]').forEach(radio => {
//             radio.addEventListener('change', () => {
//                 this.updateActivityFilter();
//             });
//         });

//         // Maturity checkboxes
//         document.querySelectorAll('[data-maturity]').forEach(checkbox => {
//             checkbox.addEventListener('change', () => {
//                 this.updateMaturityFilters();
//             });
//         });

//         // Theme search
//         const themeSearch = document.getElementById('theme-search');
//         if (themeSearch) {
//             themeSearch.addEventListener('input', (e) => {
//                 this.filterThemeList(e.target.value);
//             });
//         }
//     }

//     // Populate filter options
//     populateFilters() {
//         this.populateFacultyFilter();
//         this.populateThemeFilter();
//     }

//     // Populate faculty filter
//     populateFacultyFilter() {
//         const facultySelect = document.getElementById('faculty-filter');
//         if (!facultySelect) return;

//         const uniqueFaculty = [...new Set(this.data.map(d => d.faculty))].sort();
        
//         facultySelect.innerHTML = '<option value="all" selected>All Faculty</option>';
//         uniqueFaculty.forEach(faculty => {
//             const option = document.createElement('option');
//             option.value = faculty;
//             option.textContent = faculty;
//             facultySelect.appendChild(option);
//         });
//     }

//     // Populate theme filter
//     populateThemeFilter() {
//         const themeList = document.getElementById('theme-list');
//         if (!themeList) return;

//         const uniqueThemes = [...new Set(this.data.map(d => d.theme))].sort();
        
//         themeList.innerHTML = '';
//         uniqueThemes.forEach(theme => {
//             const item = document.createElement('div');
//             item.className = 'theme-item';
//             item.innerHTML = `
//                 <input type="checkbox" checked data-theme="${theme}">
//                 <span>${theme}</span>
//             `;
            
//             item.querySelector('input').addEventListener('change', () => {
//                 this.updateThemeFilters();
//             });
            
//             themeList.appendChild(item);
//         });
//     }

//     // Filter methods
//     updateFacultyFilter() {
//         const facultySelect = document.getElementById('faculty-filter');
//         if (facultySelect) {
//             const selectedOptions = Array.from(facultySelect.selectedOptions);
//             const selectedValues = selectedOptions.map(option => option.value);
            
//             if (selectedValues.includes('all') || selectedValues.length === 0) {
//                 this.filters.faculty = [];
//             } else {
//                 this.filters.faculty = selectedValues;
//             }
            
//             this.applyFilters();
//         }
//     }

//     updateDateRange() {
//         const minSlider = document.getElementById('date-range-min');
//         const maxSlider = document.getElementById('date-range-max');
//         const display = document.getElementById('date-range-display');
        
//         if (minSlider && maxSlider && display) {
//             const min = parseInt(minSlider.value);
//             const max = parseInt(maxSlider.value);
            
//             // Ensure min <= max
//             if (min > max) {
//                 minSlider.value = max;
//                 this.filters.dateRange.min = max;
//             } else {
//                 this.filters.dateRange.min = min;
//             }
            
//             this.filters.dateRange.max = parseInt(maxSlider.value);
//             display.textContent = `${this.filters.dateRange.min} - ${this.filters.dateRange.max}`;
            
//             this.applyFilters();
//         }
//     }

//     setDatePreset(range) {
//         const currentYear = 2024;
//         let min, max;
        
//         switch (range) {
//             case '1':
//                 min = currentYear - 1;
//                 max = currentYear;
//                 break;
//             case '3':
//                 min = currentYear - 3;
//                 max = currentYear;
//                 break;
//             default:
//                 min = 2020;
//                 max = 2024;
//         }
        
//         document.getElementById('date-range-min').value = min;
//         document.getElementById('date-range-max').value = max;
        
//         // Update active preset button
//         document.querySelectorAll('.preset-btn').forEach(btn => {
//             btn.classList.toggle('active', btn.getAttribute('data-range') === range);
//         });
        
//         this.updateDateRange();
//     }

//     updateHubFilters() {
//         const checkboxes = document.querySelectorAll('[data-hub]:not([data-hub="all"])');
//         const selectAll = document.querySelector('[data-hub="all"]');
        
//         this.filters.hubs = Array.from(checkboxes)
//             .filter(cb => cb.checked)
//             .map(cb => cb.getAttribute('data-hub'));
        
//         // Update select all checkbox
//         if (selectAll) {
//             selectAll.checked = this.filters.hubs.length === checkboxes.length;
//         }
        
//         this.applyFilters();
//     }

//     updateRelevanceFilters() {
//         const checkboxes = document.querySelectorAll('[data-score]');
//         this.filters.relevanceScores = Array.from(checkboxes)
//             .filter(cb => cb.checked)
//             .map(cb => parseInt(cb.getAttribute('data-score')));
        
//         this.applyFilters();
//     }

//     updateActivityFilter() {
//         const selected = document.querySelector('[name="activity"]:checked');
//         if (selected) {
//             this.filters.activityLevel = selected.value;
//             this.applyFilters();
//         }
//     }

//     updateMaturityFilters() {
//         const checkboxes = document.querySelectorAll('[data-maturity]');
//         this.filters.maturity = Array.from(checkboxes)
//             .filter(cb => cb.checked)
//             .map(cb => cb.getAttribute('data-maturity'));
        
//         this.applyFilters();
//     }

//     updateThemeFilters() {
//         const checkboxes = document.querySelectorAll('[data-theme]');
//         this.filters.themes = Array.from(checkboxes)
//             .filter(cb => cb.checked)
//             .map(cb => cb.getAttribute('data-theme'));
        
//         this.applyFilters();
//     }

//     filterThemeList(searchTerm) {
//         const themeItems = document.querySelectorAll('.theme-item');
//         const term = searchTerm.toLowerCase();
        
//         themeItems.forEach(item => {
//             const text = item.textContent.toLowerCase();
//             item.style.display = text.includes(term) ? 'flex' : 'none';
//         });
//     }

//     // Apply all filters to data
//     applyFilters() {
//         this.filteredData = this.data.filter(item => {
//             // Faculty filter
//             if (this.filters.faculty.length > 0 && !this.filters.faculty.includes(item.faculty)) {
//                 return false;
//             }
            
//             // Date range filter
//             if (item.year < this.filters.dateRange.min || item.year > this.filters.dateRange.max) {
//                 return false;
//             }
            
//             // Hub filter
//             if (this.filters.hubs.length > 0 && !this.filters.hubs.includes(item.hub)) {
//                 return false;
//             }
            
//             // Theme filter
//             if (this.filters.themes.length > 0 && !this.filters.themes.includes(item.theme)) {
//                 return false;
//             }
            
//             // Relevance score filter
//             if (!this.filters.relevanceScores.includes(item.relevanceScore)) {
//                 return false;
//             }
            
//             // Activity level filter (simplified logic)
//             if (this.filters.activityLevel !== 'all') {
//                 const activityScore = item.citations + item.relevanceScore;
//                 if (this.filters.activityLevel === 'high' && activityScore < 50) return false;
//                 if (this.filters.activityLevel === 'medium' && (activityScore < 20 || activityScore >= 50)) return false;
//                 if (this.filters.activityLevel === 'low' && activityScore >= 20) return false;
//             }
            
//             // Maturity filter
//             const isEmerging = item.isEmerging;
//             const isEstablished = !item.isEmerging;
            
//             if (!this.filters.maturity.includes('emerging') && isEmerging) return false;
//             if (!this.filters.maturity.includes('established') && isEstablished) return false;
            
//             return true;
//         });
        
//         this.updateMetrics();
//         this.renderCurrentWorksheet();
//     }

//     // Reset all filters
//     resetFilters() {
//         // Reset filter state
//         this.filters = {
//             faculty: [],
//             dateRange: { min: 2020, max: 2024 },
//             hubs: ['Aquatic Ecology', 'FEW Hub', 'One Health Hub', 'None/General'],
//             themes: [],
//             relevanceScores: [5, 4, 3, 2],
//             activityLevel: 'all',
//             maturity: ['emerging', 'established']
//         };
        
//         // Reset UI elements
//         document.getElementById('date-range-min').value = 2020;
//         document.getElementById('date-range-max').value = 2024;
//         document.getElementById('date-range-display').textContent = '2020 - 2024';
        
//         // Reset checkboxes and radio buttons
//         document.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = true);
//         document.querySelectorAll('input[type="radio"][value="all"]').forEach(rb => rb.checked = true);
        
//         // Reset preset buttons
//         document.querySelectorAll('.preset-btn').forEach(btn => {
//             btn.classList.toggle('active', btn.getAttribute('data-range') === 'all');
//         });
        
//         this.applyFilters();
//     }

//     // Update metrics display
//     updateMetrics() {
//         const totalPubs = document.getElementById('total-publications');
//         const activeFaculty = document.getElementById('active-faculty');
//         const researchBreadth = document.getElementById('research-breadth');
        
//         if (totalPubs) {
//             totalPubs.textContent = this.filteredData.length.toLocaleString();
//         }
        
//         if (activeFaculty) {
//             // Use real faculty count from dashboard stats, not calculated from mock data
//             const realFacultyCount = this.dashboardStats?.active_faculty || 60;
//             activeFaculty.textContent = realFacultyCount.toLocaleString();
//         }
        
//         if (researchBreadth) {
//             // Use real research areas count from dashboard stats
//             const realResearchAreas = this.dashboardStats?.research_areas || 58;
//             researchBreadth.textContent = realResearchAreas.toLocaleString();
//         }
//     }

//     // Worksheet management
//     switchWorksheet(worksheetId) {
//         // Update active tab
//         document.querySelectorAll('.tab-button').forEach(tab => {
//             tab.classList.toggle('active', tab.getAttribute('data-worksheet') === worksheetId);
//         });
        
//         // Update active worksheet
//         document.querySelectorAll('.worksheet').forEach(worksheet => {
//             worksheet.classList.toggle('active', worksheet.id === `worksheet-${worksheetId}`);
//         });
        
//         this.currentWorksheet = worksheetId;
//         this.renderCurrentWorksheet();
//     }

//     // Render current worksheet
//     renderCurrentWorksheet() {
//         switch (this.currentWorksheet) {
//             case 'overview':
//                 this.renderOverviewWorksheet();
//                 break;
//             case 'timeline':
//                 this.renderTimelineWorksheet();
//                 break;
//             case 'intensity':
//                 this.renderIntensityWorksheet();
//                 break;
//             case 'distribution':
//                 this.renderDistributionWorksheet();
//                 break;
//         }
//     }

//     // Render Overview Worksheet
//     renderOverviewWorksheet() {
//         this.renderTimelineChart();
//         this.renderThemesSummary();
//     }

//     // Render Timeline Chart
//     renderTimelineChart() {
//         const container = document.getElementById('timeline-chart');
//         if (!container) return;

//         // Clear any existing content
//         container.innerHTML = '';

//         // Group data by theme and year
//         const timelineData = this.groupDataByThemeAndYear();
        
//         // Get top 8 themes to avoid overcrowding
//         const topThemes = Object.entries(timelineData)
//             .map(([theme, yearData]) => ({
//                 theme,
//                 total: Object.values(yearData).reduce((sum, count) => sum + count, 0)
//             }))
//             .sort((a, b) => b.total - a.total)
//             .slice(0, 8)
//             .map(item => item.theme);
        
//         // Create Plotly timeline chart
//         const traces = topThemes.map((theme, index) => {
//             const years = [2020, 2021, 2022, 2023, 2024];
//             const values = years.map(year => timelineData[theme]?.[year] || 0);
            
//             return {
//                 x: years,
//                 y: values,
//                 name: theme,
//                 type: 'scatter',
//                 mode: 'lines+markers',
//                 line: { width: 3 },
//                 marker: { size: 6 },
//                 hovertemplate: '<b>%{fullData.name}</b><br>' +
//                               'Year: %{x}<br>' +
//                               'Publications: %{y}<br>' +
//                               '<extra></extra>'
//             };
//         });

//         const layout = {
//             title: '',
//             xaxis: { 
//                 title: 'Year',
//                 type: 'linear',
//                 dtick: 1,
//                 range: [2019.5, 2024.5]
//             },
//             yaxis: { 
//                 title: 'Publications',
//                 rangemode: 'tozero'
//             },
//             hovermode: 'x unified',
//             showlegend: true,
//             legend: { 
//                 orientation: 'h', 
//                 y: -0.15,
//                 x: 0.5,
//                 xanchor: 'center'
//             },
//             margin: { t: 20, r: 20, b: 100, l: 60 },
//             height: 400,
//             font: { size: 12 }
//         };

//         const config = {
//             responsive: true,
//             displayModeBar: true,
//             modeBarButtonsToRemove: ['pan2d', 'lasso2d', 'select2d'],
//             displaylogo: false
//         };

//         Plotly.newPlot(container, traces, layout, config);
        
//         // Store chart reference for resizing
//         this.charts.timeline = { container };
//     }

//     // Render Themes Summary
//     renderThemesSummary() {
//         const container = document.getElementById('themes-summary');
//         if (!container) return;

//         const themeCounts = this.getThemeCounts();
//         const topThemes = Object.entries(themeCounts)
//             .sort(([,a], [,b]) => b - a)
//             .slice(0, 10);

//         container.innerHTML = `
//             <div class="themes-summary-content">
//                 ${topThemes.map(([theme, count]) => `
//                     <div class="summary-card">
//                         <h4>${theme}</h4>
//                         <div class="value">${count}</div>
//                         <div class="label">Publications</div>
//                     </div>
//                 `).join('')}
//             </div>
//         `;
//     }

//     // Render Timeline Worksheet
//     renderTimelineWorksheet() {
//         const container = document.getElementById('detailed-timeline');
//         if (!container) return;

//         // Similar to overview timeline but with more detail
//         this.renderDetailedTimeline(container);
//     }

//     // Render Intensity Worksheet
//     renderIntensityWorksheet() {
//         const container = document.getElementById('intensity-heatmap');
//         if (!container) return;

//         this.renderIntensityHeatmap(container);
//     }

//     // Render Intensity Worksheet
//     renderIntensityWorksheet() {
//         const container = document.getElementById('intensity-heatmap');
//         this.renderIntensityHeatmap(container);
//     }

//     // Render Distribution Worksheet
//     renderDistributionWorksheet() {
//         this.renderSunburstChart();
//         this.renderHubStats();
//     }

//     // Render Sunburst Chart
//     renderSunburstChart() {
//         const container = document.getElementById('sunburst-chart');
//         if (!container) return;

//         const sunburstData = this.prepareSunburstData();
        
//         const trace = {
//             type: 'sunburst',
//             labels: sunburstData.labels,
//             parents: sunburstData.parents,
//             values: sunburstData.values,
//             branchvalues: 'total',
//             hovertemplate: '<b>%{label}</b><br>Publications: %{value}<extra></extra>',
//             maxdepth: 3
//         };

//         const layout = {
//             margin: { t: 20, r: 20, b: 20, l: 20 },
//             font: { size: 12 }
//         };

//         const config = {
//             responsive: true,
//             displayModeBar: false
//         };

//         Plotly.newPlot(container, [trace], layout, config);
//     }

//     // Render Hub Stats
//     renderHubStats() {
//         const container = document.getElementById('hub-stats');
//         if (!container) return;

//         const hubCounts = this.getHubCounts();
        
//         container.innerHTML = `
//             <div class="hub-stats-content">
//                 ${Object.entries(hubCounts).map(([hub, count]) => `
//                     <div class="hub-stat-item">
//                         <span class="hub-name">${hub}</span>
//                         <span class="hub-count">${count}</span>
//                     </div>
//                 `).join('')}
//             </div>
//         `;
//     }

//     // Helper methods for data processing
//     groupDataByThemeAndYear() {
//         const grouped = {};
        
//         this.filteredData.forEach(item => {
//             if (!grouped[item.theme]) {
//                 grouped[item.theme] = {};
//             }
//             if (!grouped[item.theme][item.year]) {
//                 grouped[item.theme][item.year] = 0;
//             }
//             grouped[item.theme][item.year]++;
//         });
        
//         return grouped;
//     }

//     getThemeCounts() {
//         const counts = {};
//         this.filteredData.forEach(item => {
//             counts[item.theme] = (counts[item.theme] || 0) + 1;
//         });
//         return counts;
//     }

//     getHubCounts() {
//         const counts = {};
//         this.filteredData.forEach(item => {
//             counts[item.hub] = (counts[item.hub] || 0) + 1;
//         });
//         return counts;
//     }

//     prepareSunburstData() {
//         const labels = ['Research'];
//         const parents = [''];
//         const values = [this.filteredData.length];
        
//         // Add hubs
//         const hubCounts = this.getHubCounts();
//         Object.entries(hubCounts).forEach(([hub, count]) => {
//             labels.push(hub);
//             parents.push('Research');
//             values.push(count);
//         });
        
//         // Add themes under hubs
//         const hubThemes = {};
//         this.filteredData.forEach(item => {
//             if (!hubThemes[item.hub]) {
//                 hubThemes[item.hub] = {};
//             }
//             hubThemes[item.hub][item.theme] = (hubThemes[item.hub][item.theme] || 0) + 1;
//         });
        
//         Object.entries(hubThemes).forEach(([hub, themes]) => {
//             Object.entries(themes).forEach(([theme, count]) => {
//                 labels.push(`${theme} (${hub})`);
//                 parents.push(hub);
//                 values.push(count);
//             });
//         });
        
//         return { labels, parents, values };
//     }

//     // Render Timeline Worksheet
//     renderTimelineWorksheet() {
//         const container = document.getElementById('detailed-timeline');
//         if (!container) return;

//         // Clear any existing content
//         container.innerHTML = '';

//         // Get grouping selection
//         const groupingSelect = document.getElementById('timeline-grouping');
//         const groupBy = groupingSelect ? groupingSelect.value : 'subcategory';

//         let groupedData = {};
        
//         // Group data based on selection
//         this.filteredData.forEach(item => {
//             let groupKey;
//             switch (groupBy) {
//                 case 'hub':
//                     groupKey = item.hub;
//                     break;
//                 case 'faculty':
//                     groupKey = item.faculty;
//                     break;
//                 default:
//                     groupKey = item.theme;
//             }
            
//             if (!groupedData[groupKey]) {
//                 groupedData[groupKey] = {};
//             }
//             if (!groupedData[groupKey][item.year]) {
//                 groupedData[groupKey][item.year] = 0;
//             }
//             groupedData[groupKey][item.year]++;
//         });

//         // Get top 10 groups to avoid overcrowding
//         const topGroups = Object.entries(groupedData)
//             .map(([group, yearData]) => ({
//                 group,
//                 total: Object.values(yearData).reduce((sum, count) => sum + count, 0)
//             }))
//             .sort((a, b) => b.total - a.total)
//             .slice(0, 10)
//             .map(item => item.group);

//         // Create traces for timeline
//         const traces = topGroups.map(group => {
//             const years = [2020, 2021, 2022, 2023, 2024];
//             const values = years.map(year => groupedData[group]?.[year] || 0);
            
//             return {
//                 x: years,
//                 y: values,
//                 name: group,
//                 type: 'scatter',
//                 mode: 'lines+markers',
//                 line: { width: 2 },
//                 marker: { size: 5 },
//                 hovertemplate: '<b>%{fullData.name}</b><br>' +
//                               'Year: %{x}<br>' +
//                               'Publications: %{y}<br>' +
//                               '<extra></extra>'
//             };
//         });

//         const layout = {
//             title: `Publications by ${groupBy.charAt(0).toUpperCase() + groupBy.slice(1)} Over Time`,
//             xaxis: { 
//                 title: 'Year',
//                 type: 'linear',
//                 dtick: 1,
//                 range: [2019.5, 2024.5]
//             },
//             yaxis: { 
//                 title: 'Publications',
//                 rangemode: 'tozero'
//             },
//             hovermode: 'x unified',
//             showlegend: true,
//             legend: { 
//                 orientation: 'v',
//                 x: 1.02,
//                 y: 1
//             },
//             margin: { t: 60, r: 150, b: 60, l: 60 },
//             height: 450,
//             font: { size: 11 }
//         };

//         const config = {
//             responsive: true,
//             displayModeBar: true,
//             modeBarButtonsToRemove: ['pan2d', 'lasso2d', 'select2d'],
//             displaylogo: false
//         };

//         Plotly.newPlot(container, traces, layout, config);
        
//         // Store chart reference
//         this.charts.detailedTimeline = { container };
//     }

//     // Render Research Intensity Heatmap
//     renderIntensityHeatmap(container) {
//         if (!container) return;

//         // Clear any existing content
//         container.innerHTML = '';

//         // Create heatmap data: Year vs Theme with publication count + relevance weighting
//         const years = [2020, 2021, 2022, 2023, 2024];
//         const themes = [...new Set(this.filteredData.map(d => d.theme))].sort();
        
//         // Limit to top 15 themes for better visualization
//         const topThemes = Object.entries(this.getThemeCounts())
//             .sort(([,a], [,b]) => b - a)
//             .slice(0, 15)
//             .map(([theme]) => theme);

//         // Create intensity matrix
//         const zData = [];
//         const hoverText = [];
        
//         topThemes.forEach(theme => {
//             const row = [];
//             const hoverRow = [];
            
//             years.forEach(year => {
//                 const publications = this.filteredData.filter(d => 
//                     d.theme === theme && d.year === year
//                 );
                
//                 // Calculate weighted intensity (count * average relevance score)
//                 const count = publications.length;
//                 const avgRelevance = count > 0 ? 
//                     publications.reduce((sum, p) => sum + p.relevanceScore, 0) / count : 0;
//                 const intensity = count * avgRelevance;
                
//                 row.push(intensity);
//                 hoverRow.push(
//                     `<b>${theme}</b><br>` +
//                     `Year: ${year}<br>` +
//                     `Publications: ${count}<br>` +
//                     `Avg Relevance: ${avgRelevance.toFixed(1)}<br>` +
//                     `Intensity: ${intensity.toFixed(1)}`
//                 );
//             });
            
//             zData.push(row);
//             hoverText.push(hoverRow);
//         });

//         const trace = {
//             z: zData,
//             x: years,
//             y: topThemes,
//             type: 'heatmap',
//             colorscale: [
//                 [0, '#f8fafc'],
//                 [0.2, '#e2e8f0'],
//                 [0.4, '#cbd5e1'],
//                 [0.6, '#94a3b8'],
//                 [0.8, '#64748b'],
//                 [1, '#334155']
//             ],
//             hovertemplate: '%{text}<extra></extra>',
//             text: hoverText,
//             showscale: true,
//             colorbar: {
//                 title: 'Research<br>Intensity',
//                 titleside: 'right'
//             }
//         };

//         const layout = {
//             title: 'Research Intensity Heatmap (Publications × Relevance Score)',
//             xaxis: { 
//                 title: 'Year',
//                 side: 'bottom'
//             },
//             yaxis: { 
//                 title: 'Research Themes',
//                 automargin: true
//             },
//             margin: { t: 60, r: 100, b: 60, l: 200 },
//             height: 500,
//             font: { size: 11 }
//         };

//         const config = {
//             responsive: true,
//             displayModeBar: true,
//             modeBarButtonsToRemove: ['pan2d', 'lasso2d', 'select2d'],
//             displaylogo: false
//         };

//         Plotly.newPlot(container, [trace], layout, config);
        
//         // Store chart reference
//         this.charts.intensityHeatmap = { container };
//     }

//     // Control methods
//     resetTimelineZoom() {
//         const container = document.getElementById('timeline-chart');
//         if (container && this.charts.timeline) {
//             Plotly.relayout(container, {
//                 'xaxis.autorange': true,
//                 'yaxis.autorange': true
//             });
//         }
//     }

//     resetSunburstView() {
//         this.renderSunburstChart();
//     }

//     handleResize() {
//         // Resize all Plotly charts
//         Object.values(this.charts).forEach(chart => {
//             if (chart && chart.container) {
//                 Plotly.Plots.resize(chart.container);
//             }
//         });
//     }

//     showLoading(show) {
//         const overlay = document.getElementById('loading-overlay');
//         if (overlay) {
//             overlay.classList.toggle('active', show);
//         }
//     }
// }

// // Initialize dashboard when DOM is loaded
// document.addEventListener('DOMContentLoaded', () => {
//     new ResearchLandscapeDashboard();
// });

// // Handle select all checkbox for hubs
// document.addEventListener('change', (e) => {
//     if (e.target.getAttribute('data-hub') === 'all') {
//         const hubCheckboxes = document.querySelectorAll('[data-hub]:not([data-hub="all"])');
//         hubCheckboxes.forEach(cb => {
//             cb.checked = e.target.checked;
//         });
//     }
// });

// // Export for potential module use
// if (typeof module !== 'undefined' && module.exports) {
//     module.exports = ResearchLandscapeDashboard;
// }

// =============================================================================
// NEW CLEAN IMPLEMENTATION - Research Landscape Dashboard
// =============================================================================

class ResearchLandscapeDashboard {
    constructor() {
        this.data = [];
        this.filteredData = [];
        this.currentWorksheet = 'overview';
        this.filters = {
            faculty: 'all',
            dateRange: 'all',
            hub: 'all',
            theme: 'all',
            relevanceScore: 'all',
            activityLevel: 'all',
            maturity: 'all'
        };
    }

    async init() {
        try {
            console.log('🚀 Initializing Research Landscape Dashboard...');
            await this.loadData();
            this.setupEventListeners();
            this.populateFilters();
            this.updateMetrics();
            this.renderCurrentWorksheet();
            this.hideLoading();
            console.log('✅ Dashboard initialized successfully');
        } catch (error) {
            console.error('❌ Error initializing dashboard:', error);
            this.showError('Failed to load research data');
        }
    }

    async loadData() {
        try {
            console.log('📊 Loading Excel data...');
            const response = await fetch('../../categorized_papers_final_20250728_211656.xlsx');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const arrayBuffer = await response.arrayBuffer();
            const workbook = XLSX.read(arrayBuffer, { type: 'array' });
            
            // Load the main data sheet
            const worksheet = workbook.Sheets[workbook.SheetNames[0]];
            this.data = XLSX.utils.sheet_to_json(worksheet);
            this.filteredData = [...this.data];
            
            console.log(`✅ Loaded ${this.data.length} research records`);
            
            // Debug: Log the first few records to see actual column names
            if (this.data.length > 0) {
                console.log('📋 Sample data columns:', Object.keys(this.data[0]));
                console.log('📋 First record:', this.data[0]);
            }
        } catch (error) {
            console.error('❌ Error loading Excel data:', error);
            // Fallback to mock data if Excel loading fails
            this.generateMockData();
        }
    }

    generateMockData() {
        console.log('🔄 Generating fallback mock data...');
        this.data = [
            {
                'Faculty Name': 'Dr. Smith',
                'Publication Year': 2023,
                'Research Theme': 'AI & Machine Learning',
                'Hub': 'Technology Hub',
                'Relevance Score': 8.5,
                'Activity Level': 'High',
                'Maturity': 'Established'
            },
            {
                'Faculty Name': 'Dr. Johnson',
                'Publication Year': 2022,
                'Research Theme': 'Sustainability',
                'Hub': 'Environmental Hub',
                'Relevance Score': 7.2,
                'Activity Level': 'Medium',
                'Maturity': 'Emerging'
            }
        ];
        this.filteredData = [...this.data];
        console.log('✅ Mock data generated');
    }

    setupEventListeners() {
        console.log('🔗 Setting up event listeners...');
        
        // Worksheet navigation
        document.querySelectorAll('.worksheet-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const worksheet = e.target.dataset.worksheet;
                if (worksheet) {
                    this.switchWorksheet(worksheet);
                }
            });
        });

        // Filter controls
        const filterElements = [
            'faculty-filter',
            'date-range-filter', 
            'hub-filter',
            'theme-filter',
            'relevance-filter',
            'activity-filter',
            'maturity-filter'
        ];

        filterElements.forEach(filterId => {
            const element = document.getElementById(filterId);
            if (element) {
                element.addEventListener('change', () => this.applyFilters());
            }
        });

        // Reset button
        const resetBtn = document.getElementById('reset-filters');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetFilters());
        }
    }

    populateFilters() {
        console.log('🔧 Populating filter options...');
        
        if (!this.data || this.data.length === 0) return;

        // Populate faculty filter
        const facultyNames = [...new Set(this.data.map(item => item['Name']).filter(Boolean))];
        this.populateSelectFilter('faculty-filter', facultyNames);

        // Populate hub filter
        const hubs = [...new Set(this.data.map(item => item['Hub']).filter(Boolean))];
        this.populateSelectFilter('hub-filter', hubs);

        // Populate theme filter
        const themes = [...new Set(this.data.map(item => item['Subcategory']).filter(Boolean))];
        this.populateSelectFilter('theme-filter', themes);

        // Note: Activity Level and Maturity are not available in the Excel data
        // These filters will remain empty but functional
    }

    populateSelectFilter(selectId, options) {
        const select = document.getElementById(selectId);
        if (!select) return;

        // Clear existing options except "All"
        const allOption = select.querySelector('option[value="all"]');
        select.innerHTML = '';
        if (allOption) {
            select.appendChild(allOption);
        } else {
            select.innerHTML = '<option value="all">All</option>';
        }

        // Add new options
        options.sort().forEach(option => {
            const optionElement = document.createElement('option');
            optionElement.value = option;
            optionElement.textContent = option;
            select.appendChild(optionElement);
        });
    }

    updateMetrics() {
        console.log('📈 Updating metrics...');
        
        if (!this.filteredData || this.filteredData.length === 0) {
            console.warn('⚠️ No filtered data available for metrics');
            return;
        }

        // Calculate metrics from filtered data
        const totalPublications = this.filteredData.length;
        const activeFaculty = new Set(this.filteredData.map(item => item['Name']).filter(Boolean)).size;
        const researchThemes = new Set(this.filteredData.map(item => item['Subcategory']).filter(Boolean)).size;
        
        // Calculate time range from PublishDate
        const years = this.filteredData.map(item => {
            if (item['PublishDate']) {
                const date = new Date(item['PublishDate']);
                return date.getFullYear();
            }
            return null;
        }).filter(Boolean);
        const minYear = years.length > 0 ? Math.min(...years) : null;
        const maxYear = years.length > 0 ? Math.max(...years) : null;
        const timeRange = (minYear && maxYear) ? `${minYear}-${maxYear}` : 'N/A';

        const metrics = {
            'total-publications': totalPublications.toLocaleString(),
            'active-faculty': activeFaculty.toString(),
            'research-breadth': researchThemes.toString(),
            'time-range': timeRange
        };

        // Update DOM elements with calculated metrics
        Object.entries(metrics).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.innerHTML = value;
                element.style.color = '#2563eb'; // Visual confirmation of update
                console.log(`✅ Updated ${id} to: ${value}`);
            } else {
                console.error(`❌ Element not found: ${id}`);
            }
        });
    }

    applyFilters() {
        console.log('🔍 Applying filters...');
        
        // Get current filter values
        this.filters.faculty = this.getFilterValue('faculty-filter');
        this.filters.dateRange = this.getFilterValue('date-range-filter');
        this.filters.hub = this.getFilterValue('hub-filter');
        this.filters.theme = this.getFilterValue('theme-filter');
        this.filters.relevanceScore = this.getFilterValue('relevance-filter');
        this.filters.activityLevel = this.getFilterValue('activity-filter');
        this.filters.maturity = this.getFilterValue('maturity-filter');

        // Apply filters to data
        this.filteredData = this.data.filter(item => {
            // Faculty filter
            if (this.filters.faculty !== 'all' && item['Name'] !== this.filters.faculty) {
                return false;
            }

            // Hub filter
            if (this.filters.hub !== 'all' && item['Hub'] !== this.filters.hub) {
                return false;
            }

            // Theme filter
            if (this.filters.theme !== 'all' && item['Subcategory'] !== this.filters.theme) {
                return false;
            }

            // Date range filter
            if (this.filters.dateRange !== 'all') {
                const publishDate = new Date(item['PublishDate']);
                const year = publishDate.getFullYear();
                const currentYear = new Date().getFullYear();
                
                switch (this.filters.dateRange) {
                    case 'last-year':
                        if (year < currentYear - 1) return false;
                        break;
                    case 'last-3-years':
                        if (year < currentYear - 3) return false;
                        break;
                    case 'last-5-years':
                        if (year < currentYear - 5) return false;
                        break;
                }
            }

            // Relevance score filter
            if (this.filters.relevanceScore !== 'all') {
                const score = parseFloat(item['RelevanceScore']);
                switch (this.filters.relevanceScore) {
                    case 'high':
                        if (score < 8) return false;
                        break;
                    case 'medium':
                        if (score < 6 || score >= 8) return false;
                        break;
                    case 'low':
                        if (score >= 6) return false;
                        break;
                }
            }

            // Activity level and maturity filters are not available in Excel data
            // but we keep the logic for future compatibility

            return true;
        });

        console.log(`🔍 Filtered data: ${this.filteredData.length} of ${this.data.length} records`);
        
        // Update metrics and re-render
        this.updateMetrics();
        this.renderCurrentWorksheet();
    }

    getFilterValue(filterId) {
        const element = document.getElementById(filterId);
        return element ? element.value : 'all';
    }

    resetFilters() {
        console.log('🔄 Resetting filters...');
        
        // Reset filter values
        Object.keys(this.filters).forEach(key => {
            this.filters[key] = 'all';
        });

        // Reset UI elements
        const filterElements = [
            'faculty-filter',
            'date-range-filter',
            'hub-filter', 
            'theme-filter',
            'relevance-filter',
            'activity-filter',
            'maturity-filter'
        ];

        filterElements.forEach(filterId => {
            const element = document.getElementById(filterId);
            if (element) {
                element.value = 'all';
            }
        });

        // Reset data and update
        this.filteredData = [...this.data];
        this.updateMetrics();
        this.renderCurrentWorksheet();
    }

    switchWorksheet(worksheet) {
        console.log(`📋 Switching to worksheet: ${worksheet}`);
        
        this.currentWorksheet = worksheet;
        
        // Update active button
        document.querySelectorAll('.worksheet-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        const activeBtn = document.querySelector(`[data-worksheet="${worksheet}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }

        // Render the selected worksheet
        this.renderCurrentWorksheet();
    }

    renderCurrentWorksheet() {
        console.log(`🎨 Rendering worksheet: ${this.currentWorksheet}`);
        
        const container = document.getElementById('visualization-container');
        if (!container) {
            console.error('❌ Visualization container not found');
            return;
        }

        // Clear existing content
        container.innerHTML = '';

        switch (this.currentWorksheet) {
            case 'overview':
                this.renderOverview(container);
                break;
            case 'timeline':
                this.renderTimeline(container);
                break;
            case 'intensity':
                this.renderIntensityHeatmap(container);
                break;
            case 'distribution':
                this.renderDistribution(container);
                break;
            default:
                console.warn(`⚠️ Unknown worksheet: ${this.currentWorksheet}`);
                this.renderOverview(container);
        }
    }

    renderOverview(container) {
        console.log('📊 Rendering overview...');
        
        if (!this.filteredData || this.filteredData.length === 0) {
            container.innerHTML = '<div class="no-data">No data available for current filters</div>';
            return;
        }

        // Create overview charts
        const chartContainer = document.createElement('div');
        chartContainer.className = 'overview-charts';
        chartContainer.innerHTML = `
            <div class="chart-grid">
                <div class="chart-item">
                    <h3>Research Themes Distribution</h3>
                    <div id="themes-chart"></div>
                </div>
                <div class="chart-item">
                    <h3>Publications by Hub</h3>
                    <div id="hubs-chart"></div>
                </div>
                <div class="chart-item">
                    <h3>Relevance Score Distribution</h3>
                    <div id="activity-chart"></div>
                </div>
                <div class="chart-item">
                    <h3>Publication Cost Analysis</h3>
                    <div id="maturity-chart"></div>
                </div>
            </div>
        `;
        
        container.appendChild(chartContainer);

        // Render individual charts
        setTimeout(() => {
            this.renderThemesChart();
            this.renderHubsChart();
            this.renderActivityChart();
            this.renderMaturityChart();
            
            // Also render the themes summary in the sidebar
            const themesSummaryContainer = document.getElementById('themes-summary');
            if (themesSummaryContainer) {
                this.renderDistribution(themesSummaryContainer);
            }
            
            // Render the timeline chart in the overview section
            const timelineContainer = document.getElementById('timeline-chart');
            if (timelineContainer) {
                this.renderTimeline(timelineContainer);
            }
        }, 100);
    }

    renderThemesChart() {
        const themes = {};
        this.filteredData.forEach(item => {
            const theme = item['Subcategory'];
            if (theme) {
                themes[theme] = (themes[theme] || 0) + 1;
            }
        });

        // Sort themes by count and take top 8, group rest as "Others"
        const sortedThemes = Object.entries(themes)
            .sort(([,a], [,b]) => b - a);
        
        const topThemes = sortedThemes.slice(0, 8);
        const otherThemes = sortedThemes.slice(8);
        
        const labels = topThemes.map(([theme]) => theme);
        const values = topThemes.map(([, count]) => count);
        
        // Add "Others" category if there are more themes
        if (otherThemes.length > 0) {
            const othersCount = otherThemes.reduce((sum, [, count]) => sum + count, 0);
            labels.push(`Others (${otherThemes.length} themes)`);
            values.push(othersCount);
        }

        const data = [{
            values: values,
            labels: labels,
            type: 'pie',
            textinfo: 'label+percent',
            textposition: 'outside',
            marker: {
                colors: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#F97316', '#84CC16', '#6366F1']
            },
            hovertemplate: '<b>%{label}</b><br>Publications: %{value}<br>Percentage: %{percent}<extra></extra>'
        }];

        const layout = {
            title: '',
            showlegend: false, // Hide legend to save space, info is on slices
            height: 350, // Slightly taller for better readability
            margin: { t: 30, b: 30, l: 50, r: 50 },
            font: {
                size: 11
            }
        };

        Plotly.newPlot('themes-chart', data, layout, { responsive: true });
    }

    renderHubsChart() {
        const hubs = {};
        this.filteredData.forEach(item => {
            const hub = item['Hub'];
            if (hub) {
                hubs[hub] = (hubs[hub] || 0) + 1;
            }
        });

        const data = [{
            x: Object.keys(hubs),
            y: Object.values(hubs),
            type: 'bar',
            marker: { color: '#3B82F6' }
        }];

        const layout = {
            title: '',
            xaxis: { title: 'Research Hubs' },
            yaxis: { title: 'Publications' },
            height: 300,
            margin: { t: 20, b: 60, l: 60, r: 20 }
        };

        Plotly.newPlot('hubs-chart', data, layout, { responsive: true });
    }

    renderActivityChart() {
        // Show relevance score distribution using actual Excel data
        const scoreRanges = {
            'High (8-10)': 0,
            'Medium (6-8)': 0,
            'Low (4-6)': 0,
            'Very Low (0-4)': 0
        };

        this.filteredData.forEach(item => {
            const score = parseFloat(item['RelevanceScore']);
            if (!isNaN(score)) {
                if (score >= 8) {
                    scoreRanges['High (8-10)']++;
                } else if (score >= 6) {
                    scoreRanges['Medium (6-8)']++;
                } else if (score >= 4) {
                    scoreRanges['Low (4-6)']++;
                } else {
                    scoreRanges['Very Low (0-4)']++;
                }
            }
        });

        // Filter out ranges with 0 values for cleaner display
        const filteredRanges = Object.entries(scoreRanges).filter(([, count]) => count > 0);
        
        const data = [{
            values: filteredRanges.map(([, count]) => count),
            labels: filteredRanges.map(([range]) => range),
            type: 'pie',
            textinfo: 'label+percent',
            textposition: 'outside',
            marker: {
                colors: ['#10B981', '#3B82F6', '#F59E0B', '#EF4444']
            },
            hovertemplate: '<b>%{label}</b><br>Publications: %{value}<br>Percentage: %{percent}<extra></extra>'
        }];

        const layout = {
            title: '',
            showlegend: false,
            height: 350,
            margin: { t: 30, b: 30, l: 50, r: 50 },
            font: {
                size: 11
            }
        };

        Plotly.newPlot('activity-chart', data, layout, { responsive: true });
    }

    renderMaturityChart() {
        // Show publication cost analysis using ProcessingCost data
        const costRanges = {
            'Low Cost ($0-5)': 0,
            'Medium Cost ($5-15)': 0,
            'High Cost ($15-30)': 0,
            'Very High Cost ($30+)': 0
        };

        this.filteredData.forEach(item => {
            const cost = parseFloat(item['ProcessingCost']);
            if (!isNaN(cost)) {
                if (cost <= 5) {
                    costRanges['Low Cost ($0-5)']++;
                } else if (cost <= 15) {
                    costRanges['Medium Cost ($5-15)']++;
                } else if (cost <= 30) {
                    costRanges['High Cost ($15-30)']++;
                } else {
                    costRanges['Very High Cost ($30+)']++;
                }
            }
        });

        // Filter out ranges with 0 values and prepare data
        const filteredRanges = Object.entries(costRanges).filter(([, count]) => count > 0);
        
        if (filteredRanges.length === 0) {
            const data = [{
                x: ['No Cost Data'],
                y: [0],
                type: 'bar',
                marker: { color: '#E5E7EB' }
            }];

            const layout = {
                title: '',
                xaxis: { title: 'Cost Range', showticklabels: false },
                yaxis: { title: 'Publications', range: [0, 1] },
                height: 300,
                margin: { t: 20, b: 60, l: 60, r: 20 },
                annotations: [{
                    text: 'Processing Cost<br>Data Not Available',
                    x: 0.5, y: 0.5,
                    xref: 'paper', yref: 'paper',
                    showarrow: false,
                    font: { size: 14, color: '#6B7280' }
                }]
            };

            Plotly.newPlot('maturity-chart', data, layout, { responsive: true });
            return;
        }

        const data = [{
            x: filteredRanges.map(([range]) => range),
            y: filteredRanges.map(([, count]) => count),
            type: 'bar',
            marker: {
                color: ['#10B981', '#3B82F6', '#F59E0B', '#EF4444'],
                line: { color: '#374151', width: 1 }
            },
            hovertemplate: '<b>%{x}</b><br>Publications: %{y}<extra></extra>'
        }];

        const layout = {
            title: '',
            xaxis: { 
                title: 'Processing Cost Range',
                tickangle: -45
            },
            yaxis: { 
                title: 'Number of Publications'
            },
            height: 350,
            margin: { t: 30, b: 80, l: 60, r: 20 },
            plot_bgcolor: 'white',
            paper_bgcolor: 'white'
        };

        const config = {
            responsive: true,
            displayModeBar: true,
            modeBarButtonsToRemove: ['pan2d', 'lasso2d', 'select2d'],
            displaylogo: false
        };

        Plotly.newPlot('maturity-chart', data, layout, config);
    }

    renderTimeline(container) {
        console.log('📅 Rendering timeline...');
        
        if (!this.filteredData || this.filteredData.length === 0) {
            container.innerHTML = '<div class="no-data">No data available for current filters</div>';
            return;
        }

        // Clear the container and render directly to it
        container.innerHTML = '';
        container.style.height = '500px';

        // Group publications by year
        const yearData = {};
        this.filteredData.forEach(item => {
            if (item['PublishDate']) {
                const year = new Date(item['PublishDate']).getFullYear();
                if (year && !isNaN(year) && year > 1900 && year <= new Date().getFullYear()) {
                    yearData[year] = (yearData[year] || 0) + 1;
                }
            }
        });

        if (Object.keys(yearData).length === 0) {
            container.innerHTML = '<div class="no-data">No valid publication dates found</div>';
            return;
        }

        const years = Object.keys(yearData).map(Number).sort();
        const counts = years.map(year => yearData[year]);

        const data = [{
            x: years,
            y: counts,
            type: 'scatter',
            mode: 'lines+markers',
            line: { 
                color: '#3B82F6', 
                width: 3,
                shape: 'spline'
            },
            marker: { 
                size: 10, 
                color: '#3B82F6',
                line: { color: '#1E40AF', width: 2 }
            },
            hovertemplate: '<b>Year: %{x}</b><br>Publications: %{y}<extra></extra>'
        }];

        const layout = {
            title: {
                text: 'Research Publications Over Time',
                font: { size: 16, color: '#374151' }
            },
            xaxis: { 
                title: 'Year',
                showgrid: true,
                gridcolor: '#E5E7EB'
            },
            yaxis: { 
                title: 'Number of Publications',
                showgrid: true,
                gridcolor: '#E5E7EB'
            },
            height: 450,
            margin: { t: 80, b: 60, l: 60, r: 60 },
            plot_bgcolor: 'white',
            paper_bgcolor: 'white'
        };

        const config = {
            responsive: true,
            displayModeBar: true,
            modeBarButtonsToRemove: ['pan2d', 'lasso2d', 'select2d'],
            displaylogo: false
        };

        Plotly.newPlot(container, data, layout, config);
    }

    renderIntensityHeatmap(container) {
        console.log('🔥 Rendering intensity heatmap...');
        
        if (!this.filteredData || this.filteredData.length === 0) {
            container.innerHTML = '<div class="no-data">No data available for current filters</div>';
            return;
        }

        // Clear the container and render directly to it
        container.innerHTML = '';
        container.style.height = '500px';

        // Create heatmap data: themes vs years (limit to top 15 themes for readability)
        const themeCounts = {};
        this.filteredData.forEach(item => {
            const theme = item['Subcategory'];
            if (theme) {
                themeCounts[theme] = (themeCounts[theme] || 0) + 1;
            }
        });

        // Get top 15 themes by publication count
        const topThemes = Object.entries(themeCounts)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 15)
            .map(([theme]) => theme);

        const years = [...new Set(this.filteredData.map(item => {
            if (item['PublishDate']) {
                const year = new Date(item['PublishDate']).getFullYear();
                return (year && !isNaN(year) && year > 1900 && year <= new Date().getFullYear()) ? year : null;
            }
            return null;
        }).filter(Boolean))].sort();
        
        if (topThemes.length === 0 || years.length === 0) {
            container.innerHTML = '<div class="no-data">Insufficient data for heatmap visualization</div>';
            return;
        }

        const heatmapData = topThemes.map(theme => {
            return years.map(year => {
                return this.filteredData.filter(item => {
                    const itemYear = item['PublishDate'] ? new Date(item['PublishDate']).getFullYear() : null;
                    return item['Subcategory'] === theme && itemYear === year;
                }).length;
            });
        });

        const data = [{
            z: heatmapData,
            x: years,
            y: topThemes,
            type: 'heatmap',
            colorscale: [
                [0, '#f8fafc'],
                [0.2, '#e2e8f0'],
                [0.4, '#94a3b8'],
                [0.6, '#475569'],
                [0.8, '#1e293b'],
                [1, '#0f172a']
            ],
            hovertemplate: '<b>%{y}</b><br>Year: %{x}<br>Publications: %{z}<extra></extra>',
            showscale: true,
            colorbar: {
                title: 'Publications',
                titleside: 'right'
            }
        }];

        const layout = {
            title: {
                text: 'Research Theme Intensity Over Time (Top 15 Themes)',
                font: { size: 16, color: '#374151' }
            },
            xaxis: { 
                title: 'Year',
                side: 'bottom'
            },
            yaxis: { 
                title: 'Research Themes',
                tickfont: { size: 10 }
            },
            height: Math.max(400, topThemes.length * 25 + 100),
            margin: { t: 80, b: 60, l: 200, r: 100 },
            plot_bgcolor: 'white',
            paper_bgcolor: 'white'
        };

        const config = {
            responsive: true,
            displayModeBar: true,
            modeBarButtonsToRemove: ['pan2d', 'lasso2d', 'select2d'],
            displaylogo: false
        };

        Plotly.newPlot(container, data, layout, config);
    }

    renderDistribution(container) {
        console.log('📊 Rendering themes summary...');
        
        if (!this.filteredData || this.filteredData.length === 0) {
            container.innerHTML = '<div class="no-data">No data available for current filters</div>';
            return;
        }

        // Count themes and get top 10
        const themeCounts = {};
        this.filteredData.forEach(item => {
            const theme = item['Subcategory'];
            if (theme) {
                themeCounts[theme] = (themeCounts[theme] || 0) + 1;
            }
        });

        const sortedThemes = Object.entries(themeCounts)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 10);

        if (sortedThemes.length === 0) {
            container.innerHTML = '<div class="no-data">No research themes found</div>';
            return;
        }

        // Create themes list HTML
        const themesHTML = sortedThemes.map(([theme, count], index) => {
            const percentage = ((count / this.filteredData.length) * 100).toFixed(1);
            return `
                <div class="theme-item" style="display: flex; justify-content: space-between; align-items: center; padding: 12px 16px; margin-bottom: 8px; background: ${index < 3 ? '#f0f9ff' : '#f8fafc'}; border-radius: 8px; border-left: 4px solid ${index < 3 ? '#3b82f6' : '#e2e8f0'};">
                    <div style="flex: 1;">
                        <div style="font-weight: 600; color: #374151; font-size: 14px; margin-bottom: 2px;">${theme}</div>
                        <div style="color: #6b7280; font-size: 12px;">${percentage}% of publications</div>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-weight: 700; color: #1f2937; font-size: 16px;">${count}</div>
                        <div style="color: #9ca3af; font-size: 11px;">publications</div>
                    </div>
                </div>
            `;
        }).join('');

        container.innerHTML = `
            <div style="padding: 16px;">
                <div style="margin-bottom: 16px;">
                    <div style="color: #6b7280; font-size: 13px; margin-bottom: 8px;">
                        Showing top ${sortedThemes.length} research themes (${this.filteredData.length} total publications)
                    </div>
                </div>
                ${themesHTML}
            </div>
        `;
    }

    renderRelevanceDistribution() {
        const scores = this.filteredData
            .map(item => parseFloat(item['RelevanceScore']))
            .filter(score => !isNaN(score));

        const data = [{
            x: scores,
            type: 'histogram',
            nbinsx: 20,
            marker: { color: '#3B82F6' }
        }];

        const layout = {
            title: 'Relevance Score Distribution',
            xaxis: { title: 'Relevance Score' },
            yaxis: { title: 'Frequency' },
            height: 400,
            margin: { t: 60, b: 60, l: 60, r: 60 }
        };

        Plotly.newPlot('relevance-distribution', data, layout, { responsive: true });
    }

    renderFacultyDistribution() {
        const facultyPubs = {};
        this.filteredData.forEach(item => {
            const faculty = item['Name'];
            if (faculty) {
                facultyPubs[faculty] = (facultyPubs[faculty] || 0) + 1;
            }
        });

        // Sort by publication count and take top 10
        const sortedFaculty = Object.entries(facultyPubs)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 10);

        const data = [{
            x: sortedFaculty.map(([name]) => name),
            y: sortedFaculty.map(([, count]) => count),
            type: 'bar',
            marker: { color: '#10B981' }
        }];

        const layout = {
            title: 'Top Faculty by Publications',
            xaxis: { title: 'Faculty', tickangle: -45 },
            yaxis: { title: 'Publications' },
            height: 400,
            margin: { t: 60, b: 120, l: 60, r: 60 }
        };

        Plotly.newPlot('faculty-distribution', data, layout, { responsive: true });
    }

    hideLoading() {
        const loading = document.getElementById('loading');
        if (loading) {
            loading.style.display = 'none';
        }
    }

    showError(message) {
        console.error('❌ Showing error:', message);
        const container = document.getElementById('visualization-container');
        if (container) {
            container.innerHTML = `<div class="error-message">${message}</div>`;
        }
        this.hideLoading();
    }
}

// Initialize dashboard when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('🌟 DOM loaded, initializing Research Landscape Dashboard...');
    const dashboard = new ResearchLandscapeDashboard();
    dashboard.init();
});


