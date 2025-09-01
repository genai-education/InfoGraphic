// Debug Console for InfoCanvas AI
// Run this in browser console to debug API key issues

console.log('🔧 InfoCanvas AI Debug Console');
console.log('================================');

// Check if all systems are loaded
function checkSystems() {
    console.log('\n📋 System Status:');
    console.log('- ValidationSystem:', typeof ValidationSystem !== 'undefined' ? '✅' : '❌');
    console.log('- ConfigManager:', typeof ConfigManager !== 'undefined' ? '✅' : '❌');
    console.log('- DataAnalysisEngine:', typeof DataAnalysisEngine !== 'undefined' ? '✅' : '❌');
    console.log('- ExportSystem:', typeof ExportSystem !== 'undefined' ? '✅' : '❌');
    
    console.log('\n🔧 Instance Status:');
    console.log('- validationSystem:', typeof validationSystem !== 'undefined' && validationSystem !== null ? '✅' : '❌');
    console.log('- configManager:', typeof configManager !== 'undefined' && configManager !== null ? '✅' : '❌');
    console.log('- dataAnalysisEngine:', typeof dataAnalysisEngine !== 'undefined' && dataAnalysisEngine !== null ? '✅' : '❌');
    console.log('- exportSystem:', typeof exportSystem !== 'undefined' && exportSystem !== null ? '✅' : '❌');
}

// Check DOM elements
function checkDOM() {
    console.log('\n🎯 DOM Elements:');
    console.log('- apiKeyInput:', document.getElementById('api-key') ? '✅' : '❌');
    console.log('- generateBtn:', document.getElementById('generate-btn') ? '✅' : '❌');
    console.log('- testApiKeyBtn:', document.getElementById('test-api-key-btn') ? '✅' : '❌');
    console.log('- dataInput:', document.getElementById('data-input') ? '✅' : '❌');
    console.log('- articleInput:', document.getElementById('article-input') ? '✅' : '❌');
}

// Test API key validation
function testAPIKeyValidation(testKey = 'sk-test1234567890abcdef1234567890abcdef1234567890') {
    console.log('\n🔑 Testing API Key Validation:');
    console.log('Test key:', testKey);
    
    if (typeof validationSystem === 'undefined' || !validationSystem) {
        console.error('❌ ValidationSystem not available');
        return;
    }
    
    try {
        const result = validationSystem.validate('apiKey', testKey);
        console.log('Validation result:', result);
        console.log('Is valid:', result.isValid ? '✅' : '❌');
        if (result.errors.length > 0) {
            console.log('Errors:', result.errors);
        }
        if (result.warnings.length > 0) {
            console.log('Warnings:', result.warnings);
        }
    } catch (error) {
        console.error('❌ Validation error:', error);
    }
}

// Test config manager
function testConfigManager() {
    console.log('\n⚙️ Testing Config Manager:');
    
    if (typeof configManager === 'undefined' || !configManager) {
        console.error('❌ ConfigManager not available');
        return;
    }
    
    try {
        // Test basic operations
        configManager.set('debug.test', 'hello');
        const retrieved = configManager.get('debug.test');
        console.log('Set/Get test:', retrieved === 'hello' ? '✅' : '❌');
        
        // Test API key storage
        const testKey = 'sk-test1234567890abcdef1234567890abcdef1234567890';
        configManager.set('api.keys.openai', testKey);
        const storedKey = configManager.get('api.keys.openai');
        console.log('API key storage test:', storedKey === testKey ? '✅' : '❌');
        
        // Test remember setting
        configManager.set('security.rememberApiKey', true);
        const rememberSetting = configManager.get('security.rememberApiKey');
        console.log('Remember setting test:', rememberSetting === true ? '✅' : '❌');
        
    } catch (error) {
        console.error('❌ Config manager error:', error);
    }
}

// Test localStorage
function testLocalStorage() {
    console.log('\n💾 Testing LocalStorage:');
    
    try {
        localStorage.setItem('debug_test', 'test_value');
        const retrieved = localStorage.getItem('debug_test');
        console.log('LocalStorage test:', retrieved === 'test_value' ? '✅' : '❌');
        localStorage.removeItem('debug_test');
        
        // Check for existing InfoCanvas data
        const configData = localStorage.getItem('infocanvas_ai_config');
        console.log('Existing config data:', configData ? '✅ Found' : '❌ None');
        
        if (configData) {
            try {
                const parsed = JSON.parse(configData);
                console.log('Config structure:', Object.keys(parsed));
            } catch (e) {
                console.log('Config parse error:', e.message);
            }
        }
        
    } catch (error) {
        console.error('❌ LocalStorage error:', error);
    }
}

// Get current API key from input
function getCurrentAPIKey() {
    const input = document.getElementById('api-key');
    if (!input) {
        console.log('❌ API key input not found');
        return null;
    }
    
    const value = input.value.trim();
    console.log('\n🔑 Current API Key Info:');
    console.log('- Length:', value.length);
    console.log('- Starts with sk-:', value.startsWith('sk-'));
    console.log('- First 10 chars:', value.substring(0, 10) + '...');
    
    return value;
}

// Test the full flow
function testFullFlow() {
    console.log('\n🔄 Testing Full API Key Flow:');
    
    const apiKey = getCurrentAPIKey();
    if (!apiKey) {
        console.log('❌ No API key in input field');
        return;
    }
    
    // Step 1: Validate
    console.log('Step 1: Validation');
    testAPIKeyValidation(apiKey);
    
    // Step 2: Store
    console.log('Step 2: Storage');
    if (typeof storeApiKey === 'function') {
        try {
            storeApiKey(apiKey);
            console.log('✅ Storage function called');
        } catch (error) {
            console.error('❌ Storage error:', error);
        }
    } else {
        console.log('❌ storeApiKey function not available');
    }
    
    // Step 3: Retrieve
    console.log('Step 3: Retrieval');
    if (typeof getStoredApiKey === 'function') {
        try {
            const stored = getStoredApiKey();
            console.log('Retrieved key length:', stored.length);
            console.log('Keys match:', stored === apiKey ? '✅' : '❌');
        } catch (error) {
            console.error('❌ Retrieval error:', error);
        }
    } else {
        console.log('❌ getStoredApiKey function not available');
    }
}

// Clear all debug data
function clearDebugData() {
    console.log('\n🧹 Clearing debug data...');
    try {
        localStorage.removeItem('infocanvas_ai_config');
        localStorage.removeItem('debug_test');
        console.log('✅ Debug data cleared');
    } catch (error) {
        console.error('❌ Clear error:', error);
    }
}

// Run all tests
function runAllTests() {
    console.clear();
    console.log('🔧 InfoCanvas AI Debug Console - Full Test Suite');
    console.log('================================================');
    
    checkSystems();
    checkDOM();
    testLocalStorage();
    testConfigManager();
    testAPIKeyValidation();
    testFullFlow();
    
    console.log('\n✅ All tests completed. Check results above.');
    console.log('💡 To test with your API key, enter it in the input field and run: testFullFlow()');
}

// Export functions to global scope for console use
window.debugInfoCanvas = {
    checkSystems,
    checkDOM,
    testAPIKeyValidation,
    testConfigManager,
    testLocalStorage,
    getCurrentAPIKey,
    testFullFlow,
    clearDebugData,
    runAllTests
};

console.log('💡 Debug functions available:');
console.log('- debugInfoCanvas.runAllTests() - Run all tests');
console.log('- debugInfoCanvas.testFullFlow() - Test API key flow');
console.log('- debugInfoCanvas.getCurrentAPIKey() - Check current input');
console.log('- debugInfoCanvas.clearDebugData() - Clear stored data');
console.log('\nRun debugInfoCanvas.runAllTests() to start debugging!');
