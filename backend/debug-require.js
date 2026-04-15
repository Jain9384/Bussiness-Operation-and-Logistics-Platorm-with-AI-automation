console.log('1. Starting debug-require.js');
try {
    console.log('2. Requiring ragDataAccess...');
    const ragDataAccess = require('./src/services/ragDataAccess');
    console.log('   ✓ Success');

    console.log('3. Requiring hybridSearchService...');
    const hybridSearchService = require('./src/services/hybridSearchService');
    console.log('   ✓ Success');

    console.log('4. Requiring embeddingSync...');
    const embeddingSync = require('./src/services/embeddingSync');
    console.log('   ✓ Success');

    console.log('5. Requiring ragPipeline...');
    const ragPipeline = require('./src/services/ragPipeline');
    console.log('   ✓ Success');

    console.log('6. All requires successful!');
    process.exit(0);
} catch (err) {
    console.error('❌ Fail:', err.message);
    console.error(err.stack);
    process.exit(1);
}
