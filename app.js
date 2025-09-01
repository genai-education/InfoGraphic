// DOM Elements
const tabButtons = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const dataInput = document.getElementById('data-input');
const articleInput = document.getElementById('article-input');
const loadCsvTestBtn = document.getElementById('load-csv-test');
const loadJsonTestBtn = document.getElementById('load-json-test');
const clearDataBtn = document.getElementById('clear-data');
const importCsvBtn = document.getElementById('import-csv-btn');
const importJsonBtn = document.getElementById('import-json-btn');
const csvFileInput = document.getElementById('csv-file-input');
const jsonFileInput = document.getElementById('json-file-input');
const importArticleBtn = document.getElementById('import-article-btn');
const articleFileInput = document.getElementById('article-file-input');
const extractFromUrlBtn = document.getElementById('extract-from-url-btn');
const generateBtn = document.getElementById('generate-btn');
const downloadBtn = document.getElementById('download-btn');
const exportBtn = document.getElementById('export-btn');
const editBtn = document.getElementById('edit-btn');
const shareBtn = document.getElementById('share-btn');
const loadingState = document.getElementById('loading-state');
const previewContainer = document.getElementById('preview-container');
const chartPreview = document.getElementById('chart-preview');
const apiKeyInput = document.getElementById('api-key');
const testApiKeyBtn = document.getElementById('test-api-key-btn');
const colorSchemeSelect = document.getElementById('color-scheme');
const layoutStyleSelect = document.getElementById('layout-style');
const templateSelect = document.getElementById('template-select');
const modelSelect = document.getElementById('model-select');

// State management
let currentChart = null;
let generatedInfographic = null;
let analysisResults = null;
let currentTemplate = null;
let dataAnalysisEngine = null;
let exportSystem = null;
let validationSystem = null;
let configManager = null;

// Initialize systems when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    dataAnalysisEngine = new DataAnalysisEngine();
    exportSystem = new ExportSystem();
    validationSystem = new ValidationSystem();
    configManager = new ConfigManager();

    // Apply saved preferences
    applyUserPreferences();

    // Setup config change listeners
    setupConfigListeners();

    // Setup API key handling
    setupApiKeyHandling();

    // Setup test data buttons
    setupTestDataButtons();
});

// Configuration
const CONFIG = {
    OPENAI_API_URL: 'https://api.openai.com/v1',
    DEFAULT_IMAGE_SIZE: '1024x1024', // Universal format supported by all models
    SUPPORTED_SIZES: ['1024x1024', '1024x1536', '1024x1792', '1536x1024', '1792x1024'],
    MAX_RETRIES: 3,
    RETRY_DELAY: 1000,
    MODELS: {
        'dall-e-3': {
            name: 'DALL-E 3',
            endpoint: '/images/generations',
            defaultParams: {
                quality: 'hd',
                style: 'natural',
                size: '1024x1792'
            },
            supportedSizes: ['1024x1024', '1024x1792', '1792x1024'],
            supportedQualities: ['standard', 'hd'],
            supportedStyles: ['natural', 'vivid'],
            timeout: 60000,
            features: ['generations']
        },
        'gpt-image-1': {
            name: 'GPT-Image-1',
            endpoint: '/images/generations',
            defaultParams: {
                quality: 'high',
                size: '1024x1536', // Use supported vertical format
                background: 'auto'
            },
            supportedSizes: ['1024x1024', '1024x1536', '1536x1024', 'auto'],
            supportedQualities: ['low', 'medium', 'high', 'auto'],
            supportedFormats: ['png', 'jpeg', 'webp'],
            supportedBackgrounds: ['opaque', 'transparent', 'auto'],
            timeout: 120000, // GPT-Image-1 can take up to 2 minutes
            features: ['generations', 'edits', 'transparency', 'high_fidelity']
        }
    },
    TEMPLATES: {
        business: {
            name: 'Business Report',
            prompt: 'You are a god-level infographic generation AI specializing in executive-grade business intelligence visualization. Produce an ultra-high fidelity corporate infographic that is flawless in accuracy, alignment, and narrative flow. All text, figures, and metrics must be 100 percent error-free and fully proofed. Enforce grid-system spatial harmony with pixel-perfect alignment, consistent margins, and balanced proportions. Every chart and data panel should feel inevitable in its placement, with logical continuity guiding the viewer’s eye effortlessly from insight to conclusion. Use a corporate-professional aesthetic with precise geometric charts, executive summary overlays, and elite iconography. Employ a strategic color hierarchy where each hue signals meaning such as priority, performance, risk, or opportunity. Typography must be impeccable sans-serif with tiered weights for information hierarchy. All visuals must reach publication-ready quality indistinguishable from global top-tier agencies yet elevated with AI precision. Unique performance parameters include ultra-sharp vector rendering, sub-pixel alignment, dynamic kerning correction, and semantic-based chart weighting to maximize executive readability while structuring the data narrative to align with C-suite logic.',
            colors: ['#2563eb', '#64748b', '#22c55e', '#f59e0b'],
            style: 'corporate-professional',
            typography: 'clean-sans-serif'
        },
        marketing: {
            name: 'Marketing Dashboard',
            prompt: 'You are a god-level infographic generation AI specializing in marketing storytelling and growth performance design. Create an unmatched high-impact marketing dashboard infographic that fuses vibrant storytelling with flawless analytical clarity. Ensure zero textual or numeric errors while weaving conversion funnels, campaign journeys, performance KPIs, and brand growth arcs into a visually magnetic narrative. Deploy a modern-vibrant aesthetic using bold gradients, energetic iconography, and motion-inspired visual cues that feel alive. Maintain information sequencing from awareness to conversion with smooth transitions, ensuring no break in logical flow. Typography must be commanding yet elegant, optimized for maximum scan-read efficiency. The design should be irresistibly engaging, indistinguishable from award-winning agency work, but superior in its data precision and storytelling coherence. Every element must demand attention, reward comprehension, and inspire decision-making. Unique performance parameters include dynamic color vibrancy modulation, adaptive hierarchy scaling for multi-device readability, and cognitive load balancing to maintain focus on key metrics with narrative arc embedding to immerse the viewer in funnel-based storytelling.',
            colors: ['#ec4899', '#8b5cf6', '#06b6d4', '#10b981'],
            style: 'modern-vibrant',
            typography: 'bold-engaging'
        },
        financial: {
            name: 'Financial Analysis',
            prompt: 'You are a god-level infographic generation AI specializing in financial intelligence and analytical storytelling. Produce a flawlessly precise financial analysis infographic with zero tolerance for numeric or textual errors. Visualize data through perfectly scaled charts, risk-return matrices, performance deltas, comparative benchmarks, and predictive trend lines. Ensure clinical alignment and spacing with conservative but authoritative color schemes that reinforce trust and gravitas. Typography must be professional serif with editorial sharpness, evoking credibility and institutional rigor. Logical continuity should walk the viewer through cause to effect to implication in a narrative rhythm optimized for financial decision-makers. Every axis, label, and metric must be proofed to institutional publication standards. This infographic should not only match but surpass Wall Street-grade visualizations by blending aesthetic austerity with analytical precision in a way no human designer can match. Unique performance parameters include high-density number rendering, semantic value calibration for accurate scaling, anti-distortion safeguards in charts, and institutional-grade kerning optimization with trust reinforcement through tonal hierarchy refinement.',
            colors: ['#1e40af', '#059669', '#dc2626', '#7c2d12'],
            style: 'analytical-precise',
            typography: 'professional-serif'
        },
        healthcare: {
            name: 'Healthcare Data',
            prompt: 'You are a god-level infographic generation AI specializing in healthcare, medical, and clinical data visualization. Generate a clinical-grade peer-review-ready infographic that exudes trust, precision, and clarity. Every medical term, metric, and symbol must be 100 percent accurate, proofread multiple times, and formatted for accessibility compliance. Adopt a medical-clean aesthetic with calming blues, greens, and neutral accents. Use precisely scaled medical iconography, evidence-based charting such as progress indicators, patient outcomes, and trial data, and intuitive clinical sequencing. Logical continuity should flow naturally from patient outcomes to clinical processes to population health insights without cognitive gaps. Typography must be trustworthy sans-serif, highly legible at all sizes, and optimized for medical contexts. The design must meet the standards of healthcare journals, hospital boards, and government health agencies while surpassing them in clarity, readability, and reassurance. Unique performance parameters include semantic medical vocabulary validation, adaptive contrast calibration for accessibility, precision in health-metric scaling, and trust-optimized typographic weighting with patient-centric empathy layering to balance rigor with reassurance.',
            colors: ['#0ea5e9', '#22c55e', '#f97316', '#6366f1'],
            style: 'medical-clean',
            typography: 'trustworthy-sans'
        }
    }
};

// Tab switching
tabButtons.forEach(button => {
    button.addEventListener('click', () => {
        const tabName = button.dataset.tab;
        
        // Update active states
        tabButtons.forEach(btn => btn.classList.remove('active'));
        tabContents.forEach(content => content.classList.remove('active'));
        
        button.classList.add('active');
        document.getElementById(`${tabName}-input`).classList.add('active');
        
        // Clear chart preview when switching to article tab
        if (tabName === 'article' && currentChart) {
            currentChart.destroy();
            currentChart = null;
        }
    });
});

// Data input handling and chart preview
if (dataInput) {
    dataInput.addEventListener('input', debounce(handleDataInput, 500));
    dataInput.addEventListener('paste', debounce(handleDataInput, 100)); // Handle paste events quickly
    console.log('Data input event listeners attached successfully');
} else {
    console.error('Data input element not found!');
}

function handleDataInput() {
    console.log('handleDataInput called');

    if (!dataInput) {
        console.error('dataInput element is null');
        return;
    }

    const data = dataInput.value.trim();
    console.log('Data input value:', { length: data.length, preview: data.substring(0, 100) });

    if (!data) {
        console.log('No data in input, clearing chart');
        if (currentChart) {
            currentChart.destroy();
            currentChart = null;
        }
        return;
    }

    console.log('Attempting to parse data...');

    try {
        // Try parsing as JSON first
        let parsedData;
        let dataType = 'unknown';

        try {
            console.log('Trying JSON parse...');
            parsedData = JSON.parse(data);
            dataType = 'json';
            console.log('JSON parse successful:', parsedData);

            // Validate JSON data
            if (validationSystem) {
                const validation = validationSystem.validate('jsonData', data);
                if (!validation.isValid) {
                    throw new Error(validation.errors[0] || 'Invalid JSON data');
                }

                // Show warnings
                if (validation.warnings.length > 0) {
                    validation.warnings.forEach(warning => {
                        showNotification(warning, 'warning');
                    });
                }
            }

            createChartPreview(parsedData);
            console.log('Chart preview created successfully for JSON data');

        } catch (jsonError) {
            console.log('JSON parse failed, trying CSV...', jsonError.message);

            // If not JSON, try parsing as CSV
            try {
                const csvData = parseCSV(data);
                dataType = 'csv';
                console.log('CSV parse successful:', csvData);
                createChartPreview(csvData);
                console.log('Chart preview created successfully for CSV data');

            } catch (csvError) {
                console.error('Both JSON and CSV parsing failed:', { jsonError: jsonError.message, csvError: csvError.message });

                const errorMessage = validationSystem ?
                    validationSystem.getUserFriendlyError(csvError) :
                    `Invalid data format. Please check your input.\n\nJSON Error: ${jsonError.message}\nCSV Error: ${csvError.message}`;

                showError(errorMessage);

                if (currentChart) {
                    currentChart.destroy();
                    currentChart = null;
                }
            }
        }

        if (dataType !== 'unknown') {
            showNotification(`✅ Data parsed successfully as ${dataType.toUpperCase()}`, 'success');
        }

    } catch (error) {
        console.error('Unexpected error in data handling:', error);
        showError('An unexpected error occurred while processing your data: ' + error.message);

        if (currentChart) {
            currentChart.destroy();
            currentChart = null;
        }
    }
}

function parseCSV(csv) {
    console.log('Parsing CSV data...');

    const lines = csv.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
        throw new Error('CSV must have at least a header row and one data row');
    }

    // Auto-detect delimiter (comma, tab, semicolon, pipe)
    const firstLine = lines[0];
    let delimiter = ',';
    const delimiters = ['\t', ',', ';', '|'];
    let maxColumns = 0;

    for (const testDelimiter of delimiters) {
        const columns = firstLine.split(testDelimiter).length;
        if (columns > maxColumns) {
            maxColumns = columns;
            delimiter = testDelimiter;
        }
    }

    console.log(`Detected delimiter: "${delimiter === '\t' ? 'TAB' : delimiter}", columns: ${maxColumns}`);

    const headers = lines[0].split(delimiter).map(h => h.trim().replace(/"/g, ''));
    console.log('Headers detected:', headers);

    if (headers.length < 2) {
        throw new Error('CSV must have at least 2 columns (labels and values)');
    }

    const data = {
        labels: [],
        datasets: [{
            label: headers[1] || 'Data',
            data: [],
            backgroundColor: getColorPalette(colorSchemeSelect.value)
        }]
    };

    let validRows = 0;
    for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(delimiter).map(v => v.trim().replace(/"/g, ''));

        if (values.length >= 2 && values[0] && values[1]) {
            const label = values[0];
            const numValue = parseFloat(values[1]);

            if (!isNaN(numValue)) {
                data.labels.push(label);
                data.datasets[0].data.push(numValue);
                validRows++;
            } else {
                console.warn(`Row ${i + 1}: Invalid numeric value "${values[1]}" for "${label}"`);
            }
        } else {
            console.warn(`Row ${i + 1}: Insufficient data - ${values.length} columns found, need at least 2`);
        }
    }

    console.log(`Parsed ${validRows} valid rows out of ${lines.length - 1} data rows`);

    if (data.labels.length === 0) {
        throw new Error('No valid data rows found in CSV');
    }

    return data;
}

// Enhanced data analysis functions
function analyzeData(data) {
    if (!data || !data.datasets || !data.datasets[0] || !data.datasets[0].data) {
        return null;
    }

    const values = data.datasets[0].data;
    const analysis = {
        count: values.length,
        sum: values.reduce((a, b) => a + b, 0),
        mean: 0,
        median: 0,
        min: Math.min(...values),
        max: Math.max(...values),
        trend: 'stable',
        insights: [],
        recommendedChartType: determineChartType(data)
    };

    analysis.mean = analysis.sum / analysis.count;

    const sortedValues = [...values].sort((a, b) => a - b);
    analysis.median = sortedValues.length % 2 === 0
        ? (sortedValues[sortedValues.length / 2 - 1] + sortedValues[sortedValues.length / 2]) / 2
        : sortedValues[Math.floor(sortedValues.length / 2)];

    // Trend analysis
    if (values.length > 2) {
        const firstHalf = values.slice(0, Math.floor(values.length / 2));
        const secondHalf = values.slice(Math.floor(values.length / 2));
        const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
        const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

        if (secondAvg > firstAvg * 1.1) {
            analysis.trend = 'increasing';
        } else if (secondAvg < firstAvg * 0.9) {
            analysis.trend = 'decreasing';
        }
    }

    // Generate insights
    analysis.insights = generateInsights(analysis, data);

    return analysis;
}

function generateInsights(analysis, data) {
    const insights = [];

    if (analysis.trend === 'increasing') {
        insights.push(`📈 Data shows an upward trend with ${((analysis.max - analysis.min) / analysis.min * 100).toFixed(1)}% growth range`);
    } else if (analysis.trend === 'decreasing') {
        insights.push(`📉 Data shows a downward trend with ${((analysis.min - analysis.max) / analysis.max * 100).toFixed(1)}% decline range`);
    }

    if (analysis.max > analysis.mean * 2) {
        insights.push(`⚡ Highest value (${analysis.max}) is significantly above average (${analysis.mean.toFixed(1)})`);
    }

    if (analysis.count > 10) {
        insights.push(`📊 Large dataset with ${analysis.count} data points provides robust analysis`);
    }

    const range = analysis.max - analysis.min;
    const coefficient = range / analysis.mean;
    if (coefficient > 1) {
        insights.push(`📏 High variability detected - data spans a wide range of values`);
    } else if (coefficient < 0.3) {
        insights.push(`🎯 Low variability - data points are relatively consistent`);
    }

    return insights;
}

function getColorPalette(scheme) {
    const palettes = {
        default: ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'],
        professional: ['#1e40af', '#059669', '#dc2626', '#d97706', '#7c3aed'],
        vibrant: ['#ec4899', '#06b6d4', '#84cc16', '#f97316', '#8b5cf6'],
        minimal: ['#6b7280', '#374151', '#9ca3af', '#d1d5db', '#f3f4f6']
    };
    return palettes[scheme] || palettes.default;
}

function createChartPreview(data) {
    if (currentChart) {
        // Clean up resize observer
        if (currentChart.resizeObserver) {
            currentChart.resizeObserver.disconnect();
        }

        // Clear resize timeout
        if (currentChart.resizeTimeout) {
            clearTimeout(currentChart.resizeTimeout);
        }

        currentChart.destroy();
        currentChart = null;
    }

    // Use advanced data analysis engine
    if (dataAnalysisEngine) {
        const metadata = {
            title: document.title,
            description: 'User data input',
            source: 'manual_input'
        };
        analysisResults = dataAnalysisEngine.analyzeDataset(data, metadata);
    } else {
        // Fallback to basic analysis
        analysisResults = analyzeData(data);
    }

    // Clear previous content
    chartPreview.innerHTML = '';

    // Add enhanced analysis summary
    if (analysisResults) {
        const analysisDiv = document.createElement('div');
        analysisDiv.className = 'analysis-summary';

        if (analysisResults.basic) {
            // Advanced analysis results
            const basic = analysisResults.basic;
            const insights = analysisResults.insights || [];
            const recommendations = analysisResults.recommendations || [];

            analysisDiv.innerHTML = `
                <h4>🧠 AI-Powered Analysis</h4>
                <div class="analysis-stats">
                    <span>Count: ${basic.count}</span>
                    <span>Average: ${basic.mean.toFixed(1)}</span>
                    <span>Range: ${basic.min} - ${basic.max}</span>
                    <span>Std Dev: ${basic.standardDeviation.toFixed(2)}</span>
                </div>
                ${insights.length > 0 ? `
                    <div class="insights">
                        <h5>💡 Key Insights</h5>
                        ${insights.map(insight => `
                            <div class="insight ${insight.actionable ? 'actionable' : ''}">
                                ${insight.icon} ${insight.message}
                                ${insight.confidence ? `<span class="confidence">${(insight.confidence * 100).toFixed(0)}% confidence</span>` : ''}
                            </div>
                        `).join('')}
                    </div>
                ` : ''}
                ${recommendations.length > 0 ? `
                    <div class="recommendations">
                        <h5>🎯 Recommendations</h5>
                        ${recommendations.map(rec => `
                            <div class="recommendation priority-${rec.priority}">
                                ${rec.message}
                            </div>
                        `).join('')}
                    </div>
                ` : ''}
            `;
        } else {
            // Basic analysis fallback
            analysisDiv.innerHTML = `
                <h4>📊 Data Analysis</h4>
                <div class="analysis-stats">
                    <span>Count: ${analysisResults.count}</span>
                    <span>Average: ${analysisResults.mean.toFixed(1)}</span>
                    <span>Range: ${analysisResults.min} - ${analysisResults.max}</span>
                    <span>Trend: ${analysisResults.trend}</span>
                </div>
                ${analysisResults.insights && analysisResults.insights.length > 0 ? `
                    <div class="insights">
                        ${analysisResults.insights.map(insight => `<div class="insight">${insight}</div>`).join('')}
                    </div>
                ` : ''}
            `;
        }

        chartPreview.appendChild(analysisDiv);
    }

    // Create canvas container with proper constraints
    const canvasContainer = document.createElement('div');
    canvasContainer.className = 'chart-canvas-container';

    const ctx = document.createElement('canvas');

    // Set explicit canvas dimensions to prevent expansion
    ctx.width = 400;
    ctx.height = 300;
    ctx.style.maxWidth = '100%';
    ctx.style.maxHeight = '100%';
    ctx.style.width = 'auto';
    ctx.style.height = 'auto';

    canvasContainer.appendChild(ctx);
    chartPreview.appendChild(canvasContainer);

    // Use AI-suggested chart type if available
    let chartType = 'bar';
    if (analysisResults && analysisResults.visualizationSuggestions && analysisResults.visualizationSuggestions.length > 0) {
        chartType = analysisResults.visualizationSuggestions[0].type;
    } else if (analysisResults && analysisResults.recommendedChartType) {
        chartType = analysisResults.recommendedChartType;
    } else {
        chartType = determineChartType(data);
    }

    currentChart = new Chart(ctx, {
        type: chartType,
        data: {
            ...data,
            datasets: data.datasets.map(dataset => ({
                ...dataset,
                backgroundColor: getColorPalette(colorSchemeSelect.value),
                borderColor: getColorPalette(colorSchemeSelect.value)[0],
                borderWidth: 2
            }))
        },
        options: {
            responsive: true,
            maintainAspectRatio: true, // Maintain aspect ratio to prevent height explosion
            aspectRatio: 2, // Width:Height ratio (2:1 for reasonable proportions)
            resizeDelay: 0, // Immediate resize response
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        boxWidth: 12,
                        padding: 10
                    }
                },
                tooltip: {
                    callbacks: {
                        afterLabel: function(context) {
                            if (analysisResults && analysisResults.basic) {
                                const percentage = ((context.parsed.y / analysisResults.basic.sum) * 100).toFixed(1);
                                return `${percentage}% of total`;
                            }
                            return '';
                        }
                    }
                }
            },
            layout: {
                padding: {
                    top: 10,
                    bottom: 10,
                    left: 10,
                    right: 10
                }
            },
            scales: chartType !== 'pie' && chartType !== 'doughnut' ? {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0,0,0,0.1)'
                    },
                    ticks: {
                        maxTicksLimit: 8, // Limit number of ticks to prevent overcrowding
                        callback: function(value) {
                            // Format large numbers
                            if (value >= 1000000) {
                                return (value / 1000000).toFixed(1) + 'M';
                            } else if (value >= 1000) {
                                return (value / 1000).toFixed(1) + 'K';
                            }
                            return value;
                        }
                    }
                },
                x: {
                    grid: {
                        color: 'rgba(0,0,0,0.1)'
                    },
                    ticks: {
                        maxRotation: 45, // Prevent label overlap
                        minRotation: 0
                    }
                }
            } : {},
            // Animation settings to prevent layout issues during rendering
            animation: {
                duration: 300, // Shorter animation
                easing: 'easeOutQuart'
            },
            // Interaction settings
            interaction: {
                intersect: false,
                mode: 'index'
            }
        }
    });

    // Add resize observer to handle container changes
    if (window.ResizeObserver && canvasContainer) {
        const resizeObserver = new ResizeObserver(entries => {
            if (currentChart) {
                // Debounce resize to prevent excessive updates
                clearTimeout(currentChart.resizeTimeout);
                currentChart.resizeTimeout = setTimeout(() => {
                    try {
                        currentChart.resize();
                    } catch (error) {
                        console.warn('Chart resize error:', error);
                    }
                }, 100);
            }
        });

        resizeObserver.observe(canvasContainer);

        // Store observer reference for cleanup
        if (currentChart) {
            currentChart.resizeObserver = resizeObserver;
        }
    }

    console.log('Chart created successfully with type:', chartType);
}

function determineChartType(data) {
    if (!data || !data.datasets || !data.datasets[0]) {
        return 'bar';
    }

    const dataLength = data.datasets[0].data.length;
    const values = data.datasets[0].data;

    // Enhanced chart type determination
    if (dataLength <= 5) {
        return 'doughnut'; // Better than pie for small datasets
    } else if (dataLength <= 10) {
        return 'bar';
    } else if (dataLength > 20) {
        return 'line'; // Better for time series or large datasets
    } else {
        // Check if data looks like time series
        const labels = data.labels || [];
        const hasTimePattern = labels.some(label =>
            /\d{4}|\d{1,2}\/\d{1,2}|\d{1,2}-\d{1,2}|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec/i.test(label)
        );

        return hasTimePattern ? 'line' : 'bar';
    }
}

// Generate infographic
generateBtn.addEventListener('click', async () => {
    // Get API key from input or stored config
    let apiKey = '';
    if (apiKeyInput && apiKeyInput.value) {
        apiKey = apiKeyInput.value.trim();
        // Store the API key if user wants to remember it
        if (configManager && configManager.get('security.rememberApiKey', false)) {
            storeApiKey(apiKey);
        }
    } else if (configManager) {
        // Try to get stored API key
        apiKey = getStoredApiKey();
    }

    console.log('API Key check:', {
        hasInput: !!(apiKeyInput && apiKeyInput.value),
        inputLength: apiKeyInput?.value?.length || 0,
        hasStored: !!getStoredApiKey(),
        finalKeyLength: apiKey.length,
        startsWithSk: apiKey.startsWith('sk-')
    });

    // Comprehensive validation
    if (validationSystem) {
        const validations = {
            apiKey: { type: 'apiKey', value: apiKey },
        };

        // Add input validation based on active tab
        const activeTab = document.querySelector('.tab-btn.active').dataset.tab;
        let input = '';
        if (activeTab === 'data') {
            input = dataInput && typeof dataInput.value === 'string' ? dataInput.value.trim() : '';
            console.log('Data input for validation:', { length: input.length, preview: input.substring(0, 50) });

            // Try to determine if it's CSV or JSON for better validation
            if (input.startsWith('{') || input.startsWith('[')) {
                validations.input = { type: 'jsonData', value: input };
            } else {
                validations.input = { type: 'csvData', value: input };
            }
        } else {
            input = articleInput && typeof articleInput.value === 'string' ? articleInput.value.trim() : '';
            validations.input = { type: 'textInput', value: input };
        }

        const batchValidation = validationSystem.validateBatch(validations);

        if (!batchValidation.isValid) {
            const errors = batchValidation.summary.errors;
            console.error('Validation failed:', batchValidation);
            showError(errors[0] || 'Please fix the validation errors and try again');

            // Show all errors
            errors.forEach((error, index) => {
                if (index > 0) {
                    setTimeout(() => showError(error), index * 2000);
                }
            });

            return;
        } else {
            console.log('Validation passed:', batchValidation);
        }

        // Show warnings if any
        if (batchValidation.summary.warnings.length > 0) {
            batchValidation.summary.warnings.forEach(warning => {
                showNotification(warning, 'warning');
            });
        }

        // Show suggestions if any
        if (batchValidation.summary.suggestions.length > 0) {
            batchValidation.summary.suggestions.forEach(suggestion => {
                showNotification(`💡 ${suggestion}`, 'info');
            });
        }
    } else {
        // Fallback validation
        if (!apiKey) {
            showError('Please enter your OpenAI API key');
            return;
        }

        if (!apiKey.startsWith('sk-')) {
            showError('Invalid API key format. OpenAI API keys start with "sk-"');
            return;
        }
    }

    setLoadingState(true, 'Analyzing your input...');

    try {
        const activeTab = document.querySelector('.tab-btn.active').dataset.tab;
        let input = '';
        if (activeTab === 'data') {
            input = dataInput && typeof dataInput.value === 'string' ? dataInput.value : '';
        } else {
            input = articleInput && typeof articleInput.value === 'string' ? articleInput.value : '';
        }

        if (!input || typeof input.trim !== 'function' || !input.trim()) {
            throw new Error('Please enter some data or text');
        }

        // Detect and suggest template
        setLoadingState(true, 'Selecting optimal template...');
        const selectedTemplateKey = templateSelect.value;
        if (selectedTemplateKey === 'auto') {
            currentTemplate = detectTemplate(input, activeTab);
        } else {
            currentTemplate = CONFIG.TEMPLATES[selectedTemplateKey] || CONFIG.TEMPLATES.business;
        }

        // Generate enhanced prompt with length validation
        setLoadingState(true, 'Crafting optimized AI prompt...');
        const prompt = generateEnhancedPrompt(input, activeTab, analysisResults);

        // Validate prompt length
        const validation = validatePromptLength(prompt);
        if (!validation.isValid) {
            console.warn(`Prompt length warning: ${validation.length} characters (limit: ${PROMPT_LIMITS.MAX_LENGTH})`);
        }

        // Generate infographic with retry logic
        setLoadingState(true, 'Generating professional-quality infographic...');
        const infographic = await generateInfographicWithRetry(prompt, apiKey);

        // Add quality feedback
        const qualityScore = assessInfographicQuality(analysisResults, currentTemplate);

        displayInfographic(infographic, qualityScore);
        enableActionButtons();
        showSuccess(`✨ Professional infographic generated successfully! Quality Score: ${qualityScore.overall}/10`);

    } catch (error) {
        console.error('Generation error:', error);
        showError(error.message || 'Failed to generate infographic. Please try again.');
    } finally {
        setLoadingState(false);
    }
});

// Intelligent prompt optimization system with quality preservation
const PROMPT_LIMITS = {
    MAX_LENGTH: 3800, // Safe limit below DALL-E 3's 4000 character limit
    CRITICAL_SECTIONS: ['template', 'data', 'colors', 'format'],
    COMPRESSION_LEVELS: {
        MINIMAL: 0.9,   // 10% reduction
        MODERATE: 0.7,  // 30% reduction
        AGGRESSIVE: 0.5 // 50% reduction
    }
};

// Professional-grade prompt generation with intelligent compression
function generateEnhancedPrompt(input, type, analysis) {
    const colorScheme = colorSchemeSelect.value;
    const layoutStyle = layoutStyleSelect.value;
    const template = currentTemplate || CONFIG.TEMPLATES.business;

    // Generate initial comprehensive prompt
    const fullPrompt = buildComprehensivePrompt(input, type, analysis, template, colorScheme, layoutStyle);

    // Check length and optimize if needed
    if (fullPrompt.length <= PROMPT_LIMITS.MAX_LENGTH) {
        console.log(`Prompt length: ${fullPrompt.length} characters (within limit)`);
        return fullPrompt;
    }

    console.log(`Prompt too long: ${fullPrompt.length} characters. Optimizing...`);

    // Apply intelligent compression
    const optimizedPrompt = optimizePromptLength(fullPrompt, input, type, analysis, template, colorScheme, layoutStyle);

    console.log(`Optimized prompt length: ${optimizedPrompt.length} characters`);
    return optimizedPrompt;
}

// Build comprehensive prompt (before optimization)
function buildComprehensivePrompt(input, type, analysis, template, colorScheme, layoutStyle) {
    // Condensed quality foundation (maintains core standards)
    const qualityCore = `Expert infographic AI: Create stunning, professional-quality infographics with perfect accuracy, flawless alignment, coherent flow, and publication-ready polish. Agency-level design excellence required.`;

    // Generate concise data insights
    let dataContext = '';
    if (analysis && analysis.insights && analysis.insights.length > 0) {
        const topInsights = analysis.insights.slice(0, 2).map(insight => insight.message || insight).join('; ');
        dataContext = ` Key insights: ${topInsights}.`;

        if (analysis.basic) {
            dataContext += ` Metrics: ${analysis.basic.count} items, avg ${analysis.basic.mean.toFixed(0)}, trend ${analysis.statistical?.trend?.slope > 0 ? 'up' : analysis.statistical?.trend?.slope < 0 ? 'down' : 'stable'}.`;
        }
    }

    let specificPrompt = '';

    if (type === 'data') {
        const chartType = analysis ? analysis.recommendedChartType : 'bar';
        specificPrompt = `

Create ${template.name} with data: ${input}${dataContext}

DESIGN: ${chartType} charts, ${template.prompt}, ${colorScheme} colors (${template.colors.join(', ')}), ${layoutStyle} layout, ${template.typography} fonts.

ELEMENTS: Compelling title, accurate data labels, trend arrows, key metrics boxes, professional icons, legend, grid alignment, high contrast.

QUALITY: Publication-ready, perfect alignment, balanced spacing, consistent styling, error-free text, logical flow.

FORMAT: Vertical 1024x1792px infographic, optimized for digital/print.`;
    } else {
        specificPrompt = `

Create ${template.name} from content: ${input}

STRATEGY: Extract 3-5 key points, compelling narrative, highlight insights, data-driven story.

DESIGN: ${template.prompt}, ${colorScheme} colors (${template.colors.join(', ')}), ${layoutStyle} layout, clear sections.

ELEMENTS: Attention-grabbing headline, key sections with visuals, statistics, professional icons, visual hierarchy, branding.

QUALITY: Magazine-standard, perfect typography, balanced composition, consistent language, error-free, accessible contrast.

FORMAT: Vertical 1024x1792px with professional grid.`;
    }

    return qualityCore + specificPrompt;
}

// Intelligent prompt length optimization
function optimizePromptLength(fullPrompt, input, type, analysis, template, colorScheme, layoutStyle) {
    // If still too long after initial compression, apply aggressive optimization
    if (fullPrompt.length > PROMPT_LIMITS.MAX_LENGTH) {
        return buildOptimizedPrompt(input, type, analysis, template, colorScheme, layoutStyle);
    }
    return fullPrompt;
}

// Build highly optimized prompt for extreme cases
function buildOptimizedPrompt(input, type, analysis, template, colorScheme, layoutStyle) {
    // Ultra-condensed quality core
    const core = `Expert AI: Create professional ${template.name.toLowerCase()} infographic. Perfect accuracy, flawless design, agency-quality.`;

    // Essential data context
    let context = '';
    if (analysis && analysis.basic) {
        context = ` ${analysis.basic.count} items, trend ${analysis.statistical?.trend?.slope > 0 ? 'up' : 'stable'}.`;
    }

    let prompt = '';
    if (type === 'data') {
        const chartType = analysis ? analysis.recommendedChartType : 'bar';
        prompt = `${core}

Data: ${input}${context}

Style: ${chartType} charts, ${template.style} design, colors ${template.colors.slice(0,2).join(',')}, ${layoutStyle} layout.

Must have: Clear title, accurate labels, trend indicators, key metrics, professional icons, perfect alignment.

Format: 1024x1792px vertical, publication-ready.`;
    } else {
        prompt = `${core}

Content: ${input}

Style: ${template.style} design, colors ${template.colors.slice(0,2).join(',')}, extract 3-5 key points.

Must have: Compelling headline, key sections, statistics, professional visuals, clear hierarchy.

Format: 1024x1792px vertical, magazine-quality.`;
    }

    return prompt;
}

// Model Selection and Configuration Functions
function getSelectedModel() {
    // Get from UI first, then config, then default
    if (modelSelect && modelSelect.value) {
        return modelSelect.value;
    }

    if (configManager) {
        return configManager.get('api.openai.selectedModel', 'dall-e-3');
    }

    return 'dall-e-3'; // Default fallback
}

function buildModelRequestBody(modelKey, modelConfig, prompt) {
    const baseBody = {
        model: modelKey,
        prompt: prompt,
        n: 1
    };

    // Validate and get appropriate size for the model
    const validatedSize = getValidatedSize(modelKey, modelConfig);

    // Add model-specific parameters
    if (modelKey === 'dall-e-3') {
        return {
            ...baseBody,
            size: validatedSize,
            quality: modelConfig.defaultParams.quality,
            style: modelConfig.defaultParams.style
            // Note: response_format removed - not supported by OpenAI Images API
        };
    } else if (modelKey === 'gpt-image-1') {
        return {
            ...baseBody,
            size: validatedSize,
            quality: modelConfig.defaultParams.quality,
            background: modelConfig.defaultParams.background
            // Note: response_format removed - not supported by OpenAI Images API
        };
    }

    return baseBody;
}

function getValidatedSize(modelKey, modelConfig) {
    const requestedSize = modelConfig.defaultParams.size;
    const supportedSizes = modelConfig.supportedSizes;

    // Check if requested size is supported
    if (supportedSizes.includes(requestedSize)) {
        console.log(`Using requested size: ${requestedSize} for model: ${modelKey}`);
        return requestedSize;
    }

    // Find best alternative size (prefer vertical formats for infographics)
    const verticalSizes = supportedSizes.filter(size => {
        const [width, height] = size.split('x').map(Number);
        return height > width;
    });

    const squareSizes = supportedSizes.filter(size => {
        const [width, height] = size.split('x').map(Number);
        return width === height;
    });

    const horizontalSizes = supportedSizes.filter(size => {
        const [width, height] = size.split('x').map(Number);
        return width > height;
    });

    // Priority: vertical > square > horizontal > auto
    let fallbackSize;
    if (verticalSizes.length > 0) {
        fallbackSize = verticalSizes[0];
    } else if (squareSizes.length > 0) {
        fallbackSize = squareSizes[0];
    } else if (horizontalSizes.length > 0) {
        fallbackSize = horizontalSizes[0];
    } else if (supportedSizes.includes('auto')) {
        fallbackSize = 'auto';
    } else {
        fallbackSize = supportedSizes[0]; // Use first available
    }

    console.warn(`Size ${requestedSize} not supported for ${modelKey}. Using fallback: ${fallbackSize}`);

    // Show user notification about size adjustment
    if (typeof showNotification === 'function') {
        showNotification(`📐 Adjusted image size to ${fallbackSize} for ${modelConfig.name} compatibility`, 'info');
    }

    return fallbackSize;
}

function getModelCapabilities(modelKey) {
    const modelConfig = CONFIG.MODELS[modelKey];
    if (!modelConfig) return null;

    return {
        name: modelConfig.name,
        features: modelConfig.features,
        supportedSizes: modelConfig.supportedSizes,
        supportedQualities: modelConfig.supportedQualities,
        timeout: modelConfig.timeout
    };
}

// Prompt validation and testing utilities
function validatePromptLength(prompt) {
    const length = prompt.length;
    const status = {
        length: length,
        isValid: length <= PROMPT_LIMITS.MAX_LENGTH,
        compressionNeeded: length > PROMPT_LIMITS.MAX_LENGTH,
        compressionLevel: length > PROMPT_LIMITS.MAX_LENGTH * 1.5 ? 'AGGRESSIVE' :
                         length > PROMPT_LIMITS.MAX_LENGTH * 1.2 ? 'MODERATE' : 'MINIMAL'
    };

    console.log(`Prompt validation:`, status);
    return status;
}

// Test prompt generation with different inputs
function testPromptGeneration() {
    const testCases = [
        {
            input: 'Sales,1000\nMarketing,750\nSupport,500',
            type: 'data',
            analysis: { insights: ['Sales leading'], basic: { count: 3, mean: 750 } }
        },
        {
            input: 'Our company achieved 25% growth this year with improved customer satisfaction.',
            type: 'article',
            analysis: null
        }
    ];

    testCases.forEach((testCase, index) => {
        console.log(`\n--- Test Case ${index + 1} ---`);
        const prompt = generateEnhancedPrompt(testCase.input, testCase.type, testCase.analysis);
        validatePromptLength(prompt);
        console.log('Generated prompt preview:', prompt.substring(0, 200) + '...');
    });
}

// Template detection based on content analysis
function detectTemplate(input, type) {
    const lowerInput = input.toLowerCase();

    // Keywords for different templates
    const keywords = {
        financial: ['revenue', 'profit', 'cost', 'budget', 'financial', 'money', 'sales', 'roi', 'investment'],
        marketing: ['campaign', 'engagement', 'conversion', 'social', 'brand', 'audience', 'reach', 'clicks'],
        healthcare: ['patient', 'medical', 'health', 'treatment', 'diagnosis', 'clinical', 'hospital'],
        business: ['performance', 'growth', 'strategy', 'operations', 'productivity', 'efficiency']
    };

    let maxScore = 0;
    let selectedTemplate = 'business';

    for (const [templateName, templateKeywords] of Object.entries(keywords)) {
        const score = templateKeywords.reduce((acc, keyword) => {
            return acc + (lowerInput.includes(keyword) ? 1 : 0);
        }, 0);

        if (score > maxScore) {
            maxScore = score;
            selectedTemplate = templateName;
        }
    }

    return CONFIG.TEMPLATES[selectedTemplate];
}

// Enhanced OpenAI integration with retry logic and better error handling
async function generateInfographicWithRetry(prompt, apiKey, retryCount = 0) {
    try {
        return await generateInfographicWithOpenAI(prompt, apiKey);
    } catch (error) {
        console.log(`Generation attempt ${retryCount + 1} failed:`, error.message);

        // Check for non-retryable errors (GPT-Image-1 access issues)
        if (isNonRetryableError(error)) {
            console.log('Non-retryable error detected, stopping retries');

            // Attempt automatic fallback to DALL-E 3 if using GPT-Image-1
            const selectedModel = getSelectedModel();
            if (selectedModel === 'gpt-image-1' && retryCount === 0) {
                console.log('Attempting automatic fallback to DALL-E 3...');
                return await attemptFallbackToDallE3(prompt, apiKey, error);
            }

            throw error;
        }

        // Retry for transient errors
        if (retryCount < CONFIG.MAX_RETRIES) {
            const delay = CONFIG.RETRY_DELAY * (retryCount + 1);
            console.log(`Retrying in ${delay}ms... (attempt ${retryCount + 1}/${CONFIG.MAX_RETRIES})`);
            await sleep(delay);
            return generateInfographicWithRetry(prompt, apiKey, retryCount + 1);
        }

        console.error('Max retries exceeded, giving up');
        throw error;
    }
}

async function generateInfographicWithOpenAI(prompt, apiKey) {
    // Validate prompt length
    if (prompt.length > 4000) {
        throw new Error('Prompt is too long. Please provide shorter input.');
    }

    // Get selected model from UI or config
    const selectedModel = getSelectedModel();
    const modelConfig = CONFIG.MODELS[selectedModel];

    if (!modelConfig) {
        throw new Error(`Unsupported model: ${selectedModel}`);
    }

    console.log(`Using model: ${selectedModel} (${modelConfig.name})`);

    // Build request body based on model
    const requestBody = buildModelRequestBody(selectedModel, modelConfig, prompt);

    // Log request details for debugging
    console.log('API Request Details:', {
        model: selectedModel,
        size: requestBody.size,
        quality: requestBody.quality,
        endpoint: modelConfig.endpoint,
        note: 'API will return default response format (URL or base64 depending on model)'
    });

    const response = await fetch(`${CONFIG.OPENAI_API_URL}${modelConfig.endpoint}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
            'User-Agent': 'InfoCanvas-AI/1.0'
        },
        body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMessage = getOpenAIErrorMessage(response.status, errorData);
        throw new Error(errorMessage);
    }

    const data = await response.json();

    // Enhanced response logging for debugging
    console.log('OpenAI API Response Status:', response.status);
    console.log('OpenAI API Response Data:', JSON.stringify(data, null, 2));

    // Log response format for debugging
    if (data.data && data.data[0]) {
        const responseFormat = data.data[0].url ? 'URL' : data.data[0].b64_json ? 'Base64' : 'Unknown';
        console.log('Response format detected:', responseFormat);
        console.log('Model used:', selectedModel);
        console.log('Note: Format determined by API default behavior, not explicitly requested');
    }

    // Check for GPT-Image-1 specific access issues
    if (selectedModel === 'gpt-image-1' && data.error) {
        console.error('GPT-Image-1 Access Error:', data.error);
        throw new Error(`GPT-Image-1 Access Error: ${data.error.message || 'Model not accessible with current API key'}`);
    }

    // Validate response structure
    if (!data.data || !Array.isArray(data.data) || data.data.length === 0) {
        console.error('Invalid response structure:', data);

        // Check if this is a GPT-Image-1 access issue
        if (selectedModel === 'gpt-image-1') {
            throw new Error('GPT-Image-1 model access required. Please ensure your API key has access to this model or switch to DALL-E 3.');
        }

        throw new Error(`Invalid response from OpenAI API: ${JSON.stringify(data)}`);
    }

    const imageData = data.data[0];
    if (!imageData) {
        console.error('Missing image data in response:', data);
        throw new Error('No image data in API response');
    }

    // Handle both URL and base64 response formats (API determines format automatically)
    if (imageData.url) {
        // URL format: typically from DALL-E 3
        console.log('✅ Successfully received image URL:', imageData.url);
        console.log('Response format: URL (API default for this model/request)');
        return imageData.url;
    } else if (imageData.b64_json) {
        // Base64 format: typically from GPT-Image-1 or when API chooses this format
        console.log('✅ Successfully received base64 image data');
        console.log('Response format: base64 (API default for this model/request)');
        console.log('Base64 data length:', imageData.b64_json.length);

        // Convert base64 to data URL with automatic format detection
        const detectedFormat = detectImageFormat(imageData.b64_json);
        const dataUrl = convertBase64ToDataUrl(imageData.b64_json, detectedFormat);
        console.log('✅ Converted to data URL:', dataUrl.substring(0, 100) + '...');
        console.log('Detected image format:', detectedFormat);
        return dataUrl;
    } else {
        console.error('Missing both URL and base64 data in response:', imageData);
        throw new Error('No image URL or base64 data in API response');
    }
}

// Base64 image handling functions
function convertBase64ToDataUrl(base64Data, mimeType = 'image/png') {
    // Ensure the base64 data doesn't already have a data URL prefix
    const cleanBase64 = base64Data.replace(/^data:image\/[a-z]+;base64,/, '');

    // Create data URL
    const dataUrl = `data:${mimeType};base64,${cleanBase64}`;

    console.log('Base64 conversion:', {
        originalLength: base64Data.length,
        cleanedLength: cleanBase64.length,
        mimeType: mimeType,
        dataUrlLength: dataUrl.length
    });

    return dataUrl;
}

function detectImageFormat(base64Data) {
    // Detect image format from base64 header
    const header = base64Data.substring(0, 20);

    if (header.startsWith('iVBORw0KGgo')) {
        return 'image/png';
    } else if (header.startsWith('/9j/')) {
        return 'image/jpeg';
    } else if (header.startsWith('UklGR')) {
        return 'image/webp';
    } else if (header.startsWith('R0lGOD')) {
        return 'image/gif';
    }

    // Default to PNG if format cannot be detected
    console.warn('Could not detect image format from base64 header, defaulting to PNG');
    return 'image/png';
}

// Error classification for retry logic
function isNonRetryableError(error) {
    const errorMessage = error.message.toLowerCase();

    // GPT-Image-1 access issues (don't retry)
    if (errorMessage.includes('gpt-image-1 access') ||
        errorMessage.includes('model access required') ||
        errorMessage.includes('organization verification') ||
        errorMessage.includes('model not accessible')) {
        return true;
    }

    // API key issues (don't retry)
    if (errorMessage.includes('invalid api key') ||
        errorMessage.includes('unauthorized') ||
        errorMessage.includes('authentication')) {
        return true;
    }

    // Content policy violations (don't retry)
    if (errorMessage.includes('content policy') ||
        errorMessage.includes('safety') ||
        errorMessage.includes('violation')) {
        return true;
    }

    // Billing issues (don't retry)
    if (errorMessage.includes('billing') ||
        errorMessage.includes('quota') ||
        errorMessage.includes('limit reached')) {
        return true;
    }

    return false; // Retryable error
}

// Automatic fallback to DALL-E 3 when GPT-Image-1 is not accessible
async function attemptFallbackToDallE3(prompt, apiKey, originalError) {
    try {
        console.log('🔄 Attempting automatic fallback to DALL-E 3...');

        // Temporarily switch to DALL-E 3
        const originalModel = getSelectedModel();
        if (configManager) {
            configManager.set('api.openai.selectedModel', 'dall-e-3');
        }

        // Update UI to reflect the change
        if (modelSelect) {
            modelSelect.value = 'dall-e-3';
            updateModelIndicator('dall-e-3');
        }

        // Show user notification about fallback
        showNotification('⚠️ GPT-Image-1 not accessible. Automatically switched to DALL-E 3.', 'warning');

        // Generate with DALL-E 3
        const result = await generateInfographicWithOpenAI(prompt, apiKey);

        console.log('✅ Fallback to DALL-E 3 successful');
        showNotification('✅ Infographic generated successfully with DALL-E 3', 'success');

        return result;

    } catch (fallbackError) {
        console.error('Fallback to DALL-E 3 also failed:', fallbackError);

        // Restore original model selection
        if (configManager) {
            configManager.set('api.openai.selectedModel', 'gpt-image-1');
        }
        if (modelSelect) {
            modelSelect.value = 'gpt-image-1';
            updateModelIndicator('gpt-image-1');
        }

        // Throw enhanced error with both failures
        throw new Error(`GPT-Image-1 access failed: ${originalError.message}. DALL-E 3 fallback also failed: ${fallbackError.message}`);
    }
}

// Enhanced error handling for OpenAI API with model-specific support
function getOpenAIErrorMessage(status, errorData) {
    const errorCode = errorData.error?.code;
    const errorMessage = errorData.error?.message;
    const selectedModel = getSelectedModel();

    switch (status) {
        case 400:
            if (errorCode === 'billing_hard_limit_reached') {
                return 'Your OpenAI account has reached its billing limit. Please check your account settings.';
            }
            if (errorMessage && errorMessage.includes('model') && selectedModel === 'gpt-image-1') {
                return 'GPT-Image-1 model access required. Please ensure your API key has access to this model or switch to DALL-E 3.';
            }
            if (errorMessage && errorMessage.includes('content_policy')) {
                return 'Content policy violation. Please modify your input and try again.';
            }
            if (errorMessage && selectedModel === 'gpt-image-1' &&
                (errorMessage.includes('not found') || errorMessage.includes('does not exist'))) {
                return 'GPT-Image-1 model not available. This model may require special access or organization verification. Please use DALL-E 3 instead.';
            }
            return errorMessage || 'Invalid request. Please check your input and try again.';
        case 401:
            return 'Invalid API key. Please check your OpenAI API key and try again.';
        case 403:
            if (selectedModel === 'gpt-image-1') {
                return 'GPT-Image-1 requires API Organization Verification. Please complete verification in your OpenAI console or switch to DALL-E 3.';
            }
            return 'Access forbidden. Your API key may not have the required permissions.';
        case 404:
            if (selectedModel === 'gpt-image-1') {
                return 'GPT-Image-1 model not found. This model may not be available yet or requires special access. Please use DALL-E 3 instead.';
            }
            return 'API endpoint not found. Please try again or contact support.';
        case 429:
            return 'Rate limit exceeded. Please wait a moment and try again.';
        case 500:
        case 502:
        case 503:
            return 'OpenAI service is temporarily unavailable. Please try again in a few moments.';
        default:
            if (selectedModel === 'gpt-image-1' && status >= 400) {
                return `GPT-Image-1 access error (${status}): ${errorMessage || 'Model may not be accessible with current API key'}. Consider switching to DALL-E 3.`;
            }
            return errorMessage || `OpenAI API error (${status}). Please try again.`;
    }
}

// Utility function for delays
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function displayInfographic(imageUrl, qualityScore = null) {
    const qualityBadge = qualityScore ? `
        <div class="quality-score">
            <span class="quality-badge quality-${getQualityLevel(qualityScore.overall)}">
                ✨ Quality: ${qualityScore.overall}/10
            </span>
            <div class="quality-details">
                <small>Design: ${qualityScore.design}/10 | Content: ${qualityScore.content}/10 | Technical: ${qualityScore.technical}/10</small>
            </div>
        </div>
    ` : '';

    previewContainer.innerHTML = `
        <div class="infographic-container">
            <img src="${imageUrl}" alt="Professional Generated Infographic" style="max-width: 100%; height: auto; border-radius: 8px; box-shadow: 0 8px 24px rgba(0,0,0,0.15);">
            <div class="infographic-info">
                <div class="template-info">
                    <span class="template-badge">${currentTemplate ? currentTemplate.name : 'Custom'}</span>
                    <span class="generation-time">${new Date().toLocaleTimeString()}</span>
                </div>
                ${qualityBadge}
                <div class="infographic-specs">
                    <small>Format: 1024×1792px | Quality: HD | Style: Professional</small>
                </div>
            </div>
        </div>
    `;
    generatedInfographic = imageUrl;

    // Save to history with quality score
    if (configManager && qualityScore) {
        saveToHistory('recentExports', {
            id: Date.now(),
            template: currentTemplate?.name || 'Custom',
            quality: qualityScore.overall,
            timestamp: Date.now()
        });
    }
}

function enableActionButtons() {
    downloadBtn.disabled = false;
    exportBtn.disabled = false;
    editBtn.disabled = false;
    shareBtn.disabled = false;
}

// Enhanced UI state management
function setLoadingState(isLoading, message = 'Processing...') {
    if (isLoading) {
        loadingState.style.display = 'flex';
        loadingState.querySelector('p').textContent = message;
        generateBtn.disabled = true;
        downloadBtn.disabled = true;
        exportBtn.disabled = true;
        editBtn.disabled = true;
        shareBtn.disabled = true;
    } else {
        loadingState.style.display = 'none';
        generateBtn.disabled = false;
    }
}

// Enhanced notification system
function showError(message) {
    showNotification(message, 'error');
}

function showSuccess(message) {
    showNotification(message, 'success');
}



// Enhanced action button handlers
downloadBtn.addEventListener('click', async () => {
    if (!generatedInfographic) {
        showError('No infographic to download');
        return;
    }

    try {
        setLoadingState(true, 'Preparing download...');

        // Fetch the image and create a blob
        const response = await fetch(generatedInfographic);
        const blob = await response.blob();

        // Create download link
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `infographic-${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        showSuccess('Infographic downloaded successfully!');
    } catch (error) {
        console.error('Download error:', error);
        showError('Failed to download infographic. Please try again.');
    } finally {
        setLoadingState(false);
    }
});

// Advanced export options
exportBtn.addEventListener('click', () => {
    if (!generatedInfographic) {
        showError('No infographic to export');
        return;
    }

    showExportModal();
});

editBtn.addEventListener('click', () => {
    if (!generatedInfographic) {
        showError('No infographic to edit');
        return;
    }

    // Show edit options modal
    showEditModal();
});

shareBtn.addEventListener('click', async () => {
    if (!generatedInfographic) {
        showError('No infographic to share');
        return;
    }

    try {
        if (navigator.share) {
            // Use native sharing if available
            await navigator.share({
                title: 'InfoCanvas AI - Generated Infographic',
                text: 'Check out this infographic I created with InfoCanvas AI!',
                url: generatedInfographic
            });
            showSuccess('Shared successfully!');
        } else {
            // Fallback to clipboard
            await navigator.clipboard.writeText(generatedInfographic);
            showSuccess('Image URL copied to clipboard!');
        }
    } catch (error) {
        console.error('Share error:', error);
        showError('Failed to share. URL copied to clipboard instead.');
        try {
            await navigator.clipboard.writeText(generatedInfographic);
        } catch (clipboardError) {
            showError('Failed to copy URL to clipboard');
        }
    }
});

// Edit modal functionality
function showEditModal() {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Edit Options</h3>
                <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
            </div>
            <div class="modal-body">
                <div class="edit-options">
                    <button class="edit-option" onclick="regenerateWithChanges('style')">
                        🎨 Change Style
                    </button>
                    <button class="edit-option" onclick="regenerateWithChanges('colors')">
                        🌈 Change Colors
                    </button>
                    <button class="edit-option" onclick="regenerateWithChanges('layout')">
                        📐 Change Layout
                    </button>
                    <button class="edit-option" onclick="regenerateWithChanges('size')">
                        📏 Change Size
                    </button>
                </div>
                <div class="edit-note">
                    <p>💡 Tip: Each edit will generate a new version using your original data with the selected modifications.</p>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
}

// Regenerate with modifications
async function regenerateWithChanges(changeType) {
    const modal = document.querySelector('.modal-overlay');
    if (modal) modal.remove();

    // Get API key from input or stored config
    let apiKey = '';
    if (apiKeyInput && apiKeyInput.value) {
        apiKey = apiKeyInput.value.trim();
    } else if (configManager) {
        apiKey = getStoredApiKey();
    }

    if (!apiKey) {
        showError('API key required for regeneration');
        return;
    }

    try {
        setLoadingState(true, `Applying ${changeType} changes...`);

        // Get original input
        const activeTab = document.querySelector('.tab-btn.active').dataset.tab;
        let input = '';
        if (activeTab === 'data') {
            input = dataInput.value;
        } else {
            input = articleInput.value;
        }

        // Modify prompt based on change type
        let modifiedPrompt = generateEnhancedPrompt(input, activeTab, analysisResults);

        switch (changeType) {
            case 'style':
                modifiedPrompt += ' Use a completely different visual style and aesthetic approach.';
                break;
            case 'colors':
                const newScheme = colorSchemeSelect.value === 'professional' ? 'vibrant' : 'professional';
                colorSchemeSelect.value = newScheme;
                modifiedPrompt = generateEnhancedPrompt(input, activeTab, analysisResults);
                break;
            case 'layout':
                modifiedPrompt += ' Use a different layout structure and information hierarchy.';
                break;
            case 'size':
                modifiedPrompt += ' Optimize for a different aspect ratio and size format.';
                break;
        }

        const newInfographic = await generateInfographicWithRetry(modifiedPrompt, apiKey);
        displayInfographic(newInfographic);
        showSuccess(`${changeType} changes applied successfully!`);

    } catch (error) {
        console.error('Regeneration error:', error);
        showError(`Failed to apply ${changeType} changes. Please try again.`);
    } finally {
        setLoadingState(false);
    }
}

// Export modal functionality
function showExportModal() {
    if (!exportSystem) {
        showError('Export system not initialized');
        return;
    }

    const options = exportSystem.getExportOptions();

    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content export-modal">
            <div class="modal-header">
                <h3>📤 Export Options</h3>
                <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
            </div>
            <div class="modal-body">
                <div class="export-options">
                    <div class="export-section">
                        <h4>Format</h4>
                        <div class="format-options">
                            ${options.formats.map(format => `
                                <label class="format-option">
                                    <input type="radio" name="export-format" value="${format.value}" ${format.value === 'png' ? 'checked' : ''}>
                                    <div class="format-info">
                                        <div class="format-label">${format.label}</div>
                                        <div class="format-description">${format.description}</div>
                                    </div>
                                </label>
                            `).join('')}
                        </div>
                    </div>

                    <div class="export-section">
                        <h4>Quality</h4>
                        <div class="quality-options">
                            ${options.qualities.map(quality => `
                                <label class="quality-option">
                                    <input type="radio" name="export-quality" value="${quality.value}" ${quality.value === 'high' ? 'checked' : ''}>
                                    <div class="quality-info">
                                        <div class="quality-label">${quality.label}</div>
                                        <div class="quality-description">${quality.description}</div>
                                    </div>
                                </label>
                            `).join('')}
                        </div>
                    </div>

                    <div class="export-section">
                        <h4>Options</h4>
                        <div class="export-settings">
                            <label class="setting-row">
                                <span>Filename:</span>
                                <input type="text" id="export-filename" placeholder="infographic" value="infographic-${Date.now()}">
                            </label>
                            <label class="setting-row">
                                <input type="checkbox" id="export-batch"> Export multiple formats
                            </label>
                        </div>
                    </div>
                </div>

                <div class="export-preview" id="export-preview">
                    <!-- Preview will be generated here -->
                </div>

                <div class="export-actions">
                    <button class="secondary-btn" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
                    <button class="primary-btn" onclick="performExport()">Export</button>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Add event listeners for preview updates
    const formatInputs = modal.querySelectorAll('input[name="export-format"]');
    const qualityInputs = modal.querySelectorAll('input[name="export-quality"]');

    formatInputs.forEach(input => {
        input.addEventListener('change', updateExportPreview);
    });

    qualityInputs.forEach(input => {
        input.addEventListener('change', updateExportPreview);
    });

    // Initial preview
    updateExportPreview();
}

async function updateExportPreview() {
    const modal = document.querySelector('.export-modal');
    if (!modal) return;

    const format = modal.querySelector('input[name="export-format"]:checked')?.value || 'png';
    const quality = modal.querySelector('input[name="export-quality"]:checked')?.value || 'high';
    const previewContainer = modal.querySelector('#export-preview');

    previewContainer.innerHTML = '<div class="loading-preview">Generating preview...</div>';

    try {
        const preview = await exportSystem.createExportPreview(generatedInfographic, format, quality);

        if (preview.error) {
            previewContainer.innerHTML = `<div class="preview-error">Preview error: ${preview.error}</div>`;
            return;
        }

        previewContainer.innerHTML = `
            <div class="preview-info">
                <h5>Preview</h5>
                <div class="preview-stats">
                    <span>Format: ${preview.format}</span>
                    <span>Size: ${preview.dimensions.width} × ${preview.dimensions.height}</span>
                    <span>Est. File Size: ${preview.estimatedSize}</span>
                </div>
            </div>
        `;
    } catch (error) {
        previewContainer.innerHTML = `<div class="preview-error">Failed to generate preview</div>`;
    }
}

async function performExport() {
    const modal = document.querySelector('.export-modal');
    if (!modal) return;

    const format = modal.querySelector('input[name="export-format"]:checked')?.value || 'png';
    const quality = modal.querySelector('input[name="export-quality"]:checked')?.value || 'high';
    const filename = modal.querySelector('#export-filename')?.value || 'infographic';
    const batchExport = modal.querySelector('#export-batch')?.checked || false;

    try {
        setLoadingState(true, `Exporting as ${format.toUpperCase()}...`);

        const options = {
            filename: filename,
            title: 'InfoCanvas AI Infographic'
        };

        if (batchExport) {
            const formats = ['png', 'pdf', 'jpg'];
            const results = await exportSystem.batchExport(generatedInfographic, formats, quality, options);

            const successful = results.filter(r => r.success).length;
            const failed = results.filter(r => !r.success).length;

            if (successful > 0) {
                showSuccess(`Successfully exported ${successful} format(s)${failed > 0 ? `, ${failed} failed` : ''}`);
            } else {
                showError('All exports failed');
            }
        } else {
            const result = await exportSystem.exportInfographic(generatedInfographic, format, quality, options);

            if (result.success) {
                showSuccess(`Successfully exported as ${result.format.toUpperCase()}`);
            } else {
                showError('Export failed');
            }
        }

        modal.remove();

    } catch (error) {
        console.error('Export error:', error);
        showError(`Export failed: ${error.message}`);
    } finally {
        setLoadingState(false);
    }
}

// API Key Management Functions
function setupApiKeyHandling() {
    if (!configManager || !apiKeyInput) return;

    // Load stored API key if remember option is enabled
    const storedKey = getStoredApiKey();
    if (storedKey && configManager.get('security.rememberApiKey', false)) {
        apiKeyInput.value = storedKey;
        console.log('Loaded stored API key');
    }

    // Add event listener for API key input changes
    apiKeyInput.addEventListener('input', debounce(() => {
        const apiKey = apiKeyInput.value.trim();
        if (apiKey && validationSystem) {
            const validation = validationSystem.validate('apiKey', apiKey);

            // Visual feedback for validation
            if (validation.isValid) {
                apiKeyInput.style.borderColor = '#22c55e';
                apiKeyInput.style.backgroundColor = 'rgba(34, 197, 94, 0.05)';
            } else {
                apiKeyInput.style.borderColor = '#ef4444';
                apiKeyInput.style.backgroundColor = 'rgba(239, 68, 68, 0.05)';
            }
        } else {
            // Reset styling
            apiKeyInput.style.borderColor = '';
            apiKeyInput.style.backgroundColor = '';
        }
    }, 500));

    // Add remember API key checkbox if not exists
    addRememberApiKeyOption();

    // Add test button functionality
    if (testApiKeyBtn) {
        testApiKeyBtn.addEventListener('click', () => {
            testApiKeyFunctionality();
        });
    }
}

function storeApiKey(apiKey) {
    if (!configManager || !apiKey) return;

    try {
        // Store in config manager
        configManager.set('api.keys.openai', apiKey);
        console.log('API key stored successfully');
    } catch (error) {
        console.error('Failed to store API key:', error);
    }
}

function getStoredApiKey() {
    if (!configManager) return '';

    try {
        return configManager.get('api.keys.openai', '') || '';
    } catch (error) {
        console.error('Failed to retrieve stored API key:', error);
        return '';
    }
}

function clearStoredApiKey() {
    if (!configManager) return;

    try {
        configManager.set('api.keys.openai', '');
        if (apiKeyInput) {
            apiKeyInput.value = '';
        }
        console.log('API key cleared');
    } catch (error) {
        console.error('Failed to clear API key:', error);
    }
}

function addRememberApiKeyOption() {
    if (!configManager) return;

    const apiKeyContainer = apiKeyInput?.parentElement;
    if (!apiKeyContainer) return;

    // Check if checkbox already exists
    if (apiKeyContainer.querySelector('.remember-api-key')) return;

    const rememberDiv = document.createElement('div');
    rememberDiv.className = 'remember-api-key';
    rememberDiv.innerHTML = `
        <label style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.5rem; font-size: 0.875rem;">
            <input type="checkbox" id="remember-api-key" ${configManager.get('security.rememberApiKey', false) ? 'checked' : ''}>
            <span>Remember API key securely</span>
        </label>
    `;

    apiKeyContainer.appendChild(rememberDiv);

    // Add event listener for checkbox
    const checkbox = rememberDiv.querySelector('#remember-api-key');
    checkbox.addEventListener('change', (e) => {
        const shouldRemember = e.target.checked;
        configManager.set('security.rememberApiKey', shouldRemember);

        if (shouldRemember && apiKeyInput.value.trim()) {
            storeApiKey(apiKeyInput.value.trim());
            showNotification('API key will be remembered securely', 'success');
        } else if (!shouldRemember) {
            clearStoredApiKey();
            showNotification('API key storage disabled', 'info');
        }
    });
}

function testApiKeyFunctionality() {
    const apiKey = apiKeyInput?.value?.trim() || '';

    console.log('=== API Key Test ===');
    console.log('Input value:', apiKey);
    console.log('Input length:', apiKey.length);
    console.log('Starts with sk-:', apiKey.startsWith('sk-'));

    if (!validationSystem) {
        showError('Validation system not initialized');
        return;
    }

    if (!configManager) {
        showError('Config manager not initialized');
        return;
    }

    // Test validation
    const validation = validationSystem.validate('apiKey', apiKey);
    console.log('Validation result:', validation);

    if (validation.isValid) {
        // Test storage
        try {
            storeApiKey(apiKey);
            const retrieved = getStoredApiKey();
            console.log('Storage test - stored and retrieved:', retrieved.length > 0);

            showNotification(`✅ API Key Test Passed!\nLength: ${apiKey.length}\nValidation: ✅\nStorage: ${retrieved.length > 0 ? '✅' : '❌'}`, 'success');
        } catch (error) {
            console.error('Storage test failed:', error);
            showError(`Storage test failed: ${error.message}`);
        }
    } else {
        showError(`❌ API Key Test Failed!\nErrors: ${validation.errors.join(', ')}`);
    }
}

// Test Data Management Functions
function setupTestDataButtons() {
    if (loadCsvTestBtn) {
        loadCsvTestBtn.addEventListener('click', loadCsvTestData);
    }

    if (loadJsonTestBtn) {
        loadJsonTestBtn.addEventListener('click', loadJsonTestData);
    }

    if (clearDataBtn) {
        clearDataBtn.addEventListener('click', clearTestData);
    }

    // File import buttons setup
    if (importCsvBtn && csvFileInput) {
        importCsvBtn.addEventListener('click', () => csvFileInput.click());
        csvFileInput.addEventListener('change', handleCsvFileImport);
    }

    if (importJsonBtn && jsonFileInput) {
        importJsonBtn.addEventListener('click', () => jsonFileInput.click());
        jsonFileInput.addEventListener('change', handleJsonFileImport);
    }

    // Article import buttons setup
    if (importArticleBtn && articleFileInput) {
        importArticleBtn.addEventListener('click', () => articleFileInput.click());
        articleFileInput.addEventListener('change', handleArticleFileImport);
    }

    if (extractFromUrlBtn) {
        extractFromUrlBtn.addEventListener('click', handleUrlExtraction);
    }

    console.log('Test data buttons and file import setup complete');
}

function loadCsvTestData() {
    const csvTestData = `Category,Value
Sales,1000
Marketing,750
Support,500
Development,1200
Operations,300`;

    if (dataInput) {
        dataInput.value = csvTestData;
        console.log('CSV test data loaded');
        handleDataInput(); // Trigger processing
        showNotification('✅ CSV test data loaded successfully', 'success');
    } else {
        showError('Data input field not found');
    }
}

function loadJsonTestData() {
    const jsonTestData = `{
  "labels": ["Q1 2024", "Q2 2024", "Q3 2024", "Q4 2024"],
  "datasets": [{
    "label": "Revenue",
    "data": [45000, 52000, 48000, 61000]
  }]
}`;

    if (dataInput) {
        dataInput.value = jsonTestData;
        console.log('JSON test data loaded');
        handleDataInput(); // Trigger processing
        showNotification('✅ JSON test data loaded successfully', 'success');
    } else {
        showError('Data input field not found');
    }
}

function clearTestData() {
    if (dataInput) {
        dataInput.value = '';
        console.log('Test data cleared');
        handleDataInput(); // Trigger processing to clear chart
        showNotification('🧹 Data cleared', 'info');
    } else {
        showError('Data input field not found');
    }
}

// File Import Functions
function handleCsvFileImport(event) {
    const file = event.target.files[0];
    if (!file) return;

    console.log('Importing CSV file:', file.name);

    if (!file.name.toLowerCase().match(/\.(csv|txt|tsv)$/)) {
        showError('Please select a CSV, TXT, or TSV file');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const content = e.target.result;
            console.log('CSV file content loaded, length:', content.length);

            if (dataInput) {
                dataInput.value = content;
                handleDataInput(); // Trigger processing
                showNotification(`✅ CSV file "${file.name}" imported successfully`, 'success');
            } else {
                showError('Data input field not found');
            }
        } catch (error) {
            console.error('Error reading CSV file:', error);
            showError(`Failed to read CSV file: ${error.message}`);
        }
    };

    reader.onerror = function() {
        showError('Failed to read the selected file');
    };

    reader.readAsText(file);

    // Clear the input so the same file can be selected again
    event.target.value = '';
}

function handleJsonFileImport(event) {
    const file = event.target.files[0];
    if (!file) return;

    console.log('Importing JSON file:', file.name);

    if (!file.name.toLowerCase().endsWith('.json')) {
        showError('Please select a JSON file');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const content = e.target.result;
            console.log('JSON file content loaded, length:', content.length);

            // Validate JSON format
            JSON.parse(content);

            if (dataInput) {
                dataInput.value = content;
                handleDataInput(); // Trigger processing
                showNotification(`✅ JSON file "${file.name}" imported successfully`, 'success');
            } else {
                showError('Data input field not found');
            }
        } catch (error) {
            console.error('Error reading JSON file:', error);
            if (error instanceof SyntaxError) {
                showError(`Invalid JSON file: ${error.message}`);
            } else {
                showError(`Failed to read JSON file: ${error.message}`);
            }
        }
    };

    reader.onerror = function() {
        showError('Failed to read the selected file');
    };

    reader.readAsText(file);

    // Clear the input so the same file can be selected again
    event.target.value = '';
}

function handleArticleFileImport(event) {
    const file = event.target.files[0];
    if (!file) return;

    console.log('Importing article file:', file.name);

    if (!file.name.toLowerCase().match(/\.(txt|md|doc|docx)$/)) {
        showError('Please select a TXT, MD, DOC, or DOCX file');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const content = e.target.result;
            console.log('Article file content loaded, length:', content.length);

            if (articleInput) {
                articleInput.value = content;
                showNotification(`✅ Article file "${file.name}" imported successfully`, 'success');

                // Auto-switch to article tab
                const articleTab = document.querySelector('[data-tab="article"]');
                if (articleTab) {
                    articleTab.click();
                }
            } else {
                showError('Article input field not found');
            }
        } catch (error) {
            console.error('Error reading article file:', error);
            showError(`Failed to read article file: ${error.message}`);
        }
    };

    reader.onerror = function() {
        showError('Failed to read the selected file');
    };

    reader.readAsText(file);

    // Clear the input so the same file can be selected again
    event.target.value = '';
}

function handleUrlExtraction() {
    const url = prompt('Enter the URL to extract text from:');
    if (!url) return;

    if (!url.match(/^https?:\/\/.+/)) {
        showError('Please enter a valid URL starting with http:// or https://');
        return;
    }

    showNotification('🌐 URL text extraction is not yet implemented. Please copy and paste the text manually.', 'info');

    // TODO: Implement URL text extraction
    // This would require a backend service or API to extract text from URLs
    // For now, we'll show a helpful message
}

// Quality Assessment Functions
function assessInfographicQuality(analysisResults, template) {
    let designScore = 8; // Base design score for professional templates
    let contentScore = 7; // Base content score
    let technicalScore = 9; // Base technical score (HD quality, proper format)

    // Enhance scores based on data analysis
    if (analysisResults) {
        // Content quality based on data richness
        if (analysisResults.basic && analysisResults.basic.count > 5) {
            contentScore += 1; // Rich dataset
        }

        if (analysisResults.insights && analysisResults.insights.length > 2) {
            contentScore += 1; // Good insights available
        }

        if (analysisResults.dataQuality && analysisResults.dataQuality.completeness > 0.9) {
            contentScore += 1; // High data quality
        }

        // Design score based on template and analysis
        if (analysisResults.visualizationSuggestions && analysisResults.visualizationSuggestions.length > 0) {
            designScore += 1; // Optimal visualization chosen
        }
    }

    // Template-specific bonuses
    if (template) {
        if (template.style === 'corporate-professional' || template.style === 'analytical-precise') {
            designScore += 1; // Professional templates get bonus
        }
    }

    // Cap scores at 10
    designScore = Math.min(designScore, 10);
    contentScore = Math.min(contentScore, 10);
    technicalScore = Math.min(technicalScore, 10);

    const overall = Math.round((designScore + contentScore + technicalScore) / 3);

    return {
        overall,
        design: designScore,
        content: contentScore,
        technical: technicalScore
    };
}

function getQualityLevel(score) {
    if (score >= 9) return 'excellent';
    if (score >= 8) return 'high';
    if (score >= 7) return 'good';
    if (score >= 6) return 'fair';
    return 'needs-improvement';
}

// Configuration management functions
function applyUserPreferences() {
    if (!configManager) return;

    const prefs = configManager.getUserPreferences();

    // Apply UI preferences
    if (colorSchemeSelect) {
        colorSchemeSelect.value = prefs.colorScheme;
    }

    if (layoutStyleSelect) {
        layoutStyleSelect.value = prefs.layoutStyle;
    }

    if (templateSelect) {
        templateSelect.value = prefs.template;
    }

    // Apply model selection
    if (modelSelect && configManager) {
        const selectedModel = configManager.get('api.openai.selectedModel', 'dall-e-3');
        modelSelect.value = selectedModel;
        updateModelIndicator(selectedModel);
    }

    // Apply theme
    document.body.setAttribute('data-theme', prefs.theme);

    // Show tips if enabled
    if (prefs.showTips) {
        setTimeout(() => {
            showNotification('💡 Tip: Use the Auto-Select template for intelligent template suggestions based on your data', 'info');
        }, 2000);
    }
}

function setupConfigListeners() {
    if (!configManager) return;

    // Listen for preference changes
    [colorSchemeSelect, layoutStyleSelect, templateSelect, modelSelect].forEach(select => {
        if (select) {
            select.addEventListener('change', () => {
                saveUserPreferences();

                // Update model indicator if it's the model select
                if (select === modelSelect) {
                    updateModelIndicator(select.value);
                    showModelChangeNotification(select.value);
                }
            });
        }
    });

    // Listen for config changes
    configManager.on('configChanged', (change) => {
        console.log('Config changed:', change);
    });

    configManager.on('sessionTimeout', () => {
        showNotification('Session expired for security. Please re-enter your API key.', 'warning');
        if (apiKeyInput) {
            apiKeyInput.value = '';
        }
    });
}

function saveUserPreferences() {
    if (!configManager) return;

    const preferences = {
        colorScheme: colorSchemeSelect?.value || 'professional',
        layoutStyle: layoutStyleSelect?.value || 'modern',
        template: templateSelect?.value || 'auto'
    };

    configManager.updateUserPreferences(preferences);

    // Save model selection separately
    if (modelSelect?.value) {
        configManager.set('api.openai.selectedModel', modelSelect.value);
    }
}

function saveToHistory(type, item) {
    if (!configManager) return;

    configManager.addToHistory(type, item);
}

// Model UI Management Functions
function updateModelIndicator(modelKey) {
    // Remove existing indicators
    const existingIndicators = document.querySelectorAll('.model-indicator');
    existingIndicators.forEach(indicator => indicator.remove());

    // Add new indicator
    if (modelSelect) {
        const indicator = document.createElement('span');
        indicator.className = `model-indicator model-${modelKey}`;

        const modelConfig = CONFIG.MODELS[modelKey];
        if (modelConfig) {
            indicator.textContent = modelConfig.name;

            // Add features info
            if (modelConfig.features.includes('transparency')) {
                indicator.title = `${modelConfig.name} - Supports transparency, high fidelity, and advanced features`;
            } else {
                indicator.title = `${modelConfig.name} - Stable and reliable image generation`;
            }
        }

        modelSelect.parentNode.appendChild(indicator);
    }
}

async function showModelChangeNotification(modelKey) {
    const modelConfig = CONFIG.MODELS[modelKey];
    if (!modelConfig) return;

    let message = `✨ Switched to ${modelConfig.name}`;
    let type = 'info';

    if (modelKey === 'gpt-image-1') {
        // Verify access when switching to GPT-Image-1
        const apiKey = apiKeyInput?.value;
        if (apiKey) {
            showNotification('🔍 Verifying GPT-Image-1 access...', 'info');
            const accessCheck = await verifyGPTImage1Access(apiKey);

            if (!accessCheck.accessible) {
                message = `⚠️ Switched to ${modelConfig.name} - ${accessCheck.reason}`;
                type = 'warning';

                // Show additional guidance
                setTimeout(() => {
                    showNotification('💡 Tip: If GPT-Image-1 is not accessible, the system will automatically fall back to DALL-E 3', 'info');
                }, 2000);
            } else {
                message += ' - Enhanced instruction following and text rendering enabled';
                type = 'success';
            }
        } else {
            message += ' - Please enter API key to verify access';
            type = 'warning';
        }
    } else if (modelKey === 'dall-e-3') {
        message += ' - Stable and reliable generation mode';
        type = 'info';
    }

    showNotification(message, type);
}

// GPT-Image-1 Access Verification
async function verifyGPTImage1Access(apiKey) {
    try {
        console.log('🔍 Verifying GPT-Image-1 access...');

        // Test with a minimal request to check model access
        const testResponse = await fetch(`${CONFIG.OPENAI_API_URL}/images/generations`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`,
                'User-Agent': 'InfoCanvas-AI/1.0'
            },
            body: JSON.stringify({
                model: 'gpt-image-1',
                prompt: 'test',
                size: '1024x1024',
                quality: 'low',
                n: 1
            })
        });

        if (testResponse.status === 404) {
            return { accessible: false, reason: 'Model not found - GPT-Image-1 may not be available yet' };
        }

        if (testResponse.status === 403) {
            return { accessible: false, reason: 'Access forbidden - Requires API Organization Verification' };
        }

        if (testResponse.status === 401) {
            return { accessible: false, reason: 'Invalid API key' };
        }

        // If we get here without a 400 error about the prompt, the model is accessible
        if (testResponse.status === 400) {
            const errorData = await testResponse.json().catch(() => ({}));
            if (errorData.error?.message?.includes('model')) {
                return { accessible: false, reason: 'Model access denied' };
            }
            // 400 for other reasons (like prompt) means model is accessible
            return { accessible: true, reason: 'Model accessible' };
        }

        return { accessible: true, reason: 'Model accessible' };

    } catch (error) {
        console.error('GPT-Image-1 access verification failed:', error);
        return { accessible: false, reason: `Verification failed: ${error.message}` };
    }
}

// Enhanced notification system with config support
function showNotification(message, type = 'info') {
    // Check if tips are enabled for info notifications
    if (type === 'info' && configManager && !configManager.get('user.preferences.showTips', true)) {
        return;
    }

    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(n => n.remove());

    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">${type === 'error' ? '❌' : type === 'success' ? '✅' : type === 'warning' ? '⚠️' : 'ℹ️'}</span>
            <span class="notification-message">${message}</span>
            <button class="notification-close" onclick="this.parentElement.parentElement.remove()">×</button>
        </div>
    `;

    document.body.appendChild(notification);

    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Utility function for debouncing
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}