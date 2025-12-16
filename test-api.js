// Simple API Test Script
const http = require('http');

const tests = [
    { name: 'GET /labels', method: 'GET', path: '/labels' },
    { name: 'GET /history', method: 'GET', path: '/history' },
    { name: 'GET /stats', method: 'GET', path: '/stats' }
];

console.log('\n====================================');
console.log('Plant Disease Diagnosis - API Test');
console.log('====================================\n');

let passed = 0;
let failed = 0;

function makeRequest(test) {
    return new Promise((resolve) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: test.path,
            method: test.method,
            timeout: 5000
        };

        const req = http.request(options, (res) => {
            let data = '';
            
            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    const json = JSON.parse(data);
                    console.log(`[PASS] ${test.name}`);
                    console.log(`  Status: ${res.statusCode}`);
                    console.log(`  Success: ${json.success}`);
                    if (json.data) {
                        if (Array.isArray(json.data)) {
                            console.log(`  Records: ${json.data.length}`);
                        } else if (json.data.classes) {
                            console.log(`  Classes: ${json.data.classes.length}`);
                            json.data.classes.forEach(c => {
                                console.log(`    - ${c.displayName}`);
                            });
                        } else {
                            console.log(`  Data: ${JSON.stringify(json.data).substring(0, 100)}...`);
                        }
                    }
                    passed++;
                } catch (e) {
                    console.log(`[FAIL] ${test.name}`);
                    console.log(`  Error: ${e.message}`);
                    failed++;
                }
                console.log('');
                resolve();
            });
        });

        req.on('error', (err) => {
            console.log(`[FAIL] ${test.name}`);
            console.log(`  Error: ${err.message}`);
            failed++;
            console.log('');
            resolve();
        });

        req.on('timeout', () => {
            console.log(`[FAIL] ${test.name}`);
            console.log(`  Error: Request timeout`);
            failed++;
            console.log('');
            req.destroy();
            resolve();
        });

        req.end();
    });
}

async function runTests() {
    console.log('TEST 1: Check API Endpoints\n');
    
    for (const test of tests) {
        await makeRequest(test);
    }

    // Test database
    console.log('TEST 2: Check Database');
    console.log('-----------------------------------');
    const fs = require('fs');
    if (fs.existsSync('db/predictions.db')) {
        const stats = fs.statSync('db/predictions.db');
        console.log('[PASS] Database file exists');
        console.log(`  Size: ${stats.size} bytes\n`);
    } else {
        console.log('[INFO] Database not created yet (will create on first prediction)\n');
    }

    // Test logs
    console.log('TEST 3: Check Logs');
    console.log('-----------------------------------');
    if (fs.existsSync('logs')) {
        const files = fs.readdirSync('logs').filter(f => f.endsWith('.log'));
        console.log('[PASS] Logs directory exists');
        console.log(`  Log files: ${files.length}`);
        files.forEach(f => {
            const content = fs.readFileSync(`logs/${f}`, 'utf8');
            console.log(`    - ${f}: ${content.split('\n').length} lines`);
        });
    } else {
        console.log('[INFO] Logs directory will be created on first request\n');
    }
    console.log('');

    // Summary
    console.log('====================================');
    console.log('TEST SUMMARY');
    console.log('====================================');
    console.log(`Passed: ${passed}`);
    console.log(`Failed: ${failed}`);
    console.log('');
    
    if (failed === 0) {
        console.log('SUCCESS: All tests passed!');
    } else {
        console.log(`WARNING: ${failed} test(s) failed`);
    }
    
    console.log('\nNext Steps:');
    console.log('  1. Open http://localhost:3000 in your browser');
    console.log('  2. Test drag-drop image upload');
    console.log('  3. View prediction results');
    console.log('  4. Check History tab');
    console.log('  5. View Labels tab');
    console.log('  6. Monitor statistics\n');

    process.exit(failed > 0 ? 1 : 0);
}

runTests();
