// Publication & Journal Analysis Dashboard
class PublicationJournalDashboard {
    constructor() {
        this.rawData = [];
        this.filteredData = [];
        this.currentFilters = {
            faculty: [],
            startDate: null,
            endDate: null,
            hub: [],
            subcategory: [],
            journal: [],
            relevanceScore: 0
        };
        this.metrics = {};
        this.init();
    }

    async init() {
        try {
            this.showLoading(true);
            await this.loadData();
            this.setupEventListeners();
            this.populateFilters();
            this.applyFilters();
            this.showLoading(false);
        } catch (error) {
            console.error('Error initializing dashboard:', error);
            this.showError('Failed to load dashboard data');
        }
    }

    async loadData() {
        try {
            const response = await fetch('../../categorized_papers_final_20250728_211656.xlsx');
            const arrayBuffer = await response.arrayBuffer();
            const workbook = XLSX.read(arrayBuffer, { type: 'array' });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            
            this.rawData = XLSX.utils.sheet_to_json(worksheet);
            console.log('Loaded data:', this.rawData.length, 'rows');
            
            // Clean and process data
            this.rawData = this.rawData.filter(row => 
                row.ArticleId && 
                row.JournalName && 
                row.Name && 
                row.PublishDate
            );
            
            console.log('Cleaned data:', this.rawData.length, 'rows');
        } catch (error) {
            console.error('Error loading data:', error);
            throw new Error('Failed to load Excel data');
        }
    }

    setupEventListeners() {
        // Worksheet tab switching
        document.querySelectorAll('.worksheet-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const worksheetId = e.target.dataset.worksheet;
                this.switchWorksheet(worksheetId);
            });
        });

        // Filter event listeners
        document.getElementById('facultyFilter').addEventListener('change', () => this.applyFilters());
        document.getElementById('startDate').addEventListener('change', () => this.applyFilters());
        document.getElementById('endDate').addEventListener('change', () => this.applyFilters());
        document.getElementById('hubFilter').addEventListener('change', () => this.applyFilters());
        document.getElementById('subcategoryFilter').addEventListener('change', () => this.applyFilters());
        document.getElementById('journalFilter').addEventListener('change', () => this.applyFilters());
        document.getElementById('relevanceRange').addEventListener('input', (e) => {
            document.getElementById('relevanceValue').textContent = e.target.value;
            this.applyFilters();
        });

        // Faculty-Journal Analysis specific filters
        document.getElementById('facultyMatrixFilter').addEventListener('change', () => this.updateFacultyJournalAnalysis());
        document.getElementById('journalMatrixFilter').addEventListener('change', () => this.updateFacultyJournalAnalysis());
        document.getElementById('minPublications').addEventListener('input', () => this.updateFacultyJournalAnalysis());

        // Timeline Analysis specific filters
        document.getElementById('timelineJournalFilter').addEventListener('change', () => this.updateTimelineAnalysis());
        document.getElementById('timelineStartDate').addEventListener('change', () => this.updateTimelineAnalysis());
        document.getElementById('timelineEndDate').addEventListener('change', () => this.updateTimelineAnalysis());
        document.getElementById('resetTimelineFilters').addEventListener('click', () => this.resetTimelineFilters());

        // Publication Patterns specific filters
        document.getElementById('patternJournalFilter').addEventListener('change', () => this.updatePublicationPatterns());
        document.getElementById('minJournalPublications').addEventListener('input', () => this.updatePublicationPatterns());
        document.getElementById('patternViewMode').addEventListener('change', () => this.updatePublicationPatterns());
        document.getElementById('resetPatternFilters').addEventListener('click', () => this.resetPatternFilters());

        // Clear filters
        document.getElementById('clearFilters').addEventListener('click', () => this.clearFilters());

        // Export functionality
        document.getElementById('exportBtn').addEventListener('click', () => this.exportData());
    }

    populateFilters() {
        // Get unique values for filters (grouped by ArticleId)
        const uniqueArticles = this.getUniqueArticles(this.rawData);
        
        const faculties = [...new Set(uniqueArticles.map(article => article.Name))].sort();
        const hubs = [...new Set(this.rawData.map(row => row.Hub))].filter(Boolean).sort();
        const subcategories = [...new Set(this.rawData.map(row => row.Subcategory))].filter(Boolean).sort();
        const journals = [...new Set(uniqueArticles.map(article => article.JournalName))].sort();

        // Populate faculty filter
        const facultySelect = document.getElementById('facultyFilter');
        faculties.forEach(faculty => {
            const option = document.createElement('option');
            option.value = faculty;
            option.textContent = faculty;
            facultySelect.appendChild(option);
        });

        // Populate hub filter
        const hubSelect = document.getElementById('hubFilter');
        hubs.forEach(hub => {
            const option = document.createElement('option');
            option.value = hub;
            option.textContent = hub;
            hubSelect.appendChild(option);
        });

        // Populate subcategory filter
        const subcategorySelect = document.getElementById('subcategoryFilter');
        subcategories.forEach(subcategory => {
            const option = document.createElement('option');
            option.value = subcategory;
            option.textContent = subcategory;
            subcategorySelect.appendChild(option);
        });

        // Populate journal filter
        const journalSelect = document.getElementById('journalFilter');
        journals.forEach(journal => {
            const option = document.createElement('option');
            option.value = journal;
            option.textContent = journal;
            journalSelect.appendChild(option);
        });

        // Set date range defaults
        const dates = uniqueArticles.map(article => new Date(article.PublishDate)).filter(date => !isNaN(date));
        if (dates.length > 0) {
            const minDate = new Date(Math.min(...dates));
            const maxDate = new Date(Math.max(...dates));
            
            document.getElementById('startDate').value = minDate.toISOString().split('T')[0];
            document.getElementById('endDate').value = maxDate.toISOString().split('T')[0];
        }
    }

    getUniqueArticles(data) {
        const articleMap = new Map();
        
        data.forEach(row => {
            if (!articleMap.has(row.ArticleId)) {
                articleMap.set(row.ArticleId, {
                    ArticleId: row.ArticleId,
                    Name: row.Name,
                    ArticleTitle: row.ArticleTitle,
                    JournalName: row.JournalName,
                    PublishDate: row.PublishDate,
                    Abstract: row.Abstract,
                    DOI: row.DOI,
                    RelevanceScore: row.RelevanceScore
                });
            }
        });
        
        return Array.from(articleMap.values());
    }

    applyFilters() {
        // Get filter values
        const facultyFilter = Array.from(document.getElementById('facultyFilter').selectedOptions).map(o => o.value);
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;
        const hubFilter = Array.from(document.getElementById('hubFilter').selectedOptions).map(o => o.value);
        const subcategoryFilter = Array.from(document.getElementById('subcategoryFilter').selectedOptions).map(o => o.value);
        const journalFilter = Array.from(document.getElementById('journalFilter').selectedOptions).map(o => o.value);
        const relevanceScore = parseFloat(document.getElementById('relevanceRange').value);

        // Update current filters
        this.currentFilters = {
            faculty: facultyFilter,
            startDate: startDate ? new Date(startDate) : null,
            endDate: endDate ? new Date(endDate) : null,
            hub: hubFilter,
            subcategory: subcategoryFilter,
            journal: journalFilter,
            relevanceScore: relevanceScore
        };

        // Get unique articles first
        const uniqueArticles = this.getUniqueArticles(this.rawData);

        // Filter unique articles
        this.filteredData = uniqueArticles.filter(article => {
            // Faculty filter
            if (this.currentFilters.faculty.length > 0 && !this.currentFilters.faculty.includes(article.Name)) {
                return false;
            }

            // Date range filter
            const articleDate = new Date(article.PublishDate);
            if (this.currentFilters.startDate && articleDate < this.currentFilters.startDate) {
                return false;
            }
            if (this.currentFilters.endDate && articleDate > this.currentFilters.endDate) {
                return false;
            }

            // Journal filter
            if (this.currentFilters.journal.length > 0 && !this.currentFilters.journal.includes(article.JournalName)) {
                return false;
            }

            // Relevance score filter
            if (article.RelevanceScore < this.currentFilters.relevanceScore) {
                return false;
            }

            // Hub and subcategory filters (need to check against raw data)
            if (this.currentFilters.hub.length > 0 || this.currentFilters.subcategory.length > 0) {
                const articleRows = this.rawData.filter(row => row.ArticleId === article.ArticleId);
                
                if (this.currentFilters.hub.length > 0) {
                    const hasHub = articleRows.some(row => this.currentFilters.hub.includes(row.Hub));
                    if (!hasHub) return false;
                }
                
                if (this.currentFilters.subcategory.length > 0) {
                    const hasSubcategory = articleRows.some(row => this.currentFilters.subcategory.includes(row.Subcategory));
                    if (!hasSubcategory) return false;
                }
            }

            return true;
        });

        console.log('Filtered data:', this.filteredData.length, 'articles');

        // Update metrics and visualizations
        this.calculateMetrics();
        this.updateMetricsDisplay();
        this.updateCurrentWorksheet();
    }

    calculateMetrics() {
        const uniqueJournals = [...new Set(this.filteredData.map(article => article.JournalName))];
        const uniqueFaculty = [...new Set(this.filteredData.map(article => article.Name))];
        
        // Calculate journal publication counts
        const journalCounts = {};
        this.filteredData.forEach(article => {
            journalCounts[article.JournalName] = (journalCounts[article.JournalName] || 0) + 1;
        });

        const mostProductiveJournal = Object.entries(journalCounts)
            .sort(([,a], [,b]) => b - a)[0];

        // Calculate date range
        const dates = this.filteredData.map(article => new Date(article.PublishDate)).filter(date => !isNaN(date));
        let timeRange = 'N/A';
        if (dates.length > 0) {
            const minDate = new Date(Math.min(...dates));
            const maxDate = new Date(Math.max(...dates));
            timeRange = `${minDate.getFullYear()} - ${maxDate.getFullYear()}`;
        }

        this.metrics = {
            totalPublications: this.filteredData.length,
            uniqueJournals: uniqueJournals.length,
            avgArticlesPerJournal: uniqueJournals.length > 0 ? Math.round((this.filteredData.length / uniqueJournals.length) * 10) / 10 : 0,
            activeFaculty: uniqueFaculty.length,
            timeRange: timeRange,
            mostProductiveJournal: mostProductiveJournal ? mostProductiveJournal[0] : 'N/A'
        };
    }

    updateMetricsDisplay() {
        document.getElementById('totalPublications').textContent = this.metrics.totalPublications.toLocaleString();
        document.getElementById('uniqueJournals').textContent = this.metrics.uniqueJournals.toLocaleString();
        document.getElementById('avgArticlesPerJournal').textContent = this.metrics.avgArticlesPerJournal;
        document.getElementById('activeFaculty').textContent = this.metrics.activeFaculty.toLocaleString();
        document.getElementById('timeRange').textContent = this.metrics.timeRange;
        document.getElementById('mostProductiveJournal').textContent = this.metrics.mostProductiveJournal;
    }

    switchWorksheet(worksheetId) {
        // Update tab states
        document.querySelectorAll('.worksheet-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-worksheet="${worksheetId}"]`).classList.add('active');

        // Update worksheet content
        document.querySelectorAll('.worksheet').forEach(worksheet => {
            worksheet.classList.remove('active');
        });
        document.getElementById(`${worksheetId}-worksheet`).classList.add('active');

        // Update current worksheet
        this.updateCurrentWorksheet();
    }

    updateCurrentWorksheet() {
        const activeWorksheet = document.querySelector('.worksheet.active');
        const worksheetId = activeWorksheet.id.replace('-worksheet', '');

        switch (worksheetId) {
            case 'journal-overview':
                this.updateJournalOverview();
                break;
            case 'faculty-journal':
                this.updateFacultyJournalAnalysis();
                break;
            case 'timeline':
                this.updateTimelineAnalysis();
                break;
            case 'patterns':
                this.updatePublicationPatterns();
                break;
            // Add other worksheet updates here
        }
    }

    updateJournalOverview() {
        this.createJournalVolumeChart();
        this.updateJournalStatsTable();
    }

    createJournalVolumeChart() {
        // Calculate journal publication counts
        const journalCounts = {};
        this.filteredData.forEach(article => {
            journalCounts[article.JournalName] = (journalCounts[article.JournalName] || 0) + 1;
        });

        // Sort and get top 15 + others
        const sortedJournals = Object.entries(journalCounts)
            .sort(([,a], [,b]) => b - a);

        const top15 = sortedJournals.slice(0, 15);
        const othersCount = sortedJournals.slice(15).reduce((sum, [,count]) => sum + count, 0);

        let chartData = top15.map(([journal, count]) => ({
            journal: journal.length > 30 ? journal.substring(0, 30) + '...' : journal,
            fullJournal: journal,
            publications: count
        }));

        if (othersCount > 0) {
            chartData.push({
                journal: 'Others',
                fullJournal: 'Others',
                publications: othersCount
            });
        }

        // Reverse for horizontal bar chart (highest at top)
        chartData.reverse();

        // Create chart using Plotly
        const trace = {
            x: chartData.map(d => d.publications),
            y: chartData.map(d => d.journal),
            type: 'bar',
            orientation: 'h',
            marker: {
                color: '#0059b3',
                opacity: 0.8
            },
            hovertemplate: '<b>%{customdata}</b><br>Publications: %{x}<extra></extra>',
            customdata: chartData.map(d => d.fullJournal)
        };

        const layout = {
            margin: { l: 200, r: 50, t: 50, b: 50 },
            height: 500,
            font: { family: 'Inter, sans-serif', size: 12 },
            xaxis: {
                title: 'Number of Publications',
                gridcolor: '#f0f0f0'
            },
            yaxis: {
                title: '',
                tickfont: { size: 10 }
            },
            plot_bgcolor: 'white',
            paper_bgcolor: 'white'
        };

        const config = {
            displayModeBar: false,
            responsive: true
        };

        Plotly.newPlot('journalVolumeChart', [trace], layout, config);

        // Add click event for filtering
        document.getElementById('journalVolumeChart').on('plotly_click', (data) => {
            const point = data.points[0];
            const journal = chartData[point.pointNumber].fullJournal;
            if (journal !== 'Others') {
                this.filterByJournal(journal);
            }
        });
    }

    updateJournalStatsTable() {
        // Calculate journal statistics
        const journalCounts = {};
        this.filteredData.forEach(article => {
            journalCounts[article.JournalName] = (journalCounts[article.JournalName] || 0) + 1;
        });

        const totalPublications = this.filteredData.length;
        const sortedJournals = Object.entries(journalCounts)
            .sort(([,a], [,b]) => b - a);

        const tbody = document.getElementById('journalStatsBody');
        tbody.innerHTML = '';

        sortedJournals.forEach(([journal, count]) => {
            const percentage = ((count / totalPublications) * 100).toFixed(1);
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="journal-name" title="${journal}">${journal}</td>
                <td class="publication-count">${count}</td>
                <td class="percentage">${percentage}%</td>
            `;
            
            // Add click event for filtering
            row.addEventListener('click', () => {
                this.filterByJournal(journal);
            });
            
            tbody.appendChild(row);
        });
    }

    filterByJournal(journal) {
        // Clear existing journal filter and set to selected journal
        const journalSelect = document.getElementById('journalFilter');
        Array.from(journalSelect.options).forEach(option => {
            option.selected = option.value === journal;
        });
        this.applyFilters();
    }

    clearFilters() {
        // Reset all filter controls
        document.getElementById('facultyFilter').selectedIndex = -1;
        document.getElementById('startDate').value = '';
        document.getElementById('endDate').value = '';
        document.getElementById('hubFilter').selectedIndex = -1;
        document.getElementById('subcategoryFilter').selectedIndex = -1;
        document.getElementById('journalFilter').selectedIndex = -1;
        document.getElementById('relevanceRange').value = 0;
        document.getElementById('relevanceValue').textContent = '0';

        // Reset date range to full range
        const uniqueArticles = this.getUniqueArticles(this.rawData);
        const dates = uniqueArticles.map(article => new Date(article.PublishDate)).filter(date => !isNaN(date));
        if (dates.length > 0) {
            const minDate = new Date(Math.min(...dates));
            const maxDate = new Date(Math.max(...dates));
            
            document.getElementById('startDate').value = minDate.toISOString().split('T')[0];
            document.getElementById('endDate').value = maxDate.toISOString().split('T')[0];
        }

        this.applyFilters();
    }

    exportData() {
        // Create export data
        const exportData = this.filteredData.map(article => ({
            'Article ID': article.ArticleId,
            'Faculty': article.Name,
            'Title': article.ArticleTitle,
            'Journal': article.JournalName,
            'Publish Date': article.PublishDate,
            'Relevance Score': article.RelevanceScore,
            'DOI': article.DOI
        }));

        // Convert to CSV
        const csv = this.convertToCSV(exportData);
        
        // Download
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `publication-journal-analysis-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    }

    convertToCSV(data) {
        if (data.length === 0) return '';
        
        const headers = Object.keys(data[0]);
        const csvContent = [
            headers.join(','),
            ...data.map(row => headers.map(header => {
                const value = row[header] || '';
                return typeof value === 'string' && value.includes(',') ? `"${value}"` : value;
            }).join(','))
        ].join('\n');
        
        return csvContent;
    }

    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        overlay.style.display = show ? 'flex' : 'none';
    }

    updateFacultyJournalAnalysis() {
        this.populateFacultyJournalFilters();
        this.createFacultyJournalMatrix();
        this.createFacultyDiversityChart();
    }

    populateFacultyJournalFilters() {
        const uniqueArticles = this.getUniqueArticles(this.filteredData.length > 0 ? 
            this.rawData.filter(row => this.filteredData.some(article => article.ArticleId === row.ArticleId)) : 
            this.rawData);

        const faculties = [...new Set(uniqueArticles.map(article => article.Name))].sort();
        const journals = [...new Set(uniqueArticles.map(article => article.JournalName))].sort();

        // Populate faculty matrix filter
        const facultyMatrixSelect = document.getElementById('facultyMatrixFilter');
        const currentFacultyValue = facultyMatrixSelect.value;
        facultyMatrixSelect.innerHTML = '<option value="">All Faculty</option>';
        faculties.forEach(faculty => {
            const option = document.createElement('option');
            option.value = faculty;
            option.textContent = faculty;
            option.selected = faculty === currentFacultyValue;
            facultyMatrixSelect.appendChild(option);
        });

        // Populate journal matrix filter
        const journalMatrixSelect = document.getElementById('journalMatrixFilter');
        const currentJournalValue = journalMatrixSelect.value;
        journalMatrixSelect.innerHTML = '<option value="">All Journals</option>';
        journals.forEach(journal => {
            const option = document.createElement('option');
            option.value = journal;
            option.textContent = journal;
            option.selected = journal === currentJournalValue;
            journalMatrixSelect.appendChild(option);
        });
    }

    createFacultyJournalMatrix() {
        // Get filter values
        const focusFaculty = document.getElementById('facultyMatrixFilter').value;
        const focusJournal = document.getElementById('journalMatrixFilter').value;
        const minPublications = parseInt(document.getElementById('minPublications').value) || 1;

        // Create faculty-journal matrix from filtered data
        const facultyJournalMatrix = {};
        const articleDetails = {};

        // Get articles that match current filters
        const relevantData = this.filteredData.length > 0 ? 
            this.rawData.filter(row => this.filteredData.some(article => article.ArticleId === row.ArticleId)) : 
            this.rawData;

        const uniqueArticles = this.getUniqueArticles(relevantData);

        // Build matrix and store article details
        uniqueArticles.forEach(article => {
            if (!facultyJournalMatrix[article.Name]) {
                facultyJournalMatrix[article.Name] = {};
            }
            if (!facultyJournalMatrix[article.Name][article.JournalName]) {
                facultyJournalMatrix[article.Name][article.JournalName] = 0;
                articleDetails[`${article.Name}|${article.JournalName}`] = [];
            }
            facultyJournalMatrix[article.Name][article.JournalName]++;
            articleDetails[`${article.Name}|${article.JournalName}`].push(article);
        });

        // Filter faculty and journals based on focus filters and min publications
        let faculties = Object.keys(facultyJournalMatrix);
        if (focusFaculty) {
            faculties = faculties.filter(faculty => faculty === focusFaculty);
        }

        // Filter faculties by minimum publications
        faculties = faculties.filter(faculty => {
            const totalPubs = Object.values(facultyJournalMatrix[faculty]).reduce((sum, count) => sum + count, 0);
            return totalPubs >= minPublications;
        });

        let journals = [...new Set(faculties.flatMap(faculty => Object.keys(facultyJournalMatrix[faculty])))];
        if (focusJournal) {
            journals = journals.filter(journal => journal === focusJournal);
        }

        // Sort by publication count
        faculties.sort((a, b) => {
            const totalA = Object.values(facultyJournalMatrix[a]).reduce((sum, count) => sum + count, 0);
            const totalB = Object.values(facultyJournalMatrix[b]).reduce((sum, count) => sum + count, 0);
            return totalB - totalA;
        });

        journals.sort((a, b) => {
            const totalA = faculties.reduce((sum, faculty) => sum + (facultyJournalMatrix[faculty][a] || 0), 0);
            const totalB = faculties.reduce((sum, faculty) => sum + (facultyJournalMatrix[faculty][b] || 0), 0);
            return totalB - totalA;
        });

        // Limit display for performance
        faculties = faculties.slice(0, 50);
        journals = journals.slice(0, 20);

        // Find max value for heatmap scaling
        const maxValue = Math.max(...faculties.flatMap(faculty => 
            journals.map(journal => facultyJournalMatrix[faculty][journal] || 0)
        ));

        // Create table HTML
        let tableHTML = '<table class="faculty-journal-table">';
        
        // Header row
        tableHTML += '<thead><tr>';
        tableHTML += '<th class="faculty-header">Faculty</th>';
        journals.forEach(journal => {
            const shortJournal = journal.length > 15 ? journal.substring(0, 15) + '...' : journal;
            tableHTML += `<th title="${journal}">${shortJournal}</th>`;
        });
        tableHTML += '</tr></thead>';

        // Data rows
        tableHTML += '<tbody>';
        faculties.forEach(faculty => {
            tableHTML += '<tr>';
            tableHTML += `<td class="faculty-name" title="${faculty}">${faculty}</td>`;
            
            journals.forEach(journal => {
                const count = facultyJournalMatrix[faculty][journal] || 0;
                const heatLevel = maxValue > 0 ? Math.min(Math.ceil((count / maxValue) * 10), 10) : 0;
                const heatClass = count > 0 ? `heat-${heatLevel} has-publications` : '';
                
                tableHTML += `<td class="publication-cell ${heatClass}" 
                    data-faculty="${faculty}" 
                    data-journal="${journal}" 
                    data-count="${count}"
                    title="${faculty} - ${journal}: ${count} publications">
                    ${count > 0 ? count : ''}
                </td>`;
            });
            tableHTML += '</tr>';
        });
        tableHTML += '</tbody></table>';

        // Update matrix content
        const matrixContent = document.getElementById('facultyJournalMatrix');
        matrixContent.innerHTML = tableHTML;

        // Add click event listeners for popup
        matrixContent.querySelectorAll('.publication-cell').forEach(cell => {
            cell.addEventListener('click', (e) => {
                const faculty = e.target.dataset.faculty;
                const journal = e.target.dataset.journal;
                const count = parseInt(e.target.dataset.count);
                
                if (count > 0) {
                    const articles = articleDetails[`${faculty}|${journal}`] || [];
                    this.showPublicationPopup(faculty, journal, articles);
                }
            });
        });
    }

    createFacultyDiversityChart() {
        // Calculate faculty diversity metrics
        const facultyMetrics = {};
        
        const relevantData = this.filteredData.length > 0 ? 
            this.rawData.filter(row => this.filteredData.some(article => article.ArticleId === row.ArticleId)) : 
            this.rawData;

        const uniqueArticles = this.getUniqueArticles(relevantData);

        uniqueArticles.forEach(article => {
            if (!facultyMetrics[article.Name]) {
                facultyMetrics[article.Name] = {
                    totalPublications: 0,
                    journals: new Set()
                };
            }
            facultyMetrics[article.Name].totalPublications++;
            facultyMetrics[article.Name].journals.add(article.JournalName);
        });

        // Convert to chart data
        const chartData = Object.entries(facultyMetrics).map(([faculty, metrics]) => ({
            faculty: faculty,
            totalPublications: metrics.totalPublications,
            uniqueJournals: metrics.journals.size,
            avgPublicationsPerJournal: Math.round((metrics.totalPublications / metrics.journals.size) * 10) / 10
        }));

        // Filter out faculty with less than minimum publications
        const minPubs = parseInt(document.getElementById('minPublications').value) || 1;
        const filteredData = chartData.filter(d => d.totalPublications >= minPubs);

        // Create scatter plot using Plotly
        const trace = {
            x: filteredData.map(d => d.totalPublications),
            y: filteredData.map(d => d.uniqueJournals),
            mode: 'markers',
            type: 'scatter',
            marker: {
                size: filteredData.map(d => Math.max(6, Math.min(20, d.avgPublicationsPerJournal * 3))),
                color: filteredData.map(d => d.avgPublicationsPerJournal),
                colorscale: 'Blues',
                showscale: true,
                colorbar: {
                    title: 'Avg Pubs/Journal'
                },
                opacity: 0.7
            },
            text: filteredData.map(d => d.faculty),
            hovertemplate: '<b>%{text}</b><br>' +
                          'Total Publications: %{x}<br>' +
                          'Unique Journals: %{y}<br>' +
                          'Avg Pubs/Journal: %{marker.color:.1f}<extra></extra>'
        };

        const layout = {
            margin: { l: 50, r: 50, t: 50, b: 50 },
            height: 450,
            font: { family: 'Inter, sans-serif', size: 12 },
            xaxis: {
                title: 'Total Publications',
                gridcolor: '#f0f0f0'
            },
            yaxis: {
                title: 'Unique Journals',
                gridcolor: '#f0f0f0'
            },
            plot_bgcolor: 'white',
            paper_bgcolor: 'white'
        };

        const config = {
            displayModeBar: false,
            responsive: true
        };

        Plotly.newPlot('facultyDiversityChart', [trace], layout, config);

        // Add click event for filtering
        document.getElementById('facultyDiversityChart').on('plotly_click', (data) => {
            const point = data.points[0];
            const faculty = filteredData[point.pointNumber].faculty;
            document.getElementById('facultyMatrixFilter').value = faculty;
            this.createFacultyJournalMatrix();
        });
    }

    showPublicationPopup(faculty, journal, articles) {
        // Create popup HTML
        const popupHTML = `
            <div class="popup-overlay" id="popupOverlay"></div>
            <div class="publication-popup" id="publicationPopup">
                <div class="publication-popup-header">
                    <h3>${faculty} - ${journal}</h3>
                    <button class="popup-close" id="popupClose">×</button>
                </div>
                <div class="publication-popup-content">
                    <ul class="publication-list">
                        ${articles.map(article => `
                            <li class="publication-item">
                                <div class="publication-title">${article.ArticleTitle}</div>
                                <div class="publication-meta">
                                    <span><i class="fas fa-calendar"></i> ${new Date(article.PublishDate).getFullYear()}</span>
                                    <span><i class="fas fa-star"></i> Score: ${article.RelevanceScore}</span>
                                    ${article.DOI ? `<span><i class="fas fa-link"></i> ${article.DOI}</span>` : ''}
                                </div>
                            </li>
                        `).join('')}
                    </ul>
                </div>
            </div>
        `;

        // Add popup to page
        document.body.insertAdjacentHTML('beforeend', popupHTML);

        // Add event listeners
        document.getElementById('popupClose').addEventListener('click', this.closePublicationPopup);
        document.getElementById('popupOverlay').addEventListener('click', this.closePublicationPopup);
        
        // Close on escape key
        document.addEventListener('keydown', this.handlePopupKeydown);
    }

    closePublicationPopup() {
        const popup = document.getElementById('publicationPopup');
        const overlay = document.getElementById('popupOverlay');
        if (popup) popup.remove();
        if (overlay) overlay.remove();
        document.removeEventListener('keydown', this.handlePopupKeydown);
    }

    handlePopupKeydown(e) {
        if (e.key === 'Escape') {
            this.closePublicationPopup();
        }
    }

    updateTimelineAnalysis() {
        this.populateTimelineFilters();
        this.createJournalTimelineChart();
        this.createYearlyDistributionChart();
        this.updateTimelineStats();
    }

    populateTimelineFilters() {
        const uniqueArticles = this.getUniqueArticles(this.filteredData.length > 0 ? 
            this.rawData.filter(row => this.filteredData.some(article => article.ArticleId === row.ArticleId)) : 
            this.rawData);

        // Get top journals for timeline
        const journalCounts = {};
        uniqueArticles.forEach(article => {
            journalCounts[article.JournalName] = (journalCounts[article.JournalName] || 0) + 1;
        });

        const topJournals = Object.entries(journalCounts)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 15)
            .map(([journal]) => journal);

        // Populate timeline journal filter
        const timelineJournalSelect = document.getElementById('timelineJournalFilter');
        const currentValues = Array.from(timelineJournalSelect.selectedOptions).map(o => o.value);
        timelineJournalSelect.innerHTML = '';
        
        topJournals.forEach(journal => {
            const option = document.createElement('option');
            option.value = journal;
            option.textContent = journal;
            option.selected = currentValues.includes(journal) || currentValues.length === 0;
            timelineJournalSelect.appendChild(option);
        });

        // Set default date range if not set
        const dates = uniqueArticles.map(article => new Date(article.PublishDate)).filter(date => !isNaN(date));
        if (dates.length > 0) {
            const minDate = new Date(Math.min(...dates));
            const maxDate = new Date(Math.max(...dates));
            
            if (!document.getElementById('timelineStartDate').value) {
                document.getElementById('timelineStartDate').value = `${minDate.getFullYear()}-${String(minDate.getMonth() + 1).padStart(2, '0')}`;
            }
            if (!document.getElementById('timelineEndDate').value) {
                document.getElementById('timelineEndDate').value = `${maxDate.getFullYear()}-${String(maxDate.getMonth() + 1).padStart(2, '0')}`;
            }
        }
    }

    createJournalTimelineChart() {
        // Get filter values
        const selectedJournals = Array.from(document.getElementById('timelineJournalFilter').selectedOptions).map(o => o.value);
        const startDate = document.getElementById('timelineStartDate').value;
        const endDate = document.getElementById('timelineEndDate').value;

        // Get relevant data
        const relevantData = this.filteredData.length > 0 ? 
            this.rawData.filter(row => this.filteredData.some(article => article.ArticleId === row.ArticleId)) : 
            this.rawData;

        const uniqueArticles = this.getUniqueArticles(relevantData);

        // Filter articles by selected journals and date range
        let filteredArticles = uniqueArticles.filter(article => {
            if (selectedJournals.length > 0 && !selectedJournals.includes(article.JournalName)) {
                return false;
            }

            const articleDate = new Date(article.PublishDate);
            if (startDate) {
                const [year, month] = startDate.split('-');
                const startDateTime = new Date(year, month - 1, 1);
                if (articleDate < startDateTime) return false;
            }
            if (endDate) {
                const [year, month] = endDate.split('-');
                const endDateTime = new Date(year, month, 0); // Last day of month
                if (articleDate > endDateTime) return false;
            }

            return true;
        });

        // Group by year-month and journal
        const timelineData = {};
        const journalSet = new Set();

        filteredArticles.forEach(article => {
            const date = new Date(article.PublishDate);
            const yearMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            
            if (!timelineData[yearMonth]) {
                timelineData[yearMonth] = { date: yearMonth };
            }
            
            timelineData[yearMonth][article.JournalName] = 
                (timelineData[yearMonth][article.JournalName] || 0) + 1;
            
            journalSet.add(article.JournalName);
        });

        // Convert to array and sort by date
        const timelineArray = Object.values(timelineData).sort((a, b) => a.date.localeCompare(b.date));
        const journals = Array.from(journalSet).sort();

        // Create color palette for journals
        const colors = [
            '#1f77b4', '#ff7f0e', '#2ca02c', '#d62728', '#9467bd',
            '#8c564b', '#e377c2', '#7f7f7f', '#bcbd22', '#17becf',
            '#aec7e8', '#ffbb78', '#98df8a', '#ff9896', '#c5b0d5'
        ];

        // Create traces for each journal
        const traces = journals.map((journal, index) => ({
            x: timelineArray.map(d => d.date),
            y: timelineArray.map(d => d[journal] || 0),
            type: 'scatter',
            mode: 'lines+markers',
            name: journal,
            line: {
                color: colors[index % colors.length],
                width: 2
            },
            marker: {
                size: 4,
                color: colors[index % colors.length]
            },
            hovertemplate: '<b>%{fullData.name}</b><br>' +
                          'Date: %{x}<br>' +
                          'Publications: %{y}<extra></extra>'
        }));

        const layout = {
            margin: { l: 50, r: 50, t: 50, b: 100 },
            height: 450,
            font: { family: 'Inter, sans-serif', size: 12 },
            xaxis: {
                title: 'Time Period',
                type: 'category',
                tickangle: -45
            },
            yaxis: {
                title: 'Publications',
                gridcolor: '#f0f0f0'
            },
            plot_bgcolor: 'white',
            paper_bgcolor: 'white',
            legend: {
                orientation: 'h',
                y: -0.3,
                x: 0.5,
                xanchor: 'center'
            },
            hovermode: 'x unified'
        };

        const config = {
            displayModeBar: false,
            responsive: true
        };

        Plotly.newPlot('journalTimelineChart', traces, layout, config);
    }

    createYearlyDistributionChart() {
        // Get relevant data
        const relevantData = this.filteredData.length > 0 ? 
            this.rawData.filter(row => this.filteredData.some(article => article.ArticleId === row.ArticleId)) : 
            this.rawData;

        const uniqueArticles = this.getUniqueArticles(relevantData);

        // Group by year
        const yearlyData = {};
        uniqueArticles.forEach(article => {
            const year = new Date(article.PublishDate).getFullYear();
            yearlyData[year] = (yearlyData[year] || 0) + 1;
        });

        // Convert to array and sort
        const yearlyArray = Object.entries(yearlyData)
            .map(([year, count]) => ({ year: parseInt(year), count }))
            .sort((a, b) => a.year - b.year);

        // Create bar chart
        const trace = {
            x: yearlyArray.map(d => d.year),
            y: yearlyArray.map(d => d.count),
            type: 'bar',
            marker: {
                color: '#0059b3',
                opacity: 0.8
            },
            hovertemplate: '<b>%{x}</b><br>Publications: %{y}<extra></extra>'
        };

        const layout = {
            margin: { l: 50, r: 50, t: 30, b: 50 },
            height: 200,
            font: { family: 'Inter, sans-serif', size: 11 },
            xaxis: {
                title: 'Year',
                type: 'category'
            },
            yaxis: {
                title: 'Publications',
                gridcolor: '#f0f0f0'
            },
            plot_bgcolor: 'white',
            paper_bgcolor: 'white'
        };

        const config = {
            displayModeBar: false,
            responsive: true
        };

        Plotly.newPlot('yearlyDistributionChart', [trace], layout, config);

        // Add click event for year filtering
        document.getElementById('yearlyDistributionChart').on('plotly_click', (data) => {
            const point = data.points[0];
            const year = yearlyArray[point.pointNumber].year;
            
            // Set timeline filters to that year
            document.getElementById('timelineStartDate').value = `${year}-01`;
            document.getElementById('timelineEndDate').value = `${year}-12`;
            this.createJournalTimelineChart();
        });
    }

    updateTimelineStats() {
        // Get relevant data for stats
        const relevantData = this.filteredData.length > 0 ? 
            this.rawData.filter(row => this.filteredData.some(article => article.ArticleId === row.ArticleId)) : 
            this.rawData;

        const uniqueArticles = this.getUniqueArticles(relevantData);

        if (uniqueArticles.length === 0) {
            document.getElementById('peakMonth').textContent = 'N/A';
            document.getElementById('mostActiveJournal').textContent = 'N/A';
            document.getElementById('growthTrend').textContent = 'N/A';
            document.getElementById('avgPerMonth').textContent = 'N/A';
            return;
        }

        // Calculate monthly distribution
        const monthlyData = {};
        uniqueArticles.forEach(article => {
            const date = new Date(article.PublishDate);
            const yearMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            monthlyData[yearMonth] = (monthlyData[yearMonth] || 0) + 1;
        });

        // Find peak month
        const peakMonth = Object.entries(monthlyData)
            .sort(([,a], [,b]) => b - a)[0];

        // Calculate most active journal
        const journalCounts = {};
        uniqueArticles.forEach(article => {
            journalCounts[article.JournalName] = (journalCounts[article.JournalName] || 0) + 1;
        });
        const mostActiveJournal = Object.entries(journalCounts)
            .sort(([,a], [,b]) => b - a)[0];

        // Calculate growth trend (compare first half vs second half)
        const sortedMonths = Object.keys(monthlyData).sort();
        const midPoint = Math.floor(sortedMonths.length / 2);
        const firstHalf = sortedMonths.slice(0, midPoint);
        const secondHalf = sortedMonths.slice(midPoint);

        const firstHalfAvg = firstHalf.reduce((sum, month) => sum + monthlyData[month], 0) / firstHalf.length;
        const secondHalfAvg = secondHalf.reduce((sum, month) => sum + monthlyData[month], 0) / secondHalf.length;

        let growthTrend = 'Stable';
        let trendClass = 'trend-stable';
        
        if (secondHalfAvg > firstHalfAvg * 1.1) {
            growthTrend = 'Growing';
            trendClass = 'trend-up';
        } else if (secondHalfAvg < firstHalfAvg * 0.9) {
            growthTrend = 'Declining';
            trendClass = 'trend-down';
        }

        // Calculate average per month
        const totalMonths = Object.keys(monthlyData).length;
        const avgPerMonth = Math.round((uniqueArticles.length / totalMonths) * 10) / 10;

        // Update display
        document.getElementById('peakMonth').textContent = peakMonth ? `${peakMonth[0]} (${peakMonth[1]})` : 'N/A';
        document.getElementById('mostActiveJournal').textContent = mostActiveJournal ? mostActiveJournal[0] : 'N/A';
        
        const growthElement = document.getElementById('growthTrend');
        growthElement.textContent = growthTrend;
        growthElement.className = `stat-value ${trendClass}`;
        
        document.getElementById('avgPerMonth').textContent = avgPerMonth;
    }

    resetTimelineFilters() {
        // Reset timeline-specific filters
        const timelineJournalSelect = document.getElementById('timelineJournalFilter');
        Array.from(timelineJournalSelect.options).forEach(option => {
            option.selected = true; // Select all journals
        });

        // Reset date range to full range
        const uniqueArticles = this.getUniqueArticles(this.filteredData.length > 0 ? 
            this.rawData.filter(row => this.filteredData.some(article => article.ArticleId === row.ArticleId)) : 
            this.rawData);

        const dates = uniqueArticles.map(article => new Date(article.PublishDate)).filter(date => !isNaN(date));
        if (dates.length > 0) {
            const minDate = new Date(Math.min(...dates));
            const maxDate = new Date(Math.max(...dates));
            
            document.getElementById('timelineStartDate').value = `${minDate.getFullYear()}-${String(minDate.getMonth() + 1).padStart(2, '0')}`;
            document.getElementById('timelineEndDate').value = `${maxDate.getFullYear()}-${String(maxDate.getMonth() + 1).padStart(2, '0')}`;
        }

        // Update charts
        this.updateTimelineAnalysis();
    }

    updatePublicationPatterns() {
        this.populatePatternFilters();
        this.createJournalPatternChart();
        this.createJournalCategoryChart();
        this.updatePatternInsights();
        this.updatePatternStats();
    }

    populatePatternFilters() {
        const uniqueArticles = this.getUniqueArticles(this.filteredData.length > 0 ? 
            this.rawData.filter(row => this.filteredData.some(article => article.ArticleId === row.ArticleId)) : 
            this.rawData);

        // Get all journals with publication counts
        const journalCounts = {};
        uniqueArticles.forEach(article => {
            journalCounts[article.JournalName] = (journalCounts[article.JournalName] || 0) + 1;
        });

        const journals = Object.entries(journalCounts)
            .sort(([,a], [,b]) => b - a)
            .map(([journal]) => journal);

        // Populate pattern journal filter
        const patternJournalSelect = document.getElementById('patternJournalFilter');
        const currentValues = Array.from(patternJournalSelect.selectedOptions).map(o => o.value);
        patternJournalSelect.innerHTML = '';
        
        journals.forEach(journal => {
            const option = document.createElement('option');
            option.value = journal;
            option.textContent = journal;
            option.selected = currentValues.includes(journal) || currentValues.length === 0;
            patternJournalSelect.appendChild(option);
        });
    }

    calculateJournalMetrics() {
        // Get relevant data
        const relevantData = this.filteredData.length > 0 ? 
            this.rawData.filter(row => this.filteredData.some(article => article.ArticleId === row.ArticleId)) : 
            this.rawData;

        const uniqueArticles = this.getUniqueArticles(relevantData);

        // Get filter values
        const selectedJournals = Array.from(document.getElementById('patternJournalFilter').selectedOptions).map(o => o.value);
        const minPublications = parseInt(document.getElementById('minJournalPublications').value) || 1;

        // Calculate journal metrics
        const journalMetrics = {};
        
        uniqueArticles.forEach(article => {
            if (!journalMetrics[article.JournalName]) {
                journalMetrics[article.JournalName] = {
                    journal: article.JournalName,
                    totalPublications: 0,
                    uniqueFaculty: new Set(),
                    articles: []
                };
            }
            
            journalMetrics[article.JournalName].totalPublications++;
            journalMetrics[article.JournalName].uniqueFaculty.add(article.Faculty);
            journalMetrics[article.JournalName].articles.push(article);
        });

        // Format for analysis
        let scatterData = Object.values(journalMetrics).map(journal => ({
            journal: journal.journal,
            publicationCount: journal.totalPublications,
            facultyDiversity: journal.uniqueFaculty.size,
            avgPublicationsPerFaculty: Math.round((journal.totalPublications / journal.uniqueFaculty.size) * 10) / 10,
            articles: journal.articles
        }));

        // Apply filters
        scatterData = scatterData.filter(journal => {
            if (journal.publicationCount < minPublications) return false;
            if (selectedJournals.length > 0 && !selectedJournals.includes(journal.journal)) return false;
            return true;
        });

        return scatterData;
    }

    categorizeJournals(scatterData) {
        if (scatterData.length === 0) return { categories: {}, medians: {} };

        // Calculate medians for quadrant analysis
        const publicationCounts = scatterData.map(d => d.publicationCount).sort((a, b) => a - b);
        const facultyDiversities = scatterData.map(d => d.facultyDiversity).sort((a, b) => a - b);
        
        const pubMedian = publicationCounts[Math.floor(publicationCounts.length / 2)];
        const facMedian = facultyDiversities[Math.floor(facultyDiversities.length / 2)];

        // Categorize journals based on quadrants
        const categories = {
            'Broad Appeal': [], // High publications, High diversity
            'Specialist': [],   // High publications, Low diversity
            'Emerging': [],     // Low publications, High diversity
            'Niche': []        // Low publications, Low diversity
        };

        scatterData.forEach(journal => {
            const highPub = journal.publicationCount >= pubMedian;
            const highDiv = journal.facultyDiversity >= facMedian;

            if (highPub && highDiv) {
                categories['Broad Appeal'].push(journal);
            } else if (highPub && !highDiv) {
                categories['Specialist'].push(journal);
            } else if (!highPub && highDiv) {
                categories['Emerging'].push(journal);
            } else {
                categories['Niche'].push(journal);
            }
        });

        return { categories, medians: { publication: pubMedian, faculty: facMedian } };
    }

    createJournalPatternChart() {
        const scatterData = this.calculateJournalMetrics();
        const { categories, medians } = this.categorizeJournals(scatterData);
        const viewMode = document.getElementById('patternViewMode').value;

        // Color mapping for categories
        const colorMap = {
            'Broad Appeal': '#28a745',
            'Specialist': '#ffc107', 
            'Emerging': '#17a2b8',
            'Niche': '#6c757d'
        };

        // Create traces for each category
        const traces = Object.entries(categories).map(([category, journals]) => ({
            x: journals.map(j => j.publicationCount),
            y: journals.map(j => j.facultyDiversity),
            mode: 'markers',
            type: 'scatter',
            name: category,
            marker: {
                size: journals.map(j => Math.max(6, Math.min(20, j.avgPublicationsPerFaculty * 3))),
                color: colorMap[category],
                opacity: 0.7,
                line: {
                    color: colorMap[category],
                    width: 1
                }
            },
            text: journals.map(j => 
                `<b>${j.journal}</b><br>` +
                `Publications: ${j.publicationCount}<br>` +
                `Faculty: ${j.facultyDiversity}<br>` +
                `Avg per Faculty: ${j.avgPublicationsPerFaculty}`
            ),
            hovertemplate: '%{text}<extra></extra>'
        }));

        const layout = {
            margin: { l: 60, r: 50, t: 50, b: 60 },
            height: 450,
            font: { family: 'Inter, sans-serif', size: 12 },
            xaxis: {
                title: 'Publication Frequency',
                gridcolor: '#f0f0f0'
            },
            yaxis: {
                title: 'Faculty Diversity',
                gridcolor: '#f0f0f0'
            },
            plot_bgcolor: 'white',
            paper_bgcolor: 'white',
            legend: {
                orientation: 'h',
                y: -0.15,
                x: 0.5,
                xanchor: 'center'
            },
            hovermode: 'closest'
        };

        // Add quadrant lines in quadrant mode
        if (viewMode === 'quadrant' && medians.publication && medians.faculty) {
            layout.shapes = [
                {
                    type: 'line',
                    x0: medians.publication,
                    x1: medians.publication,
                    y0: 0,
                    y1: Math.max(...scatterData.map(d => d.facultyDiversity)) + 1,
                    line: { color: '#999', width: 1, dash: 'dash' }
                },
                {
                    type: 'line',
                    x0: 0,
                    x1: Math.max(...scatterData.map(d => d.publicationCount)) + 1,
                    y0: medians.faculty,
                    y1: medians.faculty,
                    line: { color: '#999', width: 1, dash: 'dash' }
                }
            ];

            document.getElementById('quadrantLabels').style.display = 'block';
        } else {
            document.getElementById('quadrantLabels').style.display = 'none';
        }

        const config = {
            displayModeBar: false,
            responsive: true
        };

        Plotly.newPlot('journalPatternChart', traces, layout, config);
    }

    createJournalCategoryChart() {
        const scatterData = this.calculateJournalMetrics();
        const { categories } = this.categorizeJournals(scatterData);

        // Prepare data for pie chart
        const categoryData = Object.entries(categories).map(([category, journals]) => ({
            category,
            count: journals.length,
            percentage: Math.round((journals.length / scatterData.length) * 100)
        })).filter(d => d.count > 0);

        const colors = ['#28a745', '#ffc107', '#17a2b8', '#6c757d'];

        const trace = {
            labels: categoryData.map(d => d.category),
            values: categoryData.map(d => d.count),
            type: 'pie',
            marker: {
                colors: colors.slice(0, categoryData.length)
            },
            textinfo: 'label+percent',
            textposition: 'auto',
            hovertemplate: '<b>%{label}</b><br>Count: %{value}<br>Percentage: %{percent}<extra></extra>'
        };

        const layout = {
            margin: { l: 20, r: 20, t: 20, b: 20 },
            height: 250,
            font: { family: 'Inter, sans-serif', size: 11 },
            showlegend: false,
            plot_bgcolor: 'white',
            paper_bgcolor: 'white'
        };

        const config = {
            displayModeBar: false,
            responsive: true
        };

        Plotly.newPlot('journalCategoryChart', [trace], layout, config);
    }

    updatePatternInsights() {
        const scatterData = this.calculateJournalMetrics();
        const { categories } = this.categorizeJournals(scatterData);

        // Top Collaboration Journals (highest faculty diversity)
        const topCollaboration = scatterData
            .sort((a, b) => b.facultyDiversity - a.facultyDiversity)
            .slice(0, 5);

        const collaborationHtml = topCollaboration.map(journal => 
            `<div class="insight-item">
                <span class="item-name">${journal.journal}</span>
                <span class="item-value">${journal.facultyDiversity} faculty</span>
            </div>`
        ).join('');
        document.getElementById('topCollaborationJournals').innerHTML = collaborationHtml;

        // Faculty Specialists (calculate faculty who publish repeatedly in few journals)
        const facultyJournalMap = {};
        scatterData.forEach(journal => {
            journal.articles.forEach(article => {
                if (!facultyJournalMap[article.Faculty]) {
                    facultyJournalMap[article.Faculty] = new Set();
                }
                facultyJournalMap[article.Faculty].add(journal.journal);
            });
        });

        const specialists = Object.entries(facultyJournalMap)
            .map(([faculty, journals]) => ({
                faculty,
                journalCount: journals.size,
                avgPublications: scatterData.reduce((sum, journal) => {
                    const facultyPubs = journal.articles.filter(a => a.Faculty === faculty).length;
                    return sum + facultyPubs;
                }, 0) / journals.size
            }))
            .filter(f => f.journalCount <= 3 && f.avgPublications >= 2)
            .sort((a, b) => b.avgPublications - a.avgPublications)
            .slice(0, 5);

        const specialistHtml = specialists.map(faculty => 
            `<div class="insight-item">
                <span class="item-name">${faculty.faculty}</span>
                <span class="item-value">${Math.round(faculty.avgPublications * 10) / 10} avg/journal</span>
            </div>`
        ).join('');
        document.getElementById('facultySpecialists').innerHTML = specialistHtml;

        // Emerging Opportunities (journals with growing faculty diversity)
        const emerging = categories['Emerging'] || [];
        const emergingOpportunities = emerging
            .sort((a, b) => b.facultyDiversity - a.facultyDiversity)
            .slice(0, 5);

        const emergingHtml = emergingOpportunities.map(journal => 
            `<div class="insight-item">
                <span class="item-name">${journal.journal}</span>
                <span class="item-value">${journal.facultyDiversity} faculty, ${journal.publicationCount} pubs</span>
            </div>`
        ).join('');
        document.getElementById('emergingOpportunities').innerHTML = emergingHtml;
    }

    updatePatternStats() {
        const scatterData = this.calculateJournalMetrics();
        const { categories } = this.categorizeJournals(scatterData);

        document.getElementById('totalJournalsPattern').textContent = scatterData.length;
        document.getElementById('broadAppealCount').textContent = (categories['Broad Appeal'] || []).length;
        document.getElementById('specialistCount').textContent = (categories['Specialist'] || []).length;
        document.getElementById('emergingCount').textContent = (categories['Emerging'] || []).length;
        document.getElementById('nicheCount').textContent = (categories['Niche'] || []).length;
    }

    resetPatternFilters() {
        // Reset pattern-specific filters
        const patternJournalSelect = document.getElementById('patternJournalFilter');
        Array.from(patternJournalSelect.options).forEach(option => {
            option.selected = true; // Select all journals
        });

        document.getElementById('minJournalPublications').value = '2';
        document.getElementById('patternViewMode').value = 'scatter';

        // Update charts
        this.updatePublicationPatterns();
    }

    showError(message) {
        console.error(message);
        // You could add a toast notification here
        alert(message);
    }
}

// Initialize dashboard when page loads
document.addEventListener('DOMContentLoaded', () => {
    new PublicationJournalDashboard();
});
