// Simple test to verify delete API works
// Open browser console and paste this code, then press Enter

async function testDelete() {
    const token = localStorage.getItem('token');
    const testItemId = 1; // Change this to an actual item ID from your inventory

    console.log('Testing delete for item ID:', testItemId);
    console.log('Token exists:', !!token);

    try {
        const response = await fetch(`http://localhost:5000/api/inventory/${testItemId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        const data = await response.json();
        console.log('Response status:', response.status);
        console.log('Response data:', data);

        if (response.ok) {
            alert('✅ DELETE WORKS! Item deleted successfully');
        } else {
            alert('❌ DELETE FAILED: ' + data.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('❌ ERROR: ' + error.message);
    }
}

// Run the test
testDelete();
