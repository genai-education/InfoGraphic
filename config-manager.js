// Configuration and Settings Management System for InfoCanvas AI

class ConfigManager {
    constructor() {
        this.storageKey = 'infocanvas_ai_config';
        this.encryptionKey = 'infocanvas_ai_secure_key_v1';
        
        this.defaultConfig = {
            version: '1.0.0',
            user: {
                preferences: {
                    colorScheme: 'professional',
                    layoutStyle: 'modern',
                    template: 'auto',
                    exportQuality: 'high',
                    exportFormat: 'png',
                    autoSave: true,
                    showTips: true,
                    theme: 'light'
                },
                history: {
                    recentTemplates: [],
                    recentExports: [],
                    maxHistoryItems: 10
                }
            },
            api: {
                openai: {
                    selectedModel: 'dall-e-3',
                    models: {
                        'dall-e-3': {
                            name: 'DALL-E 3',
                            endpoint: '/images/generations',
                            quality: 'hd',
                            style: 'natural',
                            size: '1024x1792',
                            supportedSizes: ['1024x1024', '1024x1792', '1792x1024'],
                            supportedQualities: ['standard', 'hd'],
                            supportedStyles: ['natural', 'vivid'],
                            maxRetries: 3,
                            timeout: 60000,
                            features: ['generations']
                        },
                        'gpt-image-1': {
                            name: 'GPT-Image-1',
                            endpoint: '/images/generations',
                            quality: 'high',
                            size: '1024x1536', // Use supported vertical format
                            supportedSizes: ['1024x1024', '1024x1536', '1536x1024', 'auto'],
                            supportedQualities: ['low', 'medium', 'high', 'auto'],
                            supportedFormats: ['png', 'jpeg', 'webp'],
                            supportedBackgrounds: ['opaque', 'transparent', 'auto'],
                            maxRetries: 3,
                            timeout: 120000, // GPT-Image-1 can take up to 2 minutes
                            features: ['generations', 'edits', 'transparency', 'high_fidelity']
                        }
                    },
                    keys: {
                        openai: ''
                    }
                }
            },
            features: {
                advancedAnalysis: true,
                batchExport: true,
                templateSuggestions: true,
                dataValidation: true,
                errorReporting: true
            },
            security: {
                rememberApiKey: false,
                encryptStorage: true,
                sessionTimeout: 3600000 // 1 hour
            }
        };
        
        this.currentConfig = null;
        this.listeners = new Map();
        
        this.init();
    }

    // Initialize configuration
    init() {
        this.loadConfig();
        this.setupEventListeners();
        this.startSessionTimer();
    }

    // Load configuration from storage
    loadConfig() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                const parsed = JSON.parse(stored);
                
                // Decrypt sensitive data if needed
                if (parsed.encrypted) {
                    parsed.data = this.decrypt(parsed.data);
                }
                
                // Merge with defaults to handle version updates
                this.currentConfig = this.mergeConfigs(this.defaultConfig, parsed.data || parsed);
            } else {
                this.currentConfig = { ...this.defaultConfig };
            }
            
            // Validate configuration
            this.validateConfig();
            
        } catch (error) {
            console.warn('Failed to load configuration, using defaults:', error);
            this.currentConfig = { ...this.defaultConfig };
        }
    }

    // Save configuration to storage
    saveConfig() {
        try {
            let dataToStore = { ...this.currentConfig };
            
            // Remove sensitive data if not allowed to remember
            if (!this.currentConfig.security.rememberApiKey) {
                if (dataToStore.api && dataToStore.api.keys) {
                    delete dataToStore.api.keys;
                }
            }
            
            // Encrypt if enabled
            if (this.currentConfig.security.encryptStorage) {
                dataToStore = {
                    encrypted: true,
                    data: this.encrypt(JSON.stringify(dataToStore)),
                    timestamp: Date.now()
                };
            } else {
                dataToStore.timestamp = Date.now();
            }
            
            localStorage.setItem(this.storageKey, JSON.stringify(dataToStore));
            
            // Notify listeners
            this.notifyListeners('configSaved', this.currentConfig);
            
        } catch (error) {
            console.error('Failed to save configuration:', error);
            throw new Error('Failed to save settings');
        }
    }

    // Get configuration value
    get(path, defaultValue = null) {
        const keys = path.split('.');
        let current = this.currentConfig;
        
        for (const key of keys) {
            if (current && typeof current === 'object' && key in current) {
                current = current[key];
            } else {
                return defaultValue;
            }
        }
        
        return current;
    }

    // Set configuration value
    set(path, value) {
        const keys = path.split('.');
        const lastKey = keys.pop();
        let current = this.currentConfig;
        
        // Navigate to parent object
        for (const key of keys) {
            if (!current[key] || typeof current[key] !== 'object') {
                current[key] = {};
            }
            current = current[key];
        }
        
        // Set value
        const oldValue = current[lastKey];
        current[lastKey] = value;
        
        // Notify listeners
        this.notifyListeners('configChanged', { path, value, oldValue });
        
        // Auto-save if enabled
        if (this.get('user.preferences.autoSave', true)) {
            this.saveConfig();
        }
    }

    // Update multiple values at once
    update(updates) {
        const changes = [];
        
        for (const [path, value] of Object.entries(updates)) {
            const oldValue = this.get(path);
            this.set(path, value);
            changes.push({ path, value, oldValue });
        }
        
        this.notifyListeners('configBatchChanged', changes);
    }

    // Reset to defaults
    reset(section = null) {
        if (section) {
            const defaultSection = this.getNestedValue(this.defaultConfig, section);
            if (defaultSection) {
                this.set(section, { ...defaultSection });
            }
        } else {
            this.currentConfig = { ...this.defaultConfig };
            this.saveConfig();
        }
        
        this.notifyListeners('configReset', section);
    }

    // Export configuration
    export(includeSecrets = false) {
        const config = { ...this.currentConfig };
        
        if (!includeSecrets) {
            // Remove sensitive data
            if (config.api && config.api.keys) {
                delete config.api.keys;
            }
        }
        
        return {
            version: config.version,
            exportDate: new Date().toISOString(),
            data: config
        };
    }

    // Import configuration
    import(configData, merge = true) {
        try {
            let importedConfig;
            
            if (typeof configData === 'string') {
                importedConfig = JSON.parse(configData);
            } else {
                importedConfig = configData;
            }
            
            // Validate imported data
            if (!importedConfig.data || typeof importedConfig.data !== 'object') {
                throw new Error('Invalid configuration format');
            }
            
            if (merge) {
                this.currentConfig = this.mergeConfigs(this.currentConfig, importedConfig.data);
            } else {
                this.currentConfig = this.mergeConfigs(this.defaultConfig, importedConfig.data);
            }
            
            this.validateConfig();
            this.saveConfig();
            
            this.notifyListeners('configImported', importedConfig);
            
            return true;
        } catch (error) {
            console.error('Failed to import configuration:', error);
            throw new Error('Failed to import settings: ' + error.message);
        }
    }

    // Add event listener
    on(event, callback) {
        if (!this.listeners.has(event)) {
            this.listeners.set(event, []);
        }
        this.listeners.get(event).push(callback);
    }

    // Remove event listener
    off(event, callback) {
        if (this.listeners.has(event)) {
            const callbacks = this.listeners.get(event);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }

    // Notify listeners
    notifyListeners(event, data) {
        if (this.listeners.has(event)) {
            this.listeners.get(event).forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error('Error in config listener:', error);
                }
            });
        }
    }

    // Validate configuration
    validateConfig() {
        // Ensure required structure exists
        if (!this.currentConfig.user) {
            this.currentConfig.user = { ...this.defaultConfig.user };
        }
        
        if (!this.currentConfig.api) {
            this.currentConfig.api = { ...this.defaultConfig.api };
        }
        
        // Validate values
        const prefs = this.currentConfig.user.preferences;
        if (prefs) {
            // Validate color scheme
            const validColorSchemes = ['default', 'professional', 'vibrant', 'minimal'];
            if (!validColorSchemes.includes(prefs.colorScheme)) {
                prefs.colorScheme = 'professional';
            }
            
            // Validate layout style
            const validLayoutStyles = ['modern', 'classic', 'minimal'];
            if (!validLayoutStyles.includes(prefs.layoutStyle)) {
                prefs.layoutStyle = 'modern';
            }
            
            // Validate export quality
            const validQualities = ['standard', 'high', 'ultra'];
            if (!validQualities.includes(prefs.exportQuality)) {
                prefs.exportQuality = 'high';
            }
        }
    }

    // Merge configurations
    mergeConfigs(target, source) {
        const result = { ...target };
        
        for (const key in source) {
            if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
                result[key] = this.mergeConfigs(result[key] || {}, source[key]);
            } else {
                result[key] = source[key];
            }
        }
        
        return result;
    }

    // Get nested value
    getNestedValue(obj, path) {
        const keys = path.split('.');
        let current = obj;
        
        for (const key of keys) {
            if (current && typeof current === 'object' && key in current) {
                current = current[key];
            } else {
                return null;
            }
        }
        
        return current;
    }

    // Simple encryption (for demo purposes - use proper encryption in production)
    encrypt(text) {
        // This is a simple XOR cipher for demo purposes
        // In production, use proper encryption like AES
        let result = '';
        for (let i = 0; i < text.length; i++) {
            result += String.fromCharCode(text.charCodeAt(i) ^ this.encryptionKey.charCodeAt(i % this.encryptionKey.length));
        }
        return btoa(result);
    }

    // Simple decryption
    decrypt(encryptedText) {
        try {
            const text = atob(encryptedText);
            let result = '';
            for (let i = 0; i < text.length; i++) {
                result += String.fromCharCode(text.charCodeAt(i) ^ this.encryptionKey.charCodeAt(i % this.encryptionKey.length));
            }
            return JSON.parse(result);
        } catch (error) {
            throw new Error('Failed to decrypt configuration');
        }
    }

    // Setup event listeners
    setupEventListeners() {
        // Listen for storage changes from other tabs
        window.addEventListener('storage', (e) => {
            if (e.key === this.storageKey) {
                this.loadConfig();
                this.notifyListeners('configSyncedFromOtherTab', this.currentConfig);
            }
        });
        
        // Save config before page unload
        window.addEventListener('beforeunload', () => {
            if (this.get('user.preferences.autoSave', true)) {
                this.saveConfig();
            }
        });
    }

    // Start session timer
    startSessionTimer() {
        const timeout = this.get('security.sessionTimeout', 3600000);
        
        if (timeout > 0) {
            setTimeout(() => {
                this.notifyListeners('sessionTimeout');
                // Clear sensitive data
                if (this.currentConfig.api && this.currentConfig.api.keys) {
                    delete this.currentConfig.api.keys;
                }
            }, timeout);
        }
    }

    // Get user preferences for UI
    getUserPreferences() {
        return {
            colorScheme: this.get('user.preferences.colorScheme', 'professional'),
            layoutStyle: this.get('user.preferences.layoutStyle', 'modern'),
            template: this.get('user.preferences.template', 'auto'),
            exportQuality: this.get('user.preferences.exportQuality', 'high'),
            exportFormat: this.get('user.preferences.exportFormat', 'png'),
            showTips: this.get('user.preferences.showTips', true),
            theme: this.get('user.preferences.theme', 'light')
        };
    }

    // Update user preferences
    updateUserPreferences(preferences) {
        const updates = {};
        for (const [key, value] of Object.entries(preferences)) {
            updates[`user.preferences.${key}`] = value;
        }
        this.update(updates);
    }

    // Add to history
    addToHistory(type, item) {
        const historyPath = `user.history.${type}`;
        const history = this.get(historyPath, []);
        const maxItems = this.get('user.history.maxHistoryItems', 10);
        
        // Remove if already exists
        const existingIndex = history.findIndex(h => h.id === item.id);
        if (existingIndex > -1) {
            history.splice(existingIndex, 1);
        }
        
        // Add to beginning
        history.unshift({
            ...item,
            timestamp: Date.now()
        });
        
        // Limit size
        if (history.length > maxItems) {
            history.splice(maxItems);
        }
        
        this.set(historyPath, history);
    }

    // Get history
    getHistory(type) {
        return this.get(`user.history.${type}`, []);
    }

    // Clear history
    clearHistory(type = null) {
        if (type) {
            this.set(`user.history.${type}`, []);
        } else {
            this.set('user.history', {
                recentTemplates: [],
                recentExports: [],
                maxHistoryItems: this.get('user.history.maxHistoryItems', 10)
            });
        }
    }
}

// Export for use in main application
window.ConfigManager = ConfigManager;
