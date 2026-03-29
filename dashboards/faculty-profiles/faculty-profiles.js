// /**
//  * Faculty Research Profiles Dashboard
//  * Core implementation with data validation insights
//  */

// class FacultyProfilesDashboard {
//     constructor() {
//         this.currentWorksheet = 'overview';
//         this.filters = {
//             faculty: [],
//             dateRange: { start: 2020, end: 2024 },
//             hubs: ['Aquatic Ecology', 'FEW Hub', 'One Health Hub', 'None/General'],
//             themes: [],
//             volume: 'all'
//         };
//         this.data = null;
//         this.facultyData = null;
//         this.networkFilter = 'top20'; // Start with top 20 for readability
        
//         this.init();
//     }

//     async init() {
//         try {
//             await this.loadData();
//             this.setupEventListeners();
//             this.populateFilters();
//             this.updateMetrics();
//             this.renderCurrentWorksheet();
//             this.hideLoading();
//         } catch (error) {
//             console.error('Error initializing dashboard:', error);
//             this.showError('Failed to load faculty data');
//         }
//     }

//     // async loadData() {
//     //     try {
//     //         const response = await fetch('../../assets/data/dashboard_stats.json');
//     //         this.data = await response.json();
//     //         this.generateFacultyData();
//     //     } catch (error) {
//     //         console.error('Error loading data:', error);
//     //         this.data = { total_publications: 574, active_faculty: 60, research_areas: 58 };
//     //         this.generateFacultyData();
//     //     }
//     // }


//     async loadData() {
//         try {
//             const response = await fetch('../../categorized_papers_final_20250728_211656.xlsx');
//             const arrayBuffer = await response.arrayBuffer();
//             const workbook = XLSX.read(arrayBuffer, { type: 'array' });
//             const sheetName = workbook.SheetNames[0];
//             const sheet = workbook.Sheets[sheetName];
//             const data = XLSX.utils.sheet_to_json(sheet);
    
//             const facultyMap = {};
//             data.forEach(row => {
//                 const name = row['Name'];
//                 if (!name) return; 

//                 if (!facultyMap[name]) {
//                     facultyMap[name] = {
//                         name: name,
//                         hub: row['Hub'],
//                         publications: []
//                     };
//                 }
//                 facultyMap[name].publications.push({
//                     theme: row['Subcategory'],
//                     relevanceScore: Number(row['RelevanceScore']),
//                     articleId: row['ArticleId'],
//                     title: row['ArticleTitle'],
//                     journal: row['JournalName'],
//                     publishDate: row['PublishDate'],
//                     doi: row['DOI']
//                 });
//             });

//             this.facultyData = Object.values(facultyMap)
//                 .map((faculty, index) => ({
//                     ...faculty,
//                     id: index,
//                     publicationCount: faculty.publications.length,
//                     themes: [...new Set(faculty.publications.map(p => p.theme))].slice(0, 5),
//                     primaryHub: faculty.hub || 'None/General',
//                     diversityScore: Math.min(faculty.publications.length / 10, 1), // Based on publication count
//                     collaborationScore: Math.min(faculty.publications.length / 5 + 3, 8) // Based on publication activity
//                 }))
//                 .sort((a, b) => b.publicationCount - a.publicationCount);
            
//         } catch (error) {
//             console.error('Error loading Excel data, using fallback:', error);
//             // Use the old mock data generation as fallback
//             this.data = { total_publications: 574, active_faculty: 60, research_areas: 58 };
//             this.generateFacultyData();
//         }
//     }

//     generateFacultyData() {
//         // Generate 60 faculty members with realistic data distribution
//         const facultyNames = [
//             "Dr. Sarah Chen", "Dr. Michael Rodriguez", "Dr. Emily Johnson", "Dr. David Kim",
//             "Dr. Lisa Anderson", "Dr. James Wilson", "Dr. Maria Garcia", "Dr. Robert Brown",
//             "Dr. Jennifer Davis", "Dr. Christopher Lee", "Dr. Amanda Taylor", "Dr. Kevin Wang",
//             "Dr. Rachel Green", "Dr. Daniel Martinez", "Dr. Nicole Thompson", "Dr. Steven Clark",
//             "Dr. Jessica Miller", "Dr. Brian Adams", "Dr. Lauren White", "Dr. Mark Johnson",
//             "Dr. Samantha Lee", "Dr. Andrew Davis", "Dr. Michelle Brown", "Dr. Ryan Wilson",
//             "Dr. Stephanie Garcia", "Dr. Jonathan Kim", "Dr. Ashley Martinez", "Dr. Matthew Chen",
//             "Dr. Kimberly Anderson", "Dr. Joshua Rodriguez", "Dr. Megan Taylor", "Dr. Tyler Green",
//             "Dr. Brittany Thompson", "Dr. Jordan Clark", "Dr. Alexis Miller", "Dr. Brandon Adams",
//             "Dr. Danielle White", "Dr. Cameron Johnson", "Dr. Morgan Lee", "Dr. Austin Davis",
//             "Dr. Sydney Brown", "Dr. Connor Wilson", "Dr. Paige Garcia", "Dr. Evan Kim",
//             "Dr. Brooke Martinez", "Dr. Garrett Chen", "Dr. Chloe Anderson", "Dr. Blake Rodriguez",
//             "Dr. Natalie Taylor", "Dr. Trevor Green", "Dr. Haley Thompson", "Dr. Caleb Clark",
//             "Dr. Mackenzie Miller", "Dr. Ian Adams", "Dr. Jenna White", "Dr. Lucas Johnson",
//             "Dr. Kayla Lee", "Dr. Mason Davis", "Dr. Sophia Brown", "Dr. Logan Wilson"
//         ];

//         const themes = ['Water Quality', 'Public Health', 'Contaminants', 'Climate Change', 'Water Management',
//             'Aquatic Ecosystems', 'Sustainability', 'Agricultural Water', 'Nutrients', 'Hydrology'];

//         const hubs = ['Aquatic Ecology', 'FEW Hub', 'One Health Hub', 'None/General'];

//         this.facultyData = facultyNames.map((name, index) => {
//             const productivity = Math.random();
//             let publicationCount;
//             if (productivity > 0.8) publicationCount = Math.floor(Math.random() * 25) + 15;
//             else if (productivity > 0.5) publicationCount = Math.floor(Math.random() * 10) + 5;
//             else publicationCount = Math.floor(Math.random() * 5) + 1;

//             const themeCount = Math.min(Math.floor(publicationCount / 2) + 1, 5);
//             const facultyThemes = themes.slice(0, themeCount);
//             const primaryHub = hubs[Math.floor(Math.random() * hubs.length)];

//             const publications = [];
//             for (let i = 0; i < publicationCount; i++) {
//                 publications.push({
//                     year: 2020 + Math.floor(Math.random() * 5),
//                     theme: facultyThemes[Math.floor(Math.random() * facultyThemes.length)],
//                     relevanceScore: Math.random() * 5 + 3
//                 });
//             }

//             return {
//                 id: index,
//                 name: name,
//                 publications: publications,
//                 publicationCount: publicationCount,
//                 themes: facultyThemes,
//                 primaryHub: primaryHub,
//                 diversityScore: themeCount / publicationCount,
//                 collaborationScore: Math.random() * 5 + 3
//             };
//         });

//         this.facultyData.sort((a, b) => b.publicationCount - a.publicationCount);
//     }

//     setupEventListeners() {
//         // Worksheet tabs
//         document.querySelectorAll('.tab-btn').forEach(btn => {
//             btn.addEventListener('click', (e) => {
//                 this.switchWorksheet(e.target.dataset.worksheet);
//             });
//         });

//         // Network controls
//         document.getElementById('network-filter')?.addEventListener('change', (e) => {
//             this.networkFilter = e.target.value;
//             if (this.currentWorksheet === 'network') {
//                 this.renderNetworkWorksheet();
//             }
//         });

//         // Profile selection
//         document.getElementById('profile-faculty')?.addEventListener('change', (e) => {
//             this.showFacultyProfile(e.target.value);
//         });
//     }

//     populateFilters() {
//         // Populate faculty dropdown
//         const profileSelect = document.getElementById('profile-faculty');
//         if (profileSelect) {
//             profileSelect.innerHTML = '<option value="">Select Faculty Member...</option>';
//             this.facultyData.forEach(faculty => {
//                 const option = document.createElement('option');
//                 option.value = faculty.id;
//                 option.textContent = `${faculty.name} (${faculty.publicationCount} pubs)`;
//                 profileSelect.appendChild(option);
//             });
//         }
//     }

//     updateMetrics() {
//         document.getElementById('total-faculty').textContent = this.facultyData.length;
//         document.getElementById('total-publications').textContent = 
//             this.facultyData.reduce((sum, f) => sum + f.publicationCount, 0);
//         document.getElementById('collaboration-score').textContent = 
//             (this.facultyData.reduce((sum, f) => sum + f.collaborationScore, 0) / this.facultyData.length).toFixed(1);
//         document.getElementById('research-diversity').textContent = 
//             (this.facultyData.reduce((sum, f) => sum + f.diversityScore, 0) / this.facultyData.length).toFixed(1);
//     }

//     switchWorksheet(worksheet) {
//         document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
//         document.querySelector(`[data-worksheet="${worksheet}"]`).classList.add('active');

//         document.querySelectorAll('.worksheet').forEach(ws => ws.classList.remove('active'));
//         document.getElementById(`${worksheet}-worksheet`).classList.add('active');

//         this.currentWorksheet = worksheet;
//         this.renderCurrentWorksheet();
//     }

//     renderCurrentWorksheet() {
//         switch (this.currentWorksheet) {
//             case 'overview': this.renderFacultyMatrix(); break;
//             case 'network': this.renderNetworkWorksheet(); break;
//             case 'evolution': this.renderEvolutionWorksheet(); break;
//         }
//     }

//     renderFacultyMatrix() {
//         const container = document.getElementById('matrix-container');
//         if (!container) {
//             console.error('❌ Matrix container not found');
//             return;
//         }

//         try {
//             const filteredData = this.getFilteredData();
//             console.log(`📊 Rendering matrix with ${filteredData.length} faculty`);

//             if (filteredData.length === 0) {
//                 container.innerHTML = '<div class="no-data">No faculty match the current filters</div>';
//                 return;
//             }

//             // Get all unique themes from filtered data
//             const allThemes = [...new Set(filteredData.flatMap(f => f.themes))].slice(0, 10);
            
//             // Create matrix data
//             const matrixData = [];
//             filteredData.slice(0, 20).forEach(faculty => {
//                 allThemes.forEach(theme => {
//                     const publicationsInTheme = faculty.publications.filter(p => p.theme === theme).length;
//                     if (publicationsInTheme > 0) {
//                         const avgRelevance = faculty.publications
//                             .filter(p => p.theme === theme)
//                             .reduce((sum, p) => sum + (p.relevance_score || 3), 0) / publicationsInTheme;
                        
//                         matrixData.push({
//                             x: theme,
//                             y: faculty.name,
//                             size: publicationsInTheme,
//                             relevance: avgRelevance,
//                             text: `${faculty.name}<br>${theme}<br>Publications: ${publicationsInTheme}<br>Avg Relevance: ${avgRelevance.toFixed(1)}`
//                         });
//                     }
//                 });
//             });

//             const trace = {
//                 x: matrixData.map(d => d.x),
//                 y: matrixData.map(d => d.y),
//                 mode: 'markers',
//                 marker: {
//                     size: matrixData.map(d => Math.max(5, Math.min(50, d.size * 2))),
//                     color: matrixData.map(d => d.relevance),
//                     colorscale: 'Viridis',
//                     showscale: true,
//                     colorbar: {
//                         title: 'Relevance Score',
//                         titleside: 'right'
//                     }
//                 },
//                 text: matrixData.map(d => d.text),
//                 hovertemplate: '%{text}<extra></extra>',
//                 type: 'scatter'
//             };

//             const layout = {
//                 title: `Faculty Research Portfolio Matrix (${filteredData.slice(0, 20).length} Faculty × ${allThemes.length} Themes)`,
//                 xaxis: { title: 'Research Themes', tickangle: -45 },
//                 yaxis: { title: 'Faculty Members' },
//                 hovermode: 'closest',
//                 margin: { l: 150, r: 50, t: 80, b: 120 }
//             };
//             },
//             height: 600,
//             width: container.clientWidth || 800,
//             margin: { l: 200, r: 100, t: 80, b: 120 },
//             plot_bgcolor: 'white',
//             paper_bgcolor: 'white',
//             showlegend: false
//         };

//         const config = {
//             responsive: true,
//             displayModeBar: true,
//             modeBarButtonsToRemove: ['pan2d', 'lasso2d', 'select2d'],
//             displaylogo: false
//         };

//         try {
//             Plotly.newPlot(container, [trace], layout, config);
//         } catch (error) {
//             console.error('Error rendering matrix:', error);
//             container.innerHTML = '<div style="padding: 40px; text-align: center; color: #ef4444;">Error loading visualization. Please refresh the page.</div>';
//         }
//     }

//     renderNetworkWorksheet() {
//         const container = document.getElementById('collaboration-network');
//         if (!container) return;

//         // Show network readability info
//         this.showNetworkInfo();

//         let networkFaculty = this.facultyData;
//         if (this.networkFilter === 'top20') {
//             networkFaculty = networkFaculty.slice(0, 20);
//         }

//         // Generate network visualization with D3
//         this.renderNetworkVisualization(container, networkFaculty);
//     }

//     renderNetworkVisualization(container, faculty) {
//         container.innerHTML = '';
        
//         const width = container.clientWidth;
//         const height = 600;

//         const svg = d3.select(container)
//             .append('svg')
//             .attr('width', width)
//             .attr('height', height);

//         const nodes = faculty.map(f => ({
//             id: f.id,
//             name: f.name.split(' ').slice(-1)[0],
//             publications: f.publicationCount,
//             themes: f.themes
//         }));

//         const links = [];
//         for (let i = 0; i < nodes.length; i++) {
//             for (let j = i + 1; j < nodes.length; j++) {
//                 const shared = nodes[i].themes.filter(t => nodes[j].themes.includes(t));
//                 if (shared.length > 0) {
//                     links.push({
//                         source: nodes[i].id,
//                         target: nodes[j].id,
//                         value: shared.length
//                     });
//                 }
//             }
//         }

//         const simulation = d3.forceSimulation(nodes)
//             .force('link', d3.forceLink(links).id(d => d.id).distance(80))
//             .force('charge', d3.forceManyBody().strength(-200))
//             .force('center', d3.forceCenter(width / 2, height / 2));

//         const link = svg.append('g')
//             .selectAll('line')
//             .data(links)
//             .enter().append('line')
//             .attr('stroke', '#999')
//             .attr('stroke-width', d => Math.sqrt(d.value));

//         const node = svg.append('g')
//             .selectAll('circle')
//             .data(nodes)
//             .enter().append('circle')
//             .attr('r', d => Math.sqrt(d.publications) * 2 + 5)
//             .attr('fill', '#3b82f6')
//             .call(d3.drag()
//                 .on('start', dragstarted)
//                 .on('drag', dragged)
//                 .on('end', dragended));

//         const label = svg.append('g')
//             .selectAll('text')
//             .data(nodes)
//             .enter().append('text')
//             .text(d => d.name)
//             .attr('font-size', '10px')
//             .attr('dx', 12);

//         simulation.on('tick', () => {
//             link.attr('x1', d => d.source.x).attr('y1', d => d.source.y)
//                 .attr('x2', d => d.target.x).attr('y2', d => d.target.y);
//             node.attr('cx', d => d.x).attr('cy', d => d.y);
//             label.attr('x', d => d.x).attr('y', d => d.y);
//         });

//         function dragstarted(event, d) {
//             if (!event.active) simulation.alphaTarget(0.3).restart();
//             d.fx = d.x; d.fy = d.y;
//         }
//         function dragged(event, d) { d.fx = event.x; d.fy = event.y; }
//         function dragended(event, d) {
//             if (!event.active) simulation.alphaTarget(0);
//             d.fx = null; d.fy = null;
//         }
//     }

//     renderEvolutionWorksheet() {
//         const container = document.getElementById('research-evolution');
//         if (!container) return;

//         const topFaculty = this.facultyData.slice(0, 8);
//         const years = [2020, 2021, 2022, 2023, 2024];

//         const traces = topFaculty.map(faculty => ({
//             x: years,
//             y: years.map(year => faculty.publications.filter(p => p.year === year).length),
//             type: 'scatter',
//             mode: 'lines+markers',
//             name: faculty.name.split(' ').slice(-1)[0]
//         }));

//         const layout = {
//             title: 'Faculty Research Evolution Timeline',
//             xaxis: { title: 'Year' },
//             yaxis: { title: 'Publications' },
//             height: 500
//         };

//         Plotly.newPlot(container, traces, layout, { responsive: true, displaylogo: false });
//     }

//     showFacultyProfile(facultyId) {
//         if (!facultyId) return;
//         const faculty = this.facultyData.find(f => f.id == facultyId);
//         if (!faculty) return;

//         const summary = document.getElementById('profile-summary');
//         summary.innerHTML = `
//             <div class="profile-info">
//                 <div class="profile-photo"><i class="fas fa-user-circle"></i></div>
//                 <div class="profile-details">
//                     <h3>${faculty.name}</h3>
//                     <p>Water Alliance Research Network</p>
//                     <div class="profile-stats">
//                         <span class="stat"><strong>${faculty.publicationCount}</strong> Publications</span>
//                         <span class="stat"><strong>${faculty.themes.length}</strong> Research Themes</span>
//                         <span class="stat"><strong>${faculty.primaryHub}</strong> Primary Hub</span>
//                     </div>
//                 </div>
//             </div>
//         `;
//     }

//     showNetworkInfo() {
//         const container = document.getElementById('collaboration-network');
//         if (container && !container.querySelector('.network-info')) {
//             const info = document.createElement('div');
//             info.className = 'network-info';
//             info.innerHTML = `
//                 <strong>Network Visualization Note:</strong> 
//                 Showing ${this.networkFilter === 'top20' ? 'top 20' : 'all'} faculty members. 
//                 Node size = publication count, connections = shared research themes. 
//                 Use filter dropdown to adjust view for better readability.
//             `;
//             container.parentNode.insertBefore(info, container);
//         }
//     }

//     hideLoading() {
//         const overlay = document.getElementById('loading-overlay');
//         if (overlay) overlay.style.display = 'none';
//     }

//     showError(message) {
//         console.error(message);
//         this.hideLoading();
//     }
// }

/**
 * Faculty Research Profiles Dashboard
 * Fresh implementation using only Excel data
 */

class FacultyProfilesDashboard {
    constructor() {
        this.facultyData = null;
        this.rawExcelData = null;
        this.currentWorksheet = 'overview';
        this.networkFilter = 'top20';
        this.filters = {
            faculty: [],
            dateRange: { start: 2020, end: 2024 },
            hubs: [],
            themes: [],
            volume: 'all'
        };
        this.init();
    }

    async init() {
        try {
            console.log('🚀 Starting dashboard initialization...');
            await this.loadExcelData();
            this.processExcelData();
            this.setupEventListeners();
            this.populateFilters();
            this.updateMetrics();
            this.renderCurrentWorksheet();
            this.logDataSummary();
            this.hideLoading();
            console.log('✅ Dashboard initialized successfully');
        } catch (error) {
            console.error('❌ Error initializing dashboard:', error);
            this.showError('Failed to load faculty data');
        }
    }

    async loadExcelData() {
        console.log('📊 Loading Excel data...');
        
        const response = await fetch('../../categorized_papers_final_20250728_211656.xlsx');
        if (!response.ok) {
            throw new Error(`Failed to fetch Excel file: ${response.status}`);
        }
        
        const arrayBuffer = await response.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        this.rawExcelData = XLSX.utils.sheet_to_json(sheet);
        
        console.log(`📋 Loaded ${this.rawExcelData.length} rows from Excel`);
        console.log('📋 Sample row:', this.rawExcelData[0]);
        console.log('📋 Available columns:', Object.keys(this.rawExcelData[0] || {}));
    }

    processExcelData() {
        console.log('⚙️ Processing Excel data...');
        
        // Group publications by faculty name
        const facultyMap = {};
        
        this.rawExcelData.forEach((row, index) => {
            const name = row['Name'];
            if (!name || name.trim() === '') {
                console.warn(`⚠️ Row ${index + 1}: Missing faculty name, skipping`);
                return;
            }

            if (!facultyMap[name]) {
                facultyMap[name] = {
                    name: name.trim(),
                    hub: row['Hub'] || 'Unknown',
                    publications: []
                };
            }

            // Add publication data
            facultyMap[name].publications.push({
                theme: row['Subcategory'] || 'Uncategorized',
                relevanceScore: Number(row['RelevanceScore']) || 0,
                articleId: row['ArticleId'],
                title: row['ArticleTitle'],
                journal: row['JournalName'],
                publishDate: row['PublishDate'],
                doi: row['DOI']
            });
        });

        // Convert to array and add calculated metrics
        this.facultyData = Object.values(facultyMap)
            .map((faculty, index) => {
                const themes = [...new Set(faculty.publications.map(p => p.theme))].filter(t => t && t !== 'Uncategorized');
            
            // Get distinct article IDs to avoid counting duplicates
            const distinctArticleIds = [...new Set(faculty.publications.map(p => p.articleId))].filter(id => id);
            const distinctPublications = faculty.publications.filter((pub, index, self) => 
                index === self.findIndex(p => p.articleId === pub.articleId)
            );
            
            const avgRelevance = distinctPublications.reduce((sum, p) => sum + p.relevanceScore, 0) / distinctPublications.length;
            
            return {
                ...faculty,
                id: index,
                publicationCount: distinctArticleIds.length, // Use distinct count
                themes: themes,
                avgRelevanceScore: avgRelevance,
                primaryHub: faculty.hub,
                // Calculate diversity score based on theme variety and publication spread
                diversityScore: Math.min(themes.length / 5, 1), // Normalized to 0-1
                // Calculate collaboration score based on shared themes with other faculty
                collaborationScore: this.calculateCollaborationScore(faculty, facultyMap)
            };
        })
            .sort((a, b) => b.publicationCount - a.publicationCount);

        // Update filters with real data
        this.updateFiltersFromData();

        console.log(`👥 Processed ${this.facultyData.length} faculty members`);
    }

    calculateCollaborationScore(faculty, facultyMap) {
        // Calculate how many other faculty share research themes
        const facultyThemes = new Set(faculty.publications.map(p => p.theme));
        let sharedConnections = 0;
        
        Object.values(facultyMap).forEach(otherFaculty => {
            if (otherFaculty.name === faculty.name) return;
            
            const otherThemes = new Set(otherFaculty.publications.map(p => p.theme));
            const sharedThemes = [...facultyThemes].filter(theme => otherThemes.has(theme));
            
            if (sharedThemes.length > 0) {
                sharedConnections += sharedThemes.length;
            }
        });
        
        // Normalize to 0-10 scale
        return Math.min(sharedConnections / 5, 10);
    }

    updateFiltersFromData() {
        // Populate filters with actual data from Excel
        this.filters.hubs = [...new Set(this.facultyData.map(f => f.primaryHub))].filter(h => h && h !== 'Unknown');
        this.filters.themes = [...new Set(this.facultyData.flatMap(f => f.themes))].slice(0, 20); // Top 20 themes
        
        console.log('🔧 Updated filters from Excel data:', {
            hubs: this.filters.hubs.length,
            themes: this.filters.themes.length
        });
    }

    setupEventListeners() {
        console.log('🎛️ Setting up event listeners...');
        
        // Worksheet tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchWorksheet(e.target.dataset.worksheet);
            });
        });

        // Network controls
        const networkFilter = document.getElementById('network-filter');
        if (networkFilter) {
            networkFilter.addEventListener('change', (e) => {
                this.networkFilter = e.target.value;
                if (this.currentWorksheet === 'network') {
                    this.renderCurrentWorksheet();
                }
            });
        }

        // Profile selection
        const profileSelect = document.getElementById('profile-faculty');
        if (profileSelect) {
            profileSelect.addEventListener('change', (e) => {
                this.showFacultyProfile(e.target.value);
            });
        }

        // Filter event listeners
        this.setupFilterListeners();
        
        // Compare Mode button
        this.setupCompareMode();
    }

    setupCompareMode() {
        const compareButton = document.getElementById('matrix-compare');
        if (!compareButton) return;

        // Initialize compare mode state
        this.compareMode = false;
        this.selectedFacultyForComparison = new Set();

        compareButton.addEventListener('click', () => {
            this.toggleCompareMode();
        });
    }

    toggleCompareMode() {
        this.compareMode = !this.compareMode;
        const compareButton = document.getElementById('matrix-compare');
        
        if (this.compareMode) {
            // Enter compare mode
            compareButton.innerHTML = '<i class="fas fa-times"></i> Exit Compare';
            compareButton.classList.add('active');
            this.selectedFacultyForComparison.clear();
            console.log('🔄 Entered Compare Mode - Click faculty to select for comparison');
            this.showCompareInstructions();
            this.enableFacultySelection();
        } else {
            // Exit compare mode
            compareButton.innerHTML = '<i class="fas fa-balance-scale"></i> Compare Mode';
            compareButton.classList.remove('active');
            this.selectedFacultyForComparison.clear();
            console.log('🔄 Exited Compare Mode');
            this.hideCompareInstructions();
            this.disableFacultySelection();
            this.renderFacultyMatrix(); // Re-render normal matrix
        }
    }

    showCompareInstructions() {
        const container = document.getElementById('faculty-matrix');
        if (!container) return;

        const instructionsHTML = `
            <div class="compare-instructions">
                <h3>🔍 Faculty Comparison Mode</h3>
                <p>Select 2-5 faculty members from the list below to compare their research profiles:</p>
                <div class="selected-faculty">
                    <h4>Selected Faculty (<span id="selected-count">0</span>/5):</h4>
                    <div id="selected-faculty-list" class="selected-list"></div>
                </div>
                <div class="faculty-selection-grid" id="faculty-selection-grid">
                    ${this.renderFacultySelectionGrid()}
                </div>
                <div class="compare-actions">
                    <button id="start-comparison" class="btn-primary" disabled>
                        <i class="fas fa-chart-bar"></i> Compare Selected Faculty
                    </button>
                    <button id="clear-selection" class="btn-secondary">
                        <i class="fas fa-trash"></i> Clear Selection
                    </button>
                </div>
            </div>
        `;

        container.innerHTML = instructionsHTML;
        this.setupCompareActions();
    }

    renderFacultySelectionGrid() {
        const filteredData = this.getFilteredData();
        return filteredData.map(faculty => `
            <div class="faculty-card selectable" data-faculty-id="${faculty.id}">
                <div class="faculty-info">
                    <h4>${faculty.name}</h4>
                    <div class="faculty-stats">
                        <span>${faculty.publicationCount} pubs</span>
                        <span>${faculty.themes.length} themes</span>
                        <span>${faculty.avgRelevanceScore.toFixed(1)} avg score</span>
                    </div>
                    <div class="faculty-themes">
                        ${faculty.themes.slice(0, 3).map(theme => `<span class="theme-tag">${theme}</span>`).join('')}
                    </div>
                </div>
                <div class="selection-indicator">
                    <i class="fas fa-check"></i>
                </div>
            </div>
        `).join('');
    }

    setupCompareActions() {
        // Faculty card selection
        document.querySelectorAll('.faculty-card.selectable').forEach(card => {
            card.addEventListener('click', () => {
                const facultyId = parseInt(card.dataset.facultyId);
                this.toggleFacultySelection(facultyId, card);
            });
        });

        // Compare button
        const compareBtn = document.getElementById('start-comparison');
        if (compareBtn) {
            compareBtn.addEventListener('click', () => {
                this.renderFacultyComparison();
            });
        }

        // Clear selection button
        const clearBtn = document.getElementById('clear-selection');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                this.clearFacultySelection();
            });
        }
    }

    toggleFacultySelection(facultyId, cardElement) {
        if (this.selectedFacultyForComparison.has(facultyId)) {
            // Deselect
            this.selectedFacultyForComparison.delete(facultyId);
            cardElement.classList.remove('selected');
        } else {
            // Select (max 5)
            if (this.selectedFacultyForComparison.size >= 5) {
                alert('Maximum 5 faculty members can be selected for comparison.');
                return;
            }
            this.selectedFacultyForComparison.add(facultyId);
            cardElement.classList.add('selected');
        }

        this.updateCompareUI();
    }

    updateCompareUI() {
        const selectedCount = this.selectedFacultyForComparison.size;
        const countElement = document.getElementById('selected-count');
        const compareBtn = document.getElementById('start-comparison');
        const selectedList = document.getElementById('selected-faculty-list');

        if (countElement) countElement.textContent = selectedCount;
        if (compareBtn) compareBtn.disabled = selectedCount < 2;

        // Update selected faculty list
        if (selectedList) {
            const selectedFaculty = Array.from(this.selectedFacultyForComparison)
                .map(id => this.facultyData.find(f => f.id === id))
                .filter(f => f);

            selectedList.innerHTML = selectedFaculty.map(faculty => `
                <span class="selected-faculty-tag">
                    ${faculty.name}
                    <i class="fas fa-times" onclick="dashboard.removeFacultyFromSelection(${faculty.id})"></i>
                </span>
            `).join('');
        }
    }

    removeFacultyFromSelection(facultyId) {
        this.selectedFacultyForComparison.delete(facultyId);
        const card = document.querySelector(`[data-faculty-id="${facultyId}"]`);
        if (card) card.classList.remove('selected');
        this.updateCompareUI();
    }

    clearFacultySelection() {
        this.selectedFacultyForComparison.clear();
        document.querySelectorAll('.faculty-card.selected').forEach(card => {
            card.classList.remove('selected');
        });
        this.updateCompareUI();
    }

    renderFacultyComparison() {
        const selectedFaculty = Array.from(this.selectedFacultyForComparison)
            .map(id => this.facultyData.find(f => f.id === id))
            .filter(f => f);

        if (selectedFaculty.length < 2) {
            alert('Please select at least 2 faculty members to compare.');
            return;
        }

        console.log(`📊 Comparing ${selectedFaculty.length} faculty members`);
        this.renderComparisonVisualization(selectedFaculty);
    }

    renderComparisonVisualization(selectedFaculty) {
        const container = document.getElementById('faculty-matrix');
        if (!container) return;

        // Create comparison charts
        const comparisonHTML = `
            <div class="faculty-comparison">
                <div class="comparison-header">
                    <h3>Faculty Comparison (${selectedFaculty.length} Members)</h3>
                    <button id="back-to-selection" class="btn-secondary">
                        <i class="fas fa-arrow-left"></i> Back to Selection
                    </button>
                </div>
                
                <div class="comparison-charts">
                    <div class="chart-row">
                        <div id="comparison-metrics" class="chart-container half-width">
                            <h4>Key Metrics Comparison</h4>
                        </div>
                        <div id="comparison-themes" class="chart-container half-width">
                            <h4>Research Themes Overlap</h4>
                        </div>
                    </div>
                    
                    <div class="chart-row">
                        <div id="comparison-publications" class="chart-container">
                            <h4>Publication Timeline Comparison</h4>
                        </div>
                    </div>
                </div>
                
                <div class="comparison-summary">
                    <h4>Comparison Summary</h4>
                    <div id="comparison-insights"></div>
                </div>
            </div>
        `;

        container.innerHTML = comparisonHTML;

        // Set up back button
        document.getElementById('back-to-selection')?.addEventListener('click', () => {
            this.showCompareInstructions();
        });

        // Render comparison charts
        this.renderMetricsComparison(selectedFaculty);
        this.renderThemesComparison(selectedFaculty);
        this.renderPublicationComparison(selectedFaculty);
        this.renderComparisonInsights(selectedFaculty);
    }

    renderMetricsComparison(faculty) {
        const container = document.getElementById('comparison-metrics');
        if (!container) return;

        const metrics = ['publicationCount', 'avgRelevanceScore', 'collaborationScore', 'diversityScore'];
        const metricLabels = ['Publications', 'Avg Relevance', 'Collaboration', 'Diversity'];

        const traces = metrics.map((metric, index) => ({
            x: faculty.map(f => f.name.split(',')[0]),
            y: faculty.map(f => f[metric]),
            type: 'bar',
            name: metricLabels[index],
            marker: { color: `hsl(${index * 90}, 70%, 50%)` }
        }));

        const layout = {
            title: 'Faculty Metrics Comparison',
            barmode: 'group',
            xaxis: { title: 'Faculty' },
            yaxis: { title: 'Score' },
            margin: { l: 50, r: 30, t: 50, b: 100 },
            height: 300
        };

        Plotly.newPlot(container, traces, layout, { responsive: true });
    }

    renderThemesComparison(faculty) {
        const container = document.getElementById('comparison-themes');
        if (!container) return;

        // Find themes that at least 2 faculty share (more meaningful)
        const themeCount = {};
        faculty.forEach(f => {
            f.themes.forEach(theme => {
                themeCount[theme] = (themeCount[theme] || 0) + 1;
            });
        });

        // Get themes shared by at least 2 faculty, sorted by frequency
        const sharedThemes = Object.entries(themeCount)
            .filter(([theme, count]) => count >= 2)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 8)
            .map(([theme]) => theme);

        if (sharedThemes.length === 0) {
            container.innerHTML = '<div class="no-data">No shared research themes among selected faculty</div>';
            return;
        }

        // Create clean heatmap visualization
        const zData = faculty.map(f => 
            sharedThemes.map(theme => f.themes.includes(theme) ? 1 : 0)
        );

        const trace = {
            z: zData,
            x: sharedThemes,
            y: faculty.map(f => f.name.split(',')[0]),
            type: 'heatmap',
            colorscale: [
                [0, '#f1f5f9'],
                [1, '#3b82f6']
            ],
            showscale: false,
            hovertemplate: '<b>%{y}</b><br>%{x}<br>Involved: %{customdata}<extra></extra>',
            customdata: zData.map(row => row.map(val => val ? 'Yes' : 'No')),
            text: zData.map(row => row.map(val => val ? '✓' : '✗')),
            texttemplate: '%{text}',
            textfont: { size: 14, color: 'white' }
        };

        const layout = {
            title: 'Research Themes Overlap Matrix',
            xaxis: { 
                title: 'Research Themes', 
                tickangle: -45,
                tickfont: { size: 10 }
            },
            yaxis: { 
                title: 'Faculty Members',
                tickfont: { size: 10 }
            },
            margin: { l: 80, r: 30, t: 60, b: 100 },
            height: 300,
            plot_bgcolor: 'white'
        };

        Plotly.newPlot(container, [trace], layout, { responsive: true });
    }

    renderPublicationComparison(faculty) {
        const container = document.getElementById('comparison-publications');
        if (!container) return;

        // Debug: Check what year data we have for comparison
        console.log(`📅 Year data for comparison:`, faculty.map(f => ({
            name: f.name,
            samplePubs: f.publications.slice(0, 3).map(p => ({
                title: p.title?.substring(0, 30),
                year: p.year,
                publishDate: p.publishDate,
                allKeys: Object.keys(p)
            }))
        })));

        const traces = faculty.map((f, index) => {
            const pubsByYear = {};
            f.publications.forEach(pub => {
                // Try multiple possible year fields
                const year = pub.year || pub.publishDate || pub.Year || pub.publication_year || 2024;
                pubsByYear[year] = (pubsByYear[year] || 0) + 1;
            });

            const years = Object.keys(pubsByYear).sort();
            const counts = years.map(year => pubsByYear[year]);

            return {
                x: years,
                y: counts,
                type: 'scatter',
                mode: 'lines+markers',
                name: f.name.split(',')[0],
                line: { color: `hsl(${index * 60}, 70%, 50%)`, width: 3 },
                marker: { size: 6 }
            };
        });

        const layout = {
            title: 'Publication Timeline Comparison',
            xaxis: { title: 'Year' },
            yaxis: { title: 'Publications' },
            margin: { l: 50, r: 30, t: 50, b: 50 },
            height: 300
        };

        Plotly.newPlot(container, traces, layout, { responsive: true });
    }

    renderComparisonInsights(faculty) {
        const container = document.getElementById('comparison-insights');
        if (!container) return;

        // Calculate insights
        const totalPubs = faculty.reduce((sum, f) => sum + f.publicationCount, 0);
        const avgPubs = totalPubs / faculty.length;
        const topProducer = faculty.reduce((top, f) => f.publicationCount > top.publicationCount ? f : top);
        
        // Find common themes
        const commonThemes = faculty[0].themes.filter(theme => 
            faculty.every(f => f.themes.includes(theme))
        );

        const insights = [
            `📊 **Total Publications**: ${totalPubs} (avg: ${avgPubs.toFixed(1)} per faculty)`,
            `🏆 **Top Producer**: ${topProducer.name} (${topProducer.publicationCount} publications)`,
            `🤝 **Common Research Themes**: ${commonThemes.length > 0 ? commonThemes.slice(0, 5).join(', ') : 'No shared themes'}`,
            `🎯 **Collaboration Potential**: ${commonThemes.length > 0 ? 'High' : 'Medium'} (based on shared themes)`
        ];

        container.innerHTML = insights.map(insight => `<p>${insight}</p>`).join('');
    }

    hideCompareInstructions() {
        // Reset any compare mode UI changes
    }

    enableFacultySelection() {
        // Enable faculty selection in the sidebar
    }

    disableFacultySelection() {
        // Disable faculty selection in the sidebar
    }

    setupFilterListeners() {
        console.log('🔍 Setting up filter event listeners...');

        // Faculty search
        const facultySearch = document.getElementById('faculty-search');
        if (facultySearch) {
            facultySearch.addEventListener('input', (e) => {
                this.filterFacultyList(e.target.value);
            });
        }

        // Date range sliders
        const startYear = document.getElementById('start-year');
        const endYear = document.getElementById('end-year');
        if (startYear && endYear) {
            startYear.addEventListener('input', (e) => {
                this.filters.dateRange.start = parseInt(e.target.value);
                document.getElementById('start-year-label').textContent = e.target.value;
                console.log(`📅 Date range updated: ${this.filters.dateRange.start}-${this.filters.dateRange.end}`);
                this.applyFilters();
            });
            endYear.addEventListener('input', (e) => {
                this.filters.dateRange.end = parseInt(e.target.value);
                document.getElementById('end-year-label').textContent = e.target.value;
                console.log(`📅 Date range updated: ${this.filters.dateRange.start}-${this.filters.dateRange.end}`);
                this.applyFilters();
            });
        }

        // Date presets
        document.querySelectorAll('.preset-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const range = e.target.dataset.range.split('-');
                this.filters.dateRange.start = parseInt(range[0]);
                this.filters.dateRange.end = parseInt(range[1]);
                if (startYear) startYear.value = range[0];
                if (endYear) endYear.value = range[1];
                document.getElementById('start-year-label').textContent = range[0];
                document.getElementById('end-year-label').textContent = range[1];
                this.applyFilters();
            });
        });

        // Research hubs checkboxes - will be set up after population

        // Theme search
        const themeSearch = document.getElementById('theme-search');
        if (themeSearch) {
            themeSearch.addEventListener('input', (e) => {
                this.filterThemeList(e.target.value);
            });
        }

        // Publication volume radio buttons
        document.querySelectorAll('input[name="volume"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.filters.volume = e.target.value;
                console.log(`📊 Volume filter changed to: ${e.target.value}`);
                this.applyFilters();
            });
        });

        // Clear filters button
        const clearFilters = document.getElementById('clear-filters');
        if (clearFilters) {
            clearFilters.addEventListener('click', () => {
                this.clearAllFilters();
            });
        }
    }

    populateFilters() {
        console.log('📝 Populating UI filters with real data...');
        
        // Populate faculty dropdown
        const profileSelect = document.getElementById('profile-faculty');
        if (profileSelect) {
            profileSelect.innerHTML = '<option value="">Select Faculty Member...</option>';
            this.facultyData.forEach(faculty => {
                const option = document.createElement('option');
                option.value = faculty.id;
                option.textContent = `${faculty.name} (${faculty.publicationCount} pubs)`;
                profileSelect.appendChild(option);
            });
            console.log(`✅ Populated faculty dropdown with ${this.facultyData.length} members`);
        }

        // Populate faculty filter list
        this.populateFacultyFilterList();
        
        // Populate research hubs with real data
        this.populateHubFilters();
        
        // Populate theme filters
        this.populateThemeFilters();
    }

    populateFacultyFilterList() {
        const facultyList = document.getElementById('faculty-list');
        if (!facultyList) return;

        facultyList.innerHTML = '';
        this.facultyData.forEach(faculty => {
            const label = document.createElement('label');
            label.className = 'checkbox-label';
            label.innerHTML = `
                <input type="checkbox" value="${faculty.id}" checked> 
                ${faculty.name} (${faculty.publicationCount})
            `;
            facultyList.appendChild(label);
        });

        // Add event listeners to faculty checkboxes
        facultyList.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.updateFacultyFilters();
                this.applyFilters();
            });
        });
    }

    populateHubFilters() {
        const hubContainer = document.querySelector('.filter-group .checkbox-group');
        if (!hubContainer) return;

        // Clear existing hub checkboxes
        hubContainer.innerHTML = '';
        
        // Add real hubs from Excel data
        this.filters.hubs.forEach(hub => {
            const label = document.createElement('label');
            label.className = 'checkbox-label';
            label.innerHTML = `
                <input type="checkbox" value="${hub}" checked> ${hub}
            `;
            hubContainer.appendChild(label);
        });

        // Add event listeners to hub checkboxes
        hubContainer.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.updateHubFilters();
                this.applyFilters();
            });
        });
    }

    populateThemeFilters() {
        const themeList = document.getElementById('theme-list');
        if (!themeList) return;

        themeList.innerHTML = '';
        this.filters.themes.forEach(theme => {
            const label = document.createElement('label');
            label.className = 'checkbox-label';
            label.innerHTML = `
                <input type="checkbox" value="${theme}" checked> ${theme}
            `;
            themeList.appendChild(label);
        });

        // Add event listeners to theme checkboxes
        themeList.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.updateThemeFilters();
                this.applyFilters();
            });
        });
    }

    updateMetrics() {
        console.log('📊 Updating dashboard metrics...');
        
        const totalPubs = this.facultyData.reduce((sum, f) => sum + f.publicationCount, 0);
        const avgCollaboration = this.facultyData.reduce((sum, f) => sum + f.collaborationScore, 0) / this.facultyData.length;
        const avgDiversity = this.facultyData.reduce((sum, f) => sum + f.diversityScore, 0) / this.facultyData.length;
        
        // Update UI elements if they exist
        const elements = {
            'total-faculty': this.facultyData.length,
            'total-publications': totalPubs,
            'collaboration-score': avgCollaboration.toFixed(1),
            'research-diversity': avgDiversity.toFixed(1)
        };
        
        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
                console.log(`✅ Updated ${id}: ${value}`);
            }
        });
    }

    switchWorksheet(worksheet) {
        console.log(`🔄 Switching to worksheet: ${worksheet}`);
        
        // Update tab states
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        const activeTab = document.querySelector(`[data-worksheet="${worksheet}"]`);
        if (activeTab) activeTab.classList.add('active');

        // Update worksheet visibility
        document.querySelectorAll('.worksheet').forEach(ws => ws.classList.remove('active'));
        const activeWorksheet = document.getElementById(`${worksheet}-worksheet`);
        if (activeWorksheet) activeWorksheet.classList.add('active');

        this.currentWorksheet = worksheet;
        this.renderCurrentWorksheet();
    }

    renderCurrentWorksheet() {
        console.log(`🎨 Rendering worksheet: ${this.currentWorksheet}`);
        
        switch (this.currentWorksheet) {
            case 'overview': 
                this.renderFacultyMatrix(); 
                break;
            case 'profiles': 
                this.renderIndividualProfiles(); 
                break;
            case 'network': 
                this.renderNetworkWorksheet(); 
                break;
            case 'evolution': 
                this.renderEvolutionWorksheet(); 
                break;
            default:
                console.log(`⚠️ Unknown worksheet: ${this.currentWorksheet}`);
        }
    }

    renderFacultyMatrix() {
        console.log('📈 Rendering faculty matrix visualization...');
        
        const container = document.getElementById('faculty-matrix');
        if (!container) {
            console.warn('⚠️ Faculty matrix container not found');
            return;
        }

        // Get filtered data
        const filteredData = this.getFilteredData();
        if (filteredData.length === 0) {
            container.innerHTML = '<div style="padding: 40px; text-align: center; color: #6b7280;">No faculty match the current filters</div>';
            return;
        }

        // Clear existing content
        container.innerHTML = '';

        // Use top faculty and real themes from Excel data
        const topFaculty = filteredData.slice(0, 20); // Top 20 faculty by publication count
        const allThemes = [...new Set(filteredData.flatMap(f => f.themes))];
        const topThemes = allThemes.slice(0, 10); // Top 10 themes

        console.log(`📊 Matrix: ${topFaculty.length} faculty × ${topThemes.length} themes`);
        console.log('🔍 Top themes:', topThemes);
        console.log('🔍 Top faculty:', topFaculty.map(f => f.name));

        // Create matrix data points
        const matrixData = [];
        topFaculty.forEach(faculty => {
            topThemes.forEach(theme => {
                // Find publications for this faculty in this theme
                const themePublications = faculty.publications.filter(p => p.theme === theme);
                if (themePublications.length > 0) {
                    const avgRelevance = themePublications.reduce((sum, p) => sum + p.relevanceScore, 0) / themePublications.length;
                    matrixData.push({
                        x: theme,
                        y: faculty.name,
                        z: themePublications.length,
                        relevance: avgRelevance
                    });
                }
            });
        });

        if (matrixData.length === 0) {
            container.innerHTML = '<div style="padding: 40px; text-align: center; color: #6b7280;">No publication data available for matrix visualization</div>';
            return;
        }

        // Create Plotly trace
        const trace = {
            x: matrixData.map(d => d.x),
            y: matrixData.map(d => d.y),
            mode: 'markers',
            marker: {
                size: matrixData.map(d => Math.max(d.z * 6 + 8, 10)), // Scale bubble size
                color: matrixData.map(d => d.relevance),
                colorscale: 'Viridis',
                colorbar: { 
                    title: 'Relevance Score',
                    titleside: 'right',
                    thickness: 15
                },
                line: {
                    width: 1,
                    color: 'white'
                },
                opacity: 0.8
            },
            text: matrixData.map(d => 
                `${d.y}<br>${d.x}<br>Publications: ${d.z}<br>Avg Relevance: ${d.relevance.toFixed(1)}`
            ),
            hovertemplate: '%{text}<extra></extra>',
            type: 'scatter'
        };

        // Layout configuration
        const layout = {
            title: {
                text: `Faculty Research Portfolio Matrix (${topFaculty.length} Faculty × ${topThemes.length} Themes)`,
                font: { size: 16, color: '#1f2937' }
            },
            xaxis: { 
                title: 'Research Themes', 
                tickangle: -45,
                tickfont: { size: 11 },
                automargin: true
            },
            yaxis: { 
                title: 'Faculty Members',
                tickfont: { size: 10 },
                automargin: true
            },
            height: Math.max(400, topFaculty.length * 25 + 150), // Dynamic height
            width: container.clientWidth || 800,
            margin: { l: 200, r: 100, t: 80, b: 150 },
            plot_bgcolor: 'white',
            paper_bgcolor: 'white',
            showlegend: false
        };

        // Plotly configuration
        const config = {
            responsive: true,
            displayModeBar: true,
            modeBarButtonsToRemove: ['pan2d', 'lasso2d', 'select2d'],
            displaylogo: false
        };

        try {
            Plotly.newPlot(container, [trace], layout, config);
            console.log(`✅ Matrix rendered: ${matrixData.length} data points`);
        } catch (error) {
            console.error('❌ Error rendering matrix:', error);
            container.innerHTML = '<div style="padding: 40px; text-align: center; color: #ef4444;">Error loading visualization. Please refresh the page.</div>';
        }
    }

    renderIndividualProfiles() {
        console.log('👤 Rendering individual profiles worksheet...');
        
        // Populate faculty dropdown
        this.populateFacultyDropdown();
        
        // Set up profile selection listener
        this.setupProfileSelection();
        
        // Set up export button listener
        this.setupProfileExport();
        
        // Show default state
        this.showDefaultProfileState();
    }

    populateFacultyDropdown() {
        const dropdown = document.getElementById('profile-faculty');
        if (!dropdown) return;

        const filteredData = this.getFilteredData();
        
        dropdown.innerHTML = '<option value="">Select Faculty Member...</option>' +
            filteredData.map(faculty => 
                `<option value="${faculty.id}">${faculty.name} (${faculty.publicationCount} pubs)</option>`
            ).join('');
    }

    setupProfileSelection() {
        const dropdown = document.getElementById('profile-faculty');
        if (!dropdown) return;

        dropdown.addEventListener('change', (e) => {
            const facultyId = parseInt(e.target.value);
            if (facultyId) {
                this.currentSelectedFacultyId = facultyId;
                this.renderFacultyProfile(facultyId);
            } else {
                this.currentSelectedFacultyId = null;
                this.showDefaultProfileState();
            }
        });
    }

    setupProfileExport() {
        const exportButton = document.getElementById('profile-export');
        if (!exportButton) return;

        // Prevent duplicate event listeners
        if (this.profileExportSetup) return;
        this.profileExportSetup = true;

        exportButton.addEventListener('click', () => {
            console.log('📄 Export Profile button clicked');
            this.exportFacultyProfile();
        });
    }

    exportFacultyProfile() {
        if (!this.currentSelectedFacultyId) {
            alert('Please select a faculty member first to export their profile.');
            return;
        }

        const faculty = this.facultyData.find(f => f.id === this.currentSelectedFacultyId);
        if (!faculty) {
            alert('Faculty data not found. Please try selecting again.');
            return;
        }

        console.log(`📄 Exporting profile for: ${faculty.name}`);

        // Create comprehensive profile data
        const profileData = {
            exportInfo: {
                exportDate: new Date().toISOString(),
                dashboardVersion: '1.0',
                dataSource: 'categorized_papers_final_20250728_211656.xlsx'
            },
            facultyInfo: {
                name: faculty.name,
                primaryHub: faculty.primaryHub || 'General',
                publicationCount: faculty.publicationCount,
                researchThemes: faculty.themes,
                avgRelevanceScore: faculty.avgRelevanceScore,
                collaborationScore: faculty.collaborationScore,
                diversityScore: faculty.diversityScore
            },
            publicationAnalysis: {
                totalPublications: faculty.publications.length,
                publicationsByYear: this.getPublicationsByYear(faculty),
                publicationsByTheme: this.getPublicationsByTheme(faculty),
                topThemes: faculty.themes.slice(0, 10),
                recentPublications: faculty.publications
                    .sort((a, b) => (b.year || 0) - (a.year || 0))
                    .slice(0, 10)
                    .map(pub => ({
                        title: pub.title || 'Untitled',
                        year: pub.year || 'N/A',
                        theme: pub.theme || 'Uncategorized',
                        relevanceScore: pub.relevance_score || 'N/A'
                    }))
            },
            collaborationData: {
                sharedThemesWithOthers: this.calculateFacultyCollaborations(faculty),
                collaborationScore: faculty.collaborationScore,
                potentialCollaborators: this.findPotentialCollaborators(faculty)
            }
        };

        // Export as JSON file
        this.downloadJSON(profileData, `${faculty.name.replace(/[^a-zA-Z0-9]/g, '_')}_Profile_${new Date().toISOString().split('T')[0]}.json`);

        // Also offer CSV export option
        setTimeout(() => {
            if (confirm('Profile exported as JSON. Would you also like to export publication details as CSV?')) {
                this.exportPublicationsCSV(faculty);
            }
        }, 500);
    }

    getPublicationsByYear(faculty) {
        const yearCounts = {};
        faculty.publications.forEach(pub => {
            const year = pub.year || 2024;
            yearCounts[year] = (yearCounts[year] || 0) + 1;
        });
        return yearCounts;
    }

    getPublicationsByTheme(faculty) {
        const themeCounts = {};
        faculty.publications.forEach(pub => {
            const theme = pub.theme || 'Uncategorized';
            themeCounts[theme] = (themeCounts[theme] || 0) + 1;
        });
        return Object.entries(themeCounts)
            .sort(([,a], [,b]) => b - a)
            .reduce((obj, [theme, count]) => {
                obj[theme] = count;
                return obj;
            }, {});
    }

    calculateFacultyCollaborations(faculty) {
        const collaborations = [];
        this.facultyData.forEach(otherFaculty => {
            if (otherFaculty.id === faculty.id) return;
            
            const sharedThemes = faculty.themes.filter(theme => 
                otherFaculty.themes.includes(theme)
            );
            
            if (sharedThemes.length > 0) {
                collaborations.push({
                    facultyName: otherFaculty.name,
                    sharedThemes: sharedThemes,
                    sharedThemeCount: sharedThemes.length,
                    collaborationPotential: sharedThemes.length / Math.max(faculty.themes.length, otherFaculty.themes.length)
                });
            }
        });
        
        return collaborations
            .sort((a, b) => b.sharedThemeCount - a.sharedThemeCount)
            .slice(0, 10);
    }

    findPotentialCollaborators(faculty) {
        return this.calculateFacultyCollaborations(faculty)
            .filter(collab => collab.collaborationPotential > 0.3)
            .slice(0, 5)
            .map(collab => ({
                name: collab.facultyName,
                sharedThemes: collab.sharedThemes,
                potential: (collab.collaborationPotential * 100).toFixed(1) + '%'
            }));
    }

    downloadJSON(data, filename) {
        const jsonString = JSON.stringify(data, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        console.log(`✅ Profile exported as: ${filename}`);
    }

    exportPublicationsCSV(faculty) {
        const csvHeaders = ['Title', 'Year', 'Theme', 'Relevance Score', 'Hub'];
        const csvRows = faculty.publications.map(pub => [
            `"${(pub.title || 'Untitled').replace(/"/g, '""')}"`,
            pub.year || 'N/A',
            pub.theme || 'Uncategorized',
            pub.relevance_score || 'N/A',
            faculty.primaryHub || 'General'
        ]);
        
        const csvContent = [csvHeaders.join(','), ...csvRows.map(row => row.join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `${faculty.name.replace(/[^a-zA-Z0-9]/g, '_')}_Publications_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        console.log(`✅ Publications exported as CSV`);
    }

    renderEvolutionWorksheet() {
        console.log('📈 Rendering research evolution worksheet...');
        
        // Set up evolution controls
        this.setupEvolutionControls();
        
        // Render the default evolution view
        this.renderResearchEvolution();
    }

    setupEvolutionControls() {
        const viewSelect = document.getElementById('evolution-view');
        const playButton = document.getElementById('evolution-play');

        // Prevent duplicate event listeners
        if (this.evolutionControlsSetup) return;
        this.evolutionControlsSetup = true;

        if (viewSelect) {
            viewSelect.addEventListener('change', () => {
                console.log(`🔄 Evolution view changed to: ${viewSelect.value}`);
                this.renderResearchEvolution();
            });
        }

        if (playButton) {
            playButton.addEventListener('click', () => {
                console.log('▶️ Playing evolution animation');
                this.playEvolutionAnimation();
            });
        }
    }

    renderResearchEvolution() {
        console.log('🔍 DEBUG: Starting renderResearchEvolution...');
        
        const container = document.getElementById('research-evolution');
        if (!container) {
            console.error('❌ Evolution container not found!');
            return;
        }

        console.log('✅ Container found:', container);

        try {
            // Clear any existing content including loading overlay
            container.innerHTML = '';
            console.log('✅ Container cleared');
            
            const filteredData = this.getFilteredData();
            const viewType = document.getElementById('evolution-view')?.value || 'timeline';
            
            console.log(`📈 Rendering evolution: ${viewType} view, ${filteredData.length} faculty`);
            console.log('🔍 DEBUG: Filtered data sample:', filteredData.slice(0, 2));

            if (filteredData.length === 0) {
                container.innerHTML = '<div class="no-data">No faculty match the current filters</div>';
                return;
            }

            // Check if Plotly is available
            if (typeof Plotly === 'undefined') {
                console.error('❌ Plotly library not loaded!');
                container.innerHTML = '<div class="error">Plotly library not loaded. Please refresh the page.</div>';
                return;
            }

            console.log('✅ Plotly library available');

            switch (viewType) {
                case 'timeline':
                    console.log('🎯 Calling renderMultiFacultyTimeline...');
                    this.renderMultiFacultyTimeline(container, filteredData);
                    break;
                case 'radar-evolution':
                    console.log('🎯 Calling renderExpertiseEvolution...');
                    this.renderExpertiseEvolution(container, filteredData);
                    break;
                case 'trend-analysis':
                    console.log('🎯 Calling renderTrendAnalysis...');
                    this.renderTrendAnalysis(container, filteredData);
                    break;
                default:
                    console.log('🎯 Calling renderMultiFacultyTimeline (default)...');
                    this.renderMultiFacultyTimeline(container, filteredData);
            }

            console.log('✅ Evolution rendering completed');

        } catch (error) {
            console.error('❌ Error rendering research evolution:', error);
            console.error('❌ Error stack:', error.stack);
            container.innerHTML = `<div class="error">Error rendering research evolution: ${error.message}</div>`;
        }
    }

    renderMultiFacultyTimeline(container, faculty) {
        // Show publication trends for top faculty over time
        const topFaculty = faculty.slice(0, 10);
        
        const traces = topFaculty.map((f, index) => {
            const pubsByYear = {};
            
            // Get distinct publications to avoid counting duplicates
            const distinctPubs = f.publications.filter((pub, index, self) => 
                index === self.findIndex(p => p.articleId === pub.articleId)
            );
            
            distinctPubs.forEach(pub => {
                // Parse year from publishDate field properly
                let year = null;
                
                if (pub.publishDate) {
                    // Try to parse different date formats
                    const dateStr = pub.publishDate.toString();
                    
                    // Check if it's already a year (4 digits)
                    if (/^\d{4}$/.test(dateStr)) {
                        year = parseInt(dateStr);
                    } else {
                        // Try to parse as date and extract year
                        const parsedDate = new Date(dateStr);
                        if (!isNaN(parsedDate.getTime())) {
                            year = parsedDate.getFullYear();
                        } else {
                            // Try to extract year from string (look for 4-digit year)
                            const yearMatch = dateStr.match(/\b(19|20)\d{2}\b/);
                            if (yearMatch) {
                                year = parseInt(yearMatch[0]);
                            }
                        }
                    }
                }
                
                // Fallback to other fields or default
                if (!year || year < 1990 || year > 2025) {
                    year = pub.year || pub.Year || pub.publication_year || 2024;
                }
                
                pubsByYear[year] = (pubsByYear[year] || 0) + 1;
            });

            // Sort years numerically (not as strings)
            const years = Object.keys(pubsByYear).map(y => parseInt(y)).sort((a, b) => a - b);
            const counts = years.map(year => pubsByYear[year]);

            return {
                x: years,
                y: counts,
                type: 'scatter',
                mode: 'lines+markers',
                name: f.name.split(',')[0],
                line: { 
                    color: `hsl(${index * 36}, 70%, 50%)`, 
                    width: 2 
                },
                marker: { size: 4 },
                hovertemplate: '<b>%{fullData.name}</b><br>Year: %{x}<br>Publications: %{y}<extra></extra>'
            };
        });

        const layout = {
            title: `Faculty Publication Evolution (Top ${topFaculty.length} Faculty)`,
            xaxis: { 
                title: 'Year',
                type: 'linear',  // Use linear for proper numerical ordering
                tickmode: 'linear',
                dtick: 1  // Show every year
            },
            yaxis: { 
                title: 'Publications per Year' 
            },
            hovermode: 'x unified',
            margin: { l: 60, r: 30, t: 80, b: 60 },
            height: 500,
            showlegend: true,
            legend: { 
                orientation: 'h',
                y: -0.2
            }
        };

        Plotly.newPlot(container, traces, layout, { responsive: true });
    }

    renderExpertiseEvolution(container, faculty) {
        // Show how research themes have evolved over time
        const allYears = new Set();
        const allThemes = new Set();
        
        // Helper function to parse year from publication
        const parseYear = (pub) => {
            let year = null;
            
            if (pub.publishDate) {
                const dateStr = pub.publishDate.toString();
                
                if (/^\d{4}$/.test(dateStr)) {
                    year = parseInt(dateStr);
                } else {
                    const parsedDate = new Date(dateStr);
                    if (!isNaN(parsedDate.getTime())) {
                        year = parsedDate.getFullYear();
                    } else {
                        const yearMatch = dateStr.match(/\b(19|20)\d{2}\b/);
                        if (yearMatch) {
                            year = parseInt(yearMatch[0]);
                        }
                    }
                }
            }
            
            if (!year || year < 1990 || year > 2025) {
                year = pub.year || pub.Year || pub.publication_year || 2024;
            }
            
            return year;
        };
        
        faculty.forEach(f => {
            // Get distinct publications to avoid counting duplicates
            const distinctPubs = f.publications.filter((pub, index, self) => 
                index === self.findIndex(p => p.articleId === pub.articleId)
            );
            
            distinctPubs.forEach(pub => {
                const year = parseYear(pub);
                allYears.add(year);
                if (pub.theme) allThemes.add(pub.theme);
            });
        });

        // Sort years numerically
        const years = Array.from(allYears).sort((a, b) => a - b);
        const topThemes = Array.from(allThemes).slice(0, 8);

        const traces = topThemes.map((theme, index) => {
            const themeByYear = {};
            
            faculty.forEach(f => {
                const distinctPubs = f.publications.filter((pub, index, self) => 
                    index === self.findIndex(p => p.articleId === pub.articleId)
                );
                
                distinctPubs.forEach(pub => {
                    if (pub.theme === theme) {
                        const year = parseYear(pub);
                        themeByYear[year] = (themeByYear[year] || 0) + 1;
                    }
                });
            });

            const counts = years.map(year => themeByYear[year] || 0);

            return {
                x: years,
                y: counts,
                type: 'scatter',
                mode: 'lines+markers',
                name: theme,
                line: { 
                    color: `hsl(${index * 45}, 70%, 50%)`, 
                    width: 3 
                },
                marker: { size: 6 },
                fill: 'tonexty',
                fillcolor: `hsla(${index * 45}, 70%, 50%, 0.1)`
            };
        });

        const layout = {
            title: 'Research Theme Evolution Over Time',
            xaxis: { 
                title: 'Year',
                type: 'linear',  // Use linear for proper numerical ordering
                tickmode: 'linear',
                dtick: 1  // Show every year
            },
            yaxis: { 
                title: 'Publications in Theme' 
            },
            hovermode: 'x unified',
            margin: { l: 60, r: 30, t: 80, b: 60 },
            height: 500,
            showlegend: true
        };

        Plotly.newPlot(container, traces, layout, { responsive: true });
    }

    renderTrendAnalysis(container, faculty) {
        // Show collaboration and diversity trends
        const yearlyMetrics = {};
        
        // Helper function to parse year from publication (same as other methods)
        const parseYear = (pub) => {
            let year = null;
            
            if (pub.publishDate) {
                const dateStr = pub.publishDate.toString();
                
                if (/^\d{4}$/.test(dateStr)) {
                    year = parseInt(dateStr);
                } else {
                    const parsedDate = new Date(dateStr);
                    if (!isNaN(parsedDate.getTime())) {
                        year = parsedDate.getFullYear();
                    } else {
                        const yearMatch = dateStr.match(/\b(19|20)\d{2}\b/);
                        if (yearMatch) {
                            year = parseInt(yearMatch[0]);
                        }
                    }
                }
            }
            
            if (!year || year < 1990 || year > 2025) {
                year = pub.year || pub.Year || pub.publication_year || 2024;
            }
            
            return year;
        };
        
        faculty.forEach(f => {
            // Get distinct publications to avoid counting duplicates
            const distinctPubs = f.publications.filter((pub, index, self) => 
                index === self.findIndex(p => p.articleId === pub.articleId)
            );
            
            distinctPubs.forEach(pub => {
                const year = parseYear(pub);
                if (!yearlyMetrics[year]) {
                    yearlyMetrics[year] = {
                        totalPubs: 0,
                        totalRelevance: 0,
                        themes: new Set(),
                        faculty: new Set()
                    };
                }
                
                yearlyMetrics[year].totalPubs++;
                yearlyMetrics[year].totalRelevance += (pub.relevanceScore || 3);
                if (pub.theme) yearlyMetrics[year].themes.add(pub.theme);
                yearlyMetrics[year].faculty.add(f.name);
            });
        });

        // Sort years numerically
        const years = Object.keys(yearlyMetrics).map(y => parseInt(y)).sort((a, b) => a - b);
        
        const pubTrace = {
            x: years,
            y: years.map(year => yearlyMetrics[year].totalPubs),
            type: 'scatter',
            mode: 'lines+markers',
            name: 'Total Publications',
            line: { color: '#3b82f6', width: 3 },
            yaxis: 'y'
        };

        const diversityTrace = {
            x: years,
            y: years.map(year => yearlyMetrics[year].themes.size),
            type: 'scatter',
            mode: 'lines+markers',
            name: 'Research Diversity (Themes)',
            line: { color: '#ef4444', width: 3 },
            yaxis: 'y2'
        };

        const relevanceTrace = {
            x: years,
            y: years.map(year => (yearlyMetrics[year].totalRelevance / yearlyMetrics[year].totalPubs).toFixed(2)),
            type: 'scatter',
            mode: 'lines+markers',
            name: 'Avg Relevance Score',
            line: { color: '#10b981', width: 3 },
            yaxis: 'y3'
        };

        const layout = {
            title: 'Research Trends Analysis',
            xaxis: { 
                title: 'Year',
                type: 'linear',  // Use linear for proper numerical ordering
                tickmode: 'linear',
                dtick: 1  // Show every year
            },
            yaxis: {
                title: 'Publications',
                titlefont: { color: '#3b82f6' },
                tickfont: { color: '#3b82f6' }
            },
            yaxis2: {
                title: 'Theme Diversity',
                titlefont: { color: '#ef4444' },
                tickfont: { color: '#ef4444' },
                overlaying: 'y',
                side: 'right'
            },
            yaxis3: {
                title: 'Avg Relevance',
                titlefont: { color: '#10b981' },
                tickfont: { color: '#10b981' },
                overlaying: 'y',
                side: 'right',
                position: 0.95
            },
            margin: { l: 60, r: 80, t: 80, b: 60 },
            height: 500,
            hovermode: 'x unified'
        };

        Plotly.newPlot(container, [pubTrace, diversityTrace, relevanceTrace], layout, { responsive: true });
    }

    playEvolutionAnimation() {
        const viewType = document.getElementById('evolution-view')?.value || 'timeline';
        const playButton = document.getElementById('evolution-play');
        
        if (playButton) {
            playButton.innerHTML = '<i class="fas fa-pause"></i> Playing...';
            playButton.disabled = true;
        }

        // Simple animation - cycle through different time periods
        console.log(`▶️ Playing ${viewType} animation`);
        
        setTimeout(() => {
            if (playButton) {
                playButton.innerHTML = '<i class="fas fa-play"></i> Play Animation';
                playButton.disabled = false;
            }
            console.log('✅ Animation completed');
        }, 3000);
    }

    showDefaultProfileState() {
        const summaryContainer = document.getElementById('profile-summary');
        const timelineContainer = document.getElementById('faculty-timeline');
        const radarContainer = document.getElementById('faculty-radar');
        const publicationsContainer = document.getElementById('faculty-publications');

        if (summaryContainer) {
            summaryContainer.innerHTML = `
                <div class="profile-placeholder">
                    <i class="fas fa-user-circle"></i>
                    <p>Select a faculty member to view their research profile</p>
                </div>
            `;
        }

        [timelineContainer, radarContainer, publicationsContainer].forEach(container => {
            if (container) {
                const title = container.querySelector('h3')?.textContent || '';
                container.innerHTML = `<h3>${title}</h3><div class="chart-placeholder">Select a faculty member to view visualization</div>`;
            }
        });
    }

    renderFacultyProfile(facultyId) {
        const faculty = this.facultyData.find(f => f.id === facultyId);
        if (!faculty) return;

        console.log(`👤 Rendering profile for: ${faculty.name}`);

        // Render profile summary
        this.renderProfileSummary(faculty);
        
        // Render publication timeline
        this.renderPublicationTimeline(faculty);
        
        // Render research expertise radar
        this.renderResearchExpertise(faculty);
        
        // Render publication details
        this.renderPublicationDetails(faculty);
    }

    renderProfileSummary(faculty) {
        const container = document.getElementById('profile-summary');
        if (!container) return;

        const topThemes = faculty.themes.slice(0, 5);
        
        container.innerHTML = `
            <div class="profile-header">
                <div class="profile-avatar">
                    <i class="fas fa-user-circle"></i>
                </div>
                <div class="profile-info">
                    <h3>${faculty.name}</h3>
                    <p class="profile-title">${faculty.primaryHub || 'General Research'}</p>
                    <div class="profile-stats">
                        <div class="stat">
                            <span class="stat-value">${faculty.publicationCount}</span>
                            <span class="stat-label">Publications</span>
                        </div>
                        <div class="stat">
                            <span class="stat-value">${faculty.themes.length}</span>
                            <span class="stat-label">Research Themes</span>
                        </div>
                        <div class="stat">
                            <span class="stat-value">${faculty.avgRelevanceScore.toFixed(1)}</span>
                            <span class="stat-label">Avg Relevance</span>
                        </div>
                        <div class="stat">
                            <span class="stat-value">${faculty.collaborationScore.toFixed(1)}</span>
                            <span class="stat-label">Collaboration</span>
                        </div>
                    </div>
                    <div class="research-themes">
                        <h4>Research Areas</h4>
                        <div class="theme-tags">
                            ${topThemes.map(theme => `<span class="theme-tag">${theme}</span>`).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderPublicationTimeline(faculty) {
        const container = document.getElementById('faculty-timeline');
        if (!container) return;

        // Helper function to parse year from publication
        const parseYear = (pub) => {
            let year = null;
            
            if (pub.publishDate) {
                const dateStr = pub.publishDate.toString();
                
                if (/^\d{4}$/.test(dateStr)) {
                    year = parseInt(dateStr);
                } else {
                    const parsedDate = new Date(dateStr);
                    if (!isNaN(parsedDate.getTime())) {
                        year = parsedDate.getFullYear();
                    } else {
                        const yearMatch = dateStr.match(/\b(19|20)\d{2}\b/);
                        if (yearMatch) {
                            year = parseInt(yearMatch[0]);
                        }
                    }
                }
            }
            
            if (!year || year < 1990 || year > 2025) {
                year = pub.year || pub.Year || pub.publication_year || 2024;
            }
            
            return year;
        };

        // Debug: Check what year data we have
        console.log(`📅 Year data for ${faculty.name}:`, faculty.publications.slice(0, 5).map(p => ({
            title: p.title?.substring(0, 50),
            year: p.year,
            publishDate: p.publishDate,
            parsedYear: parseYear(p),
            allKeys: Object.keys(p)
        })));

        // Group publications by year using distinct articles
        const pubsByYear = {};
        const distinctPubs = faculty.publications.filter((pub, index, self) => 
            index === self.findIndex(p => p.articleId === pub.articleId)
        );
        
        distinctPubs.forEach(pub => {
            const year = parseYear(pub);
            pubsByYear[year] = (pubsByYear[year] || 0) + 1;
        });

        // Sort years numerically (not as strings)
        const years = Object.keys(pubsByYear).map(y => parseInt(y)).sort((a, b) => a - b);
        const counts = years.map(year => pubsByYear[year]);

        const trace = {
            x: years,
            y: counts,
            type: 'scatter',
            mode: 'lines+markers',
            line: { color: '#3b82f6', width: 3 },
            marker: { size: 8, color: '#3b82f6' },
            fill: 'tonexty',
            fillcolor: 'rgba(59, 130, 246, 0.1)'
        };

        const layout = {
            title: `Publication Timeline - ${faculty.name}`,
            xaxis: { 
                title: 'Year',
                type: 'linear',  // Use linear instead of category for proper numerical ordering
                tickmode: 'linear',
                dtick: 1  // Show every year
            },
            yaxis: { title: 'Publications' },
            margin: { l: 50, r: 30, t: 50, b: 50 },
            height: 300
        };

        Plotly.newPlot(container, [trace], layout, { responsive: true });
    }

    renderResearchExpertise(faculty) {
        const container = document.getElementById('faculty-radar');
        if (!container) return;

        // Get theme publication counts
        const themeCounts = {};
        faculty.publications.forEach(pub => {
            const theme = pub.theme || 'Other';
            themeCounts[theme] = (themeCounts[theme] || 0) + 1;
        });

        const topThemes = Object.entries(themeCounts)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 6);

        const trace = {
            type: 'scatterpolar',
            r: topThemes.map(([,count]) => count),
            theta: topThemes.map(([theme]) => theme),
            fill: 'toself',
            fillcolor: 'rgba(59, 130, 246, 0.2)',
            line: { color: '#3b82f6' },
            marker: { color: '#3b82f6', size: 6 }
        };

        const layout = {
            title: `Research Expertise - ${faculty.name}`,
            polar: {
                radialaxis: { visible: true, range: [0, Math.max(...topThemes.map(([,count]) => count))] }
            },
            margin: { l: 50, r: 50, t: 50, b: 50 },
            height: 300
        };

        Plotly.newPlot(container, [trace], layout, { responsive: true });
    }

    renderPublicationDetails(faculty) {
        const container = document.getElementById('faculty-publications');
        if (!container) return;

        const recentPubs = faculty.publications
            .sort((a, b) => (b.year || 0) - (a.year || 0))
            .slice(0, 10);

        container.innerHTML = `
            <h3>Recent Publications</h3>
            <div class="publications-list">
                ${recentPubs.map(pub => `
                    <div class="publication-item">
                        <div class="pub-title">${pub.title || 'Untitled Publication'}</div>
                        <div class="pub-meta">
                            <span class="pub-year">${pub.year || 'N/A'}</span>
                            <span class="pub-theme">${pub.theme || 'Uncategorized'}</span>
                            ${pub.relevance_score ? `<span class="pub-score">Score: ${pub.relevance_score}</span>` : ''}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    renderNetworkWorksheet() {
        console.log('🕸️ Rendering collaboration network...');
        
        // Set up network controls
        this.setupNetworkControls();
        
        // Render the network visualization
        this.renderCollaborationNetwork();
    }

    setupNetworkControls() {
        const layoutSelect = document.getElementById('network-layout');
        const filterSelect = document.getElementById('network-filter');
        const resetButton = document.getElementById('network-reset');

        // Prevent duplicate event listeners
        if (this.networkControlsSetup) return;
        this.networkControlsSetup = true;

        if (layoutSelect) {
            layoutSelect.addEventListener('change', () => {
                console.log(`🔄 Network layout changed to: ${layoutSelect.value}`);
                this.renderCollaborationNetwork();
            });
        }

        if (filterSelect) {
            filterSelect.addEventListener('change', () => {
                console.log(`🔍 Network filter changed to: ${filterSelect.value}`);
                this.renderCollaborationNetwork();
            });
        }

        if (resetButton) {
            resetButton.addEventListener('click', () => {
                console.log('🔄 Resetting network view to defaults');
                this.resetNetworkView();
            });
        }
    }

    resetNetworkView() {
        // Reset to default values
        const layoutSelect = document.getElementById('network-layout');
        const filterSelect = document.getElementById('network-filter');
        
        if (layoutSelect) layoutSelect.value = 'force';
        if (filterSelect) filterSelect.value = 'all';
        
        // Re-render with defaults
        console.log('🔄 Network view reset to: Force-Directed layout, All Faculty filter');
        this.renderCollaborationNetwork();
    }

    renderCollaborationNetwork() {
        const container = document.getElementById('collaboration-network');
        if (!container) {
            console.warn('⚠️ Network container not found');
            return;
        }

        try {
            const filteredData = this.getFilteredData();
            const layoutType = document.getElementById('network-layout')?.value || 'force';
            const filterType = document.getElementById('network-filter')?.value || 'all';
            
            console.log(`🕸️ Rendering network: ${layoutType} layout, ${filterType} filter, ${filteredData.length} faculty`);

            // Filter faculty based on network filter
            let networkFaculty = filteredData;
            if (filterType === 'top20') {
                networkFaculty = filteredData.slice(0, 20);
            } else if (filterType === 'hub') {
                networkFaculty = filteredData.filter(f => f.primaryHub && f.primaryHub !== 'None/General');
            }

            if (networkFaculty.length === 0) {
                container.innerHTML = '<div class="no-data">No faculty match the current filters</div>';
                return;
            }

            // Calculate collaboration connections based on shared research themes
            const connections = this.calculateCollaborationConnections(networkFaculty);
            
            // Create network visualization using Plotly
            this.renderNetworkVisualization(container, networkFaculty, connections, layoutType);

        } catch (error) {
            console.error('❌ Error rendering collaboration network:', error);
            container.innerHTML = '<div class="error">Error rendering collaboration network</div>';
        }
    }

    calculateCollaborationConnections(faculty) {
        const connections = [];
        
        // Calculate connections based on shared research themes
        for (let i = 0; i < faculty.length; i++) {
            for (let j = i + 1; j < faculty.length; j++) {
                const faculty1 = faculty[i];
                const faculty2 = faculty[j];
                
                // Find shared themes
                const sharedThemes = faculty1.themes.filter(theme => 
                    faculty2.themes.includes(theme)
                );
                
                if (sharedThemes.length > 0) {
                    const connectionStrength = sharedThemes.length;
                    const avgCollaboration = (faculty1.collaborationScore + faculty2.collaborationScore) / 2;
                    
                    connections.push({
                        source: i,
                        target: j,
                        strength: connectionStrength,
                        sharedThemes: sharedThemes,
                        avgCollaboration: avgCollaboration,
                        weight: Math.min(connectionStrength * 2, 10) // Cap line width
                    });
                }
            }
        }
        
        console.log(`🔗 Found ${connections.length} collaboration connections`);
        return connections;
    }

    renderNetworkVisualization(container, faculty, connections, layoutType) {
        // Create node positions based on layout type
        const positions = this.calculateNodePositions(faculty, connections, layoutType);
        
        // Create edge traces (connections)
        const edgeTraces = connections.map(conn => ({
            x: [positions[conn.source].x, positions[conn.target].x, null],
            y: [positions[conn.source].y, positions[conn.target].y, null],
            mode: 'lines',
            line: {
                width: conn.weight,
                color: `rgba(100, 116, 139, ${Math.min(conn.strength * 0.3, 0.8)})`,
            },
            hoverinfo: 'none',
            showlegend: false,
            type: 'scatter'
        }));

        // Create node trace
        const nodeTrace = {
            x: positions.map(pos => pos.x),
            y: positions.map(pos => pos.y),
            mode: 'markers+text',
            marker: {
                size: faculty.map(f => Math.max(8, Math.min(30, f.publicationCount * 0.3))),
                color: faculty.map(f => f.collaborationScore),
                colorscale: 'Viridis',
                colorbar: {
                    title: 'Collaboration Score',
                    titleside: 'right'
                },
                line: { width: 2, color: 'white' }
            },
            text: faculty.map(f => f.name.split(',')[0]), // Show last name only
            textposition: 'middle center',
            textfont: { size: 8, color: 'white' },
            hovertemplate: faculty.map(f => 
                `<b>${f.name}</b><br>` +
                `Publications: ${f.publicationCount}<br>` +
                `Themes: ${f.themes.length}<br>` +
                `Collaboration Score: ${f.collaborationScore.toFixed(1)}<br>` +
                `Primary Hub: ${f.primaryHub || 'General'}<extra></extra>`
            ),
            type: 'scatter'
        };

        const layout = {
            title: `Faculty Collaboration Network (${faculty.length} Faculty, ${connections.length} Connections)`,
            showlegend: false,
            hovermode: 'closest',
            margin: { l: 50, r: 50, t: 80, b: 50 },
            xaxis: { showgrid: false, zeroline: false, showticklabels: false },
            yaxis: { showgrid: false, zeroline: false, showticklabels: false },
            plot_bgcolor: 'white',
            paper_bgcolor: 'white',
            height: 600
        };

        const config = {
            responsive: true,
            displayModeBar: true,
            modeBarButtonsToRemove: ['pan2d', 'lasso2d', 'select2d'],
            displaylogo: false
        };

        // Combine all traces
        const allTraces = [...edgeTraces, nodeTrace];
        
        Plotly.newPlot(container, allTraces, layout, config);
        console.log(`✅ Network rendered: ${faculty.length} nodes, ${connections.length} edges`);
    }

    calculateNodePositions(faculty, connections, layoutType) {
        const positions = [];
        const n = faculty.length;
        
        switch (layoutType) {
            case 'circular':
                // Arrange nodes in a circle
                for (let i = 0; i < n; i++) {
                    const angle = (2 * Math.PI * i) / n;
                    positions.push({
                        x: Math.cos(angle) * 100,
                        y: Math.sin(angle) * 100
                    });
                }
                break;
                
            case 'hierarchical':
                // Arrange by collaboration score (hierarchical)
                const sortedFaculty = faculty.map((f, i) => ({ ...f, originalIndex: i }))
                    .sort((a, b) => b.collaborationScore - a.collaborationScore);
                
                const levels = 3;
                const itemsPerLevel = Math.ceil(n / levels);
                
                sortedFaculty.forEach((f, i) => {
                    const level = Math.floor(i / itemsPerLevel);
                    const posInLevel = i % itemsPerLevel;
                    const levelWidth = Math.min(itemsPerLevel, n - level * itemsPerLevel);
                    
                    positions[f.originalIndex] = {
                        x: (posInLevel - levelWidth / 2) * 80,
                        y: (levels - level - 1) * 60
                    };
                });
                break;
                
            default: // 'force'
                // Simple force-directed layout approximation
                for (let i = 0; i < n; i++) {
                    positions.push({
                        x: (Math.random() - 0.5) * 200,
                        y: (Math.random() - 0.5) * 200
                    });
                }
                
                // Simple force simulation (5 iterations)
                for (let iter = 0; iter < 5; iter++) {
                    // Repulsion between all nodes
                    for (let i = 0; i < n; i++) {
                        for (let j = i + 1; j < n; j++) {
                            const dx = positions[i].x - positions[j].x;
                            const dy = positions[i].y - positions[j].y;
                            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
                            const force = 1000 / (dist * dist);
                            
                            positions[i].x += (dx / dist) * force * 0.1;
                            positions[i].y += (dy / dist) * force * 0.1;
                            positions[j].x -= (dx / dist) * force * 0.1;
                            positions[j].y -= (dy / dist) * force * 0.1;
                        }
                    }
                    
                    // Attraction for connected nodes
                    connections.forEach(conn => {
                        const dx = positions[conn.target].x - positions[conn.source].x;
                        const dy = positions[conn.target].y - positions[conn.source].y;
                        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
                        const force = dist * 0.01 * conn.strength;
                        
                        positions[conn.source].x += (dx / dist) * force;
                        positions[conn.source].y += (dy / dist) * force;
                        positions[conn.target].x -= (dx / dist) * force;
                        positions[conn.target].y -= (dy / dist) * force;
                    });
                }
                break;
        }
        
        return positions;
    }



    showFacultyProfile(facultyId) {
        if (!facultyId) return;
        
        const faculty = this.facultyData.find(f => f.id == facultyId);
        if (!faculty) return;

        console.log(`👤 Showing profile for: ${faculty.name}`);
        
        const summary = document.getElementById('profile-summary');
        if (summary) {
            summary.innerHTML = `
                <div class="profile-info">
                    <div class="profile-photo"><i class="fas fa-user-circle"></i></div>
                    <div class="profile-details">
                        <h3>${faculty.name}</h3>
                        <p>Water Alliance Research Network</p>
                        <div class="profile-stats">
                            <span class="stat"><strong>${faculty.publicationCount}</strong> Publications</span>
                            <span class="stat"><strong>${faculty.themes.length}</strong> Research Themes</span>
                            <span class="stat"><strong>${faculty.primaryHub}</strong> Primary Hub</span>
                            <span class="stat"><strong>${faculty.avgRelevanceScore.toFixed(1)}</strong> Avg Relevance</span>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    logDataSummary() {
        console.log('\n📊 FACULTY DATA SUMMARY:');
        console.log('='.repeat(50));
        
        // Overall stats
        const totalPubs = this.facultyData.reduce((sum, f) => sum + f.publicationCount, 0);
        const allThemes = [...new Set(this.facultyData.flatMap(f => f.themes))];
        const allHubs = [...new Set(this.facultyData.map(f => f.primaryHub))];
        
        console.log(`📚 Total Publications: ${totalPubs}`);
        console.log(`👥 Total Faculty: ${this.facultyData.length}`);
        console.log(`🔬 Research Themes: ${allThemes.length}`);
        console.log(`🏢 Research Hubs: ${allHubs.length}`);
        
        // Top faculty by publication count
        console.log('\n🏆 TOP 10 FACULTY BY PUBLICATIONS:');
        this.facultyData.slice(0, 10).forEach((faculty, i) => {
            console.log(`${i + 1}. ${faculty.name}: ${faculty.publicationCount} pubs (${faculty.themes.length} themes)`);
        });
        
        // Research themes
        console.log('\n🔬 RESEARCH THEMES:');
        allThemes.slice(0, 15).forEach(theme => {
            const count = this.facultyData.filter(f => f.themes.includes(theme)).length;
            console.log(`   • ${theme}: ${count} faculty`);
        });
        
        // Research hubs
        console.log('\n🏢 RESEARCH HUBS:');
        allHubs.forEach(hub => {
            const count = this.facultyData.filter(f => f.primaryHub === hub).length;
            console.log(`   • ${hub}: ${count} faculty`);
        });
        
        console.log('='.repeat(50));
    }

    // Filter Management Methods
    updateFacultyFilters() {
        const checkedFaculty = Array.from(document.querySelectorAll('#faculty-list input[type="checkbox"]:checked'))
            .map(cb => parseInt(cb.value));
        this.filters.faculty = checkedFaculty;
        console.log(`🔍 Faculty filter updated: ${checkedFaculty.length} selected`);
    }

    updateHubFilters() {
        const checkedHubs = Array.from(document.querySelectorAll('.checkbox-group input[type="checkbox"]:checked'))
            .map(cb => cb.value);
        this.filters.hubs = checkedHubs;
        console.log(`🔍 Hub filter updated: ${checkedHubs.length} selected`);
    }

    updateThemeFilters() {
        const checkedThemes = Array.from(document.querySelectorAll('#theme-list input[type="checkbox"]:checked'))
            .map(cb => cb.value);
        this.filters.themes = checkedThemes;
        console.log(`🔍 Theme filter updated: ${checkedThemes.length} selected`);
    }

    filterFacultyList(searchTerm) {
        const facultyList = document.getElementById('faculty-list');
        if (!facultyList) return;

        const labels = facultyList.querySelectorAll('.checkbox-label');
        labels.forEach(label => {
            const text = label.textContent.toLowerCase();
            const matches = text.includes(searchTerm.toLowerCase());
            label.style.display = matches ? 'flex' : 'none';
        });
    }

    filterThemeList(searchTerm) {
        const themeList = document.getElementById('theme-list');
        if (!themeList) return;

        const labels = themeList.querySelectorAll('.checkbox-label');
        labels.forEach(label => {
            const text = label.textContent.toLowerCase();
            const matches = text.includes(searchTerm.toLowerCase());
            label.style.display = matches ? 'flex' : 'none';
        });
    }

    getFilteredData() {
        let filteredData = [...this.facultyData];

        // Filter by selected faculty
        if (this.filters.faculty.length > 0) {
            filteredData = filteredData.filter(faculty => 
                this.filters.faculty.includes(faculty.id)
            );
        }

        // Filter by selected hubs
        if (this.filters.hubs.length > 0) {
            filteredData = filteredData.filter(faculty => 
                this.filters.hubs.includes(faculty.primaryHub)
            );
        }

        // Filter by selected themes
        if (this.filters.themes.length > 0) {
            filteredData = filteredData.filter(faculty => 
                faculty.themes.some(theme => this.filters.themes.includes(theme))
            );
        }

        // Filter by publication volume
        switch (this.filters.volume) {
            case 'high':
                filteredData = filteredData.filter(f => f.publicationCount >= 10);
                break;
            case 'medium':
                filteredData = filteredData.filter(f => f.publicationCount >= 5 && f.publicationCount <= 9);
                break;
            case 'low':
                filteredData = filteredData.filter(f => f.publicationCount >= 1 && f.publicationCount <= 4);
                break;
            // 'all' case - no filtering needed
        }

        // Filter by date range (if publication dates are available)
        // TODO: Implement date filtering when publication dates are parsed

        console.log(`🔍 Filtered data: ${filteredData.length}/${this.facultyData.length} faculty`);
        return filteredData;
    }

    applyFilters() {
        console.log('🔄 Applying filters and updating visualizations...');
        
        // Update metrics with filtered data
        this.updateMetricsWithFilteredData();
        
        // Re-render current worksheet with filtered data
        this.renderCurrentWorksheet();
    }

    updateMetricsWithFilteredData() {
        const filteredData = this.getFilteredData();
        
        const totalPubs = filteredData.reduce((sum, f) => sum + f.publicationCount, 0);
        const avgCollaboration = filteredData.length > 0 ? 
            filteredData.reduce((sum, f) => sum + f.collaborationScore, 0) / filteredData.length : 0;
        const avgDiversity = filteredData.length > 0 ? 
            filteredData.reduce((sum, f) => sum + f.diversityScore, 0) / filteredData.length : 0;
        
        // Update UI elements
        const elements = {
            'total-faculty': filteredData.length,
            'total-publications': totalPubs,
            'collaboration-score': avgCollaboration.toFixed(1),
            'research-diversity': avgDiversity.toFixed(1)
        };
        
        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });
        
        console.log(`📊 Updated metrics for ${filteredData.length} filtered faculty`);
    }

    clearAllFilters() {
        console.log('🧹 Clearing all filters...');
        
        // Reset filter state
        this.filters.faculty = [];
        this.filters.volume = 'all';
        
        // Reset UI elements
        document.querySelectorAll('input[type="checkbox"]').forEach(cb => cb.checked = true);
        document.querySelectorAll('input[name="volume"]').forEach(radio => {
            radio.checked = radio.value === 'all';
        });
        
        // Reset date range
        const startYear = document.getElementById('start-year');
        const endYear = document.getElementById('end-year');
        if (startYear && endYear) {
            startYear.value = 2020;
            endYear.value = 2024;
            document.getElementById('start-year-label').textContent = '2020';
            document.getElementById('end-year-label').textContent = '2024';
        }
        
        // Clear search inputs
        const facultySearch = document.getElementById('faculty-search');
        const themeSearch = document.getElementById('theme-search');
        if (facultySearch) facultySearch.value = '';
        if (themeSearch) themeSearch.value = '';
        
        // Update filters and apply
        this.updateFiltersFromData();
        this.applyFilters();
    }

    hideLoading() {
        const overlay = document.getElementById('loading-overlay');
        if (overlay) overlay.style.display = 'none';
    }

    showError(message) {
        console.error('❌', message);
        this.hideLoading();
        // Could add UI error display here later
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new FacultyProfilesDashboard();
});
