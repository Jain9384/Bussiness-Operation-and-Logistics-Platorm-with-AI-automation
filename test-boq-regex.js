const query = "Build BOQ for 2500 sqft house";
const sqftMatch = query.match(/(\d+)\s*(?:sqft|sft|square feet|sq ft|sq\. ft\.)/i);
const sqft = sqftMatch ? parseInt(sqftMatch[1]) : null;

console.log('Query:', query);
console.log('Match:', sqftMatch);
console.log('Sqft:', sqft);

if (sqft === 2500) {
    console.log('SUCCESS: Regex works correctly.');
} else {
    console.log('FAILURE: Regex did not match expected value.');
}
