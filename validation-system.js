// Comprehensive Validation and Error Handling System for InfoCanvas AI

class ValidationSystem {
    constructor() {
        this.validators = {
            apiKey: this.validateApiKey.bind(this),
            csvData: this.validateCSVData.bind(this),
            jsonData: this.validateJSONData.bind(this),
            textInput: this.validateTextInput.bind(this),
            filename: this.validateFilename.bind(this),
            imageUrl: this.validateImageUrl.bind(this)
        };
        
        this.errorMessages = {
            apiKey: {
                missing: 'OpenAI API key is required to generate infographics',
                invalid: 'Invalid API key format. OpenAI keys start with "sk-" followed by 48 characters',
                expired: 'API key appears to be expired or invalid',
                quota: 'API quota exceeded. Please check your OpenAI account billing'
            },
            data: {
                empty: 'Please provide some data to visualize',
                invalid: 'Data format is not recognized. Please use CSV or JSON format',
                insufficient: 'Not enough data points for meaningful visualization (minimum 2 required)',
                malformed: 'Data appears to be malformed or corrupted'
            },
            network: {
                offline: 'No internet connection. Please check your network and try again',
                timeout: 'Request timed out. Please try again',
                server: 'Server error occurred. Please try again in a few moments',
                rateLimit: 'Too many requests. Please wait a moment before trying again'
            },
            file: {
                invalidName: 'Invalid filename. Use only letters, numbers, hyphens, and underscores',
                tooLarge: 'File size would be too large. Try reducing quality or image size',
                unsupported: 'Unsupported file format'
            }
        };
    }

    // Main validation function
    validate(type, value, options = {}) {
        if (!this.validators[type]) {
            throw new Error(`Unknown validation type: ${type}`);
        }

        try {
            const result = this.validators[type](value, options);
            return {
                isValid: result.isValid,
                errors: result.errors || [],
                warnings: result.warnings || [],
                suggestions: result.suggestions || []
            };
        } catch (error) {
            return {
                isValid: false,
                errors: [error.message],
                warnings: [],
                suggestions: []
            };
        }
    }

    // API Key validation
    validateApiKey(apiKey, options = {}) {
        const errors = [];
        const warnings = [];
        const suggestions = [];

        console.log('Validating API key:', {
            provided: !!apiKey,
            type: typeof apiKey,
            length: apiKey?.length || 0,
            startsWithSk: apiKey?.startsWith?.('sk-') || false
        });

        if (!apiKey || typeof apiKey !== 'string') {
            errors.push(this.errorMessages.apiKey.missing);
            suggestions.push('Get your API key from https://platform.openai.com/api-keys');
            console.log('API key validation failed: missing or not string');
            return { isValid: false, errors, warnings, suggestions };
        }

        const trimmedKey = apiKey.trim();
        console.log('Trimmed key length:', trimmedKey.length, 'starts with sk-:', trimmedKey.startsWith('sk-'));

        // Check format
        if (!trimmedKey.startsWith('sk-')) {
            errors.push(this.errorMessages.apiKey.invalid);
            suggestions.push('Make sure you copied the complete API key from OpenAI');
            console.log('API key validation failed: does not start with sk-');
            return { isValid: false, errors, warnings, suggestions };
        }

        // Check length (OpenAI keys are typically 51 characters, but can vary)
        if (trimmedKey.length < 20 || trimmedKey.length > 200) {
            errors.push(this.errorMessages.apiKey.invalid);
            console.log('API key validation failed: invalid length', trimmedKey.length);
            return { isValid: false, errors, warnings, suggestions };
        }

        // Check for common mistakes
        if (trimmedKey.includes(' ')) {
            warnings.push('API key contains spaces - this might cause issues');
            suggestions.push('Remove any spaces from your API key');
        }

        console.log('API key validation passed');
        return { isValid: true, errors, warnings, suggestions };
    }

    // CSV Data validation
    validateCSVData(csvData, options = {}) {
        const errors = [];
        const warnings = [];
        const suggestions = [];

        if (!csvData || typeof csvData !== 'string') {
            errors.push(this.errorMessages.data.empty);
            return { isValid: false, errors, warnings, suggestions };
        }

        const lines = csvData.trim().split('\n').filter(line => line.trim());
        
        if (lines.length < 2) {
            errors.push('CSV must have at least a header row and one data row');
            suggestions.push('Add more data rows or check your CSV format');
            return { isValid: false, errors, warnings, suggestions };
        }

        // Validate header
        const headers = lines[0].split(',').map(h => h.trim());
        if (headers.length < 2) {
            errors.push('CSV must have at least 2 columns (labels and values)');
            return { isValid: false, errors, warnings, suggestions };
        }

        // Validate data rows
        let validRows = 0;
        let invalidRows = 0;
        
        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim());
            
            if (values.length !== headers.length) {
                invalidRows++;
                continue;
            }

            // Check if second column is numeric
            const numValue = parseFloat(values[1]);
            if (isNaN(numValue)) {
                invalidRows++;
                continue;
            }

            validRows++;
        }

        if (validRows < 2) {
            errors.push(this.errorMessages.data.insufficient);
            suggestions.push('Ensure your data has at least 2 valid rows with numeric values');
            return { isValid: false, errors, warnings, suggestions };
        }

        if (invalidRows > 0) {
            warnings.push(`${invalidRows} row(s) will be skipped due to formatting issues`);
            suggestions.push('Check that all data rows have the same number of columns as the header');
        }

        if (validRows > 50) {
            warnings.push('Large dataset detected - consider summarizing for better visualization');
        }

        return { isValid: true, errors, warnings, suggestions };
    }

    // JSON Data validation
    validateJSONData(jsonData, options = {}) {
        const errors = [];
        const warnings = [];
        const suggestions = [];

        if (!jsonData || typeof jsonData !== 'string') {
            errors.push(this.errorMessages.data.empty);
            return { isValid: false, errors, warnings, suggestions };
        }

        let parsedData;
        try {
            parsedData = JSON.parse(jsonData);
        } catch (e) {
            errors.push('Invalid JSON format');
            suggestions.push('Check your JSON syntax - ensure proper quotes and brackets');
            return { isValid: false, errors, warnings, suggestions };
        }

        // Validate Chart.js format
        if (!parsedData.labels || !parsedData.datasets) {
            errors.push('JSON must have "labels" and "datasets" properties for Chart.js format');
            suggestions.push('Use format: {"labels": ["A", "B"], "datasets": [{"data": [1, 2]}]}');
            return { isValid: false, errors, warnings, suggestions };
        }

        if (!Array.isArray(parsedData.labels) || parsedData.labels.length < 2) {
            errors.push('Labels array must have at least 2 items');
            return { isValid: false, errors, warnings, suggestions };
        }

        if (!Array.isArray(parsedData.datasets) || parsedData.datasets.length === 0) {
            errors.push('Must have at least one dataset');
            return { isValid: false, errors, warnings, suggestions };
        }

        const dataset = parsedData.datasets[0];
        if (!dataset.data || !Array.isArray(dataset.data) || dataset.data.length < 2) {
            errors.push('Dataset must have at least 2 data points');
            return { isValid: false, errors, warnings, suggestions };
        }

        // Check data types
        const invalidValues = dataset.data.filter(v => typeof v !== 'number' || isNaN(v));
        if (invalidValues.length > 0) {
            errors.push(`${invalidValues.length} non-numeric values found in dataset`);
            suggestions.push('Ensure all data values are numbers');
            return { isValid: false, errors, warnings, suggestions };
        }

        // Length mismatch warning
        if (parsedData.labels.length !== dataset.data.length) {
            warnings.push('Number of labels does not match number of data points');
            suggestions.push('Ensure labels and data arrays have the same length');
        }

        return { isValid: true, errors, warnings, suggestions };
    }

    // Text input validation
    validateTextInput(text, options = {}) {
        const errors = [];
        const warnings = [];
        const suggestions = [];

        if (!text || typeof text !== 'string') {
            errors.push('Please provide some text to analyze');
            return { isValid: false, errors, warnings, suggestions };
        }

        const trimmedText = text.trim();
        
        if (trimmedText.length < 10) {
            errors.push('Text is too short for meaningful analysis (minimum 10 characters)');
            suggestions.push('Provide more detailed text for better infographic generation');
            return { isValid: false, errors, warnings, suggestions };
        }

        if (trimmedText.length > 4000) {
            warnings.push('Text is very long - it may be truncated for AI processing');
            suggestions.push('Consider summarizing key points for better results');
        }

        // Check for common issues
        const wordCount = trimmedText.split(/\s+/).length;
        if (wordCount < 5) {
            warnings.push('Very few words detected - consider adding more context');
        }

        // Check for data-like content in text
        const hasNumbers = /\d+/.test(trimmedText);
        const hasCommas = trimmedText.includes(',');
        const hasStructuredData = /\d+[,\s]+\d+/.test(trimmedText);

        if (hasStructuredData) {
            suggestions.push('This looks like data - consider using the Data Input tab instead');
        }

        return { isValid: true, errors, warnings, suggestions };
    }

    // Filename validation
    validateFilename(filename, options = {}) {
        const errors = [];
        const warnings = [];
        const suggestions = [];

        if (!filename || typeof filename !== 'string') {
            errors.push('Filename is required');
            return { isValid: false, errors, warnings, suggestions };
        }

        const trimmedName = filename.trim();
        
        // Remove extension for validation
        const nameWithoutExt = trimmedName.replace(/\.[^/.]+$/, '');
        
        if (nameWithoutExt.length === 0) {
            errors.push('Filename cannot be empty');
            return { isValid: false, errors, warnings, suggestions };
        }

        // Check for invalid characters
        const invalidChars = /[<>:"/\\|?*\x00-\x1f]/;
        if (invalidChars.test(nameWithoutExt)) {
            errors.push(this.errorMessages.file.invalidName);
            suggestions.push('Use only letters, numbers, hyphens, and underscores');
            return { isValid: false, errors, warnings, suggestions };
        }

        // Length check
        if (nameWithoutExt.length > 100) {
            warnings.push('Filename is very long - some systems may have issues');
            suggestions.push('Consider using a shorter filename');
        }

        // Reserved names check (Windows)
        const reservedNames = ['CON', 'PRN', 'AUX', 'NUL', 'COM1', 'COM2', 'COM3', 'COM4', 'COM5', 'COM6', 'COM7', 'COM8', 'COM9', 'LPT1', 'LPT2', 'LPT3', 'LPT4', 'LPT5', 'LPT6', 'LPT7', 'LPT8', 'LPT9'];
        if (reservedNames.includes(nameWithoutExt.toUpperCase())) {
            errors.push('Filename uses a reserved system name');
            suggestions.push('Choose a different filename');
            return { isValid: false, errors, warnings, suggestions };
        }

        return { isValid: true, errors, warnings, suggestions };
    }

    // Image URL validation
    validateImageUrl(url, options = {}) {
        const errors = [];
        const warnings = [];
        const suggestions = [];

        if (!url || typeof url !== 'string') {
            errors.push('Image URL is required');
            return { isValid: false, errors, warnings, suggestions };
        }

        try {
            const urlObj = new URL(url);
            
            // Check protocol
            if (!['http:', 'https:', 'data:'].includes(urlObj.protocol)) {
                errors.push('Invalid URL protocol - must be HTTP, HTTPS, or data URL');
                return { isValid: false, errors, warnings, suggestions };
            }

            // Check for data URL
            if (urlObj.protocol === 'data:') {
                if (!url.startsWith('data:image/')) {
                    errors.push('Data URL must be an image type');
                    return { isValid: false, errors, warnings, suggestions };
                }
            }

            // Check for HTTPS in production
            if (urlObj.protocol === 'http:' && location.protocol === 'https:') {
                warnings.push('Mixed content warning - HTTP image on HTTPS site may be blocked');
                suggestions.push('Use HTTPS URLs when possible');
            }

        } catch (e) {
            errors.push('Invalid URL format');
            suggestions.push('Check that the URL is properly formatted');
            return { isValid: false, errors, warnings, suggestions };
        }

        return { isValid: true, errors, warnings, suggestions };
    }

    // Batch validation
    validateBatch(validations) {
        const results = {};
        let overallValid = true;
        const allErrors = [];
        const allWarnings = [];
        const allSuggestions = [];

        for (const [key, { type, value, options }] of Object.entries(validations)) {
            const result = this.validate(type, value, options);
            results[key] = result;
            
            if (!result.isValid) {
                overallValid = false;
            }
            
            allErrors.push(...result.errors);
            allWarnings.push(...result.warnings);
            allSuggestions.push(...result.suggestions);
        }

        return {
            isValid: overallValid,
            results,
            summary: {
                errors: [...new Set(allErrors)],
                warnings: [...new Set(allWarnings)],
                suggestions: [...new Set(allSuggestions)]
            }
        };
    }

    // Get user-friendly error message
    getUserFriendlyError(error) {
        // Map technical errors to user-friendly messages
        const errorMappings = {
            'NetworkError': this.errorMessages.network.offline,
            'TimeoutError': this.errorMessages.network.timeout,
            'AbortError': 'Request was cancelled',
            'TypeError': 'Invalid data format',
            'SyntaxError': 'Data format error'
        };

        if (error.name && errorMappings[error.name]) {
            return errorMappings[error.name];
        }

        if (error.message) {
            // Check for common API errors
            if (error.message.includes('401')) {
                return this.errorMessages.apiKey.expired;
            }
            if (error.message.includes('429')) {
                return this.errorMessages.network.rateLimit;
            }
            if (error.message.includes('quota')) {
                return this.errorMessages.apiKey.quota;
            }
            if (error.message.includes('network') || error.message.includes('fetch')) {
                return this.errorMessages.network.offline;
            }
        }

        return error.message || 'An unexpected error occurred';
    }

    // Create validation report
    createValidationReport(results) {
        const report = {
            timestamp: new Date().toISOString(),
            isValid: results.isValid,
            errorCount: results.summary.errors.length,
            warningCount: results.summary.warnings.length,
            suggestionCount: results.summary.suggestions.length,
            details: results.results
        };

        return report;
    }
}

// Export for use in main application
window.ValidationSystem = ValidationSystem;
