const app = require('../src/index'); // Import the express app

function print(path, layer) {
    if (layer.route) {
        layer.route.stack.forEach(print.bind(null, path + (layer.route.path || '')));
    } else if (layer.name === 'router' && layer.handle.stack) {
        layer.handle.stack.forEach(print.bind(null, path + (layer.regexp.source.replace('\\/?', '').replace('(?=\\/|$)', '').replace('^', '').replace('\\/', '/'))));
    } else if (layer.method) {
        console.log('%s /api%s', layer.method.toUpperCase(), path);
    }
}

console.log('--- Listing Registered Routes ---');
app._router.stack.forEach(print.bind(null, ''));
console.log('--- End of Routes ---');
process.exit(0);
