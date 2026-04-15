const db = require('./src/config/database');
const { Order, Employee } = db.models;

async function seed() {
    console.log("Starting data seed process...");
    try {
        await db.initialize();

        console.log("1. Seeding Employees...");
        const employees = [
            { employee_id: 'EMP001', name: 'Arun Kumar', first_name: 'Arun', last_name: 'Kumar', role: 'Driver', department: 'Logistics', status: 'Active', joining_date: '2022-01-15' },
            { employee_id: 'EMP002', name: 'Priya Sharma', first_name: 'Priya', last_name: 'Sharma', role: 'Warehouse Manager', department: 'Operations', status: 'Active', joining_date: '2021-06-20' },
            { employee_id: 'EMP003', name: 'Raj Patel', first_name: 'Raj', last_name: 'Patel', role: 'Supervisor', department: 'Management', status: 'Active', joining_date: '2020-03-10' },
            { employee_id: 'EMP004', name: 'Karthik S', first_name: 'Karthik', last_name: 'S', role: 'Driver', department: 'Logistics', status: 'On Leave', joining_date: '2023-02-05' },
            { employee_id: 'EMP005', name: 'Meena R', first_name: 'Meena', last_name: 'R', role: 'Analyst', department: 'Operations', status: 'Active', joining_date: '2022-11-01' },
        ];
        
        let empCount = 0;
        for (const emp of employees) {
            const [record, created] = await Employee.findOrCreate({
                where: { employee_id: emp.employee_id },
                defaults: emp
            });
            if (created) empCount++;
        }
        console.log(`Seeded ${empCount} new employees.`);

        console.log("2. Seeding Historical Orders (Last 30 days) for ML predictions...");
        const today = new Date();
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(today.getDate() - 30);
        
        let orderCount = 0;
        for (let i = 0; i < 30; i++) {
            // Simulate trend: weekend dips, slow linear growth
            const dayOfWeek = new Date(thirtyDaysAgo.getTime() + i * 24 * 60 * 60 * 1000).getDay();
            const baseOrders = (dayOfWeek === 0 || dayOfWeek === 6) ? 1 : 4; 
            const trend = Math.floor(i / 10); // slight growth over time
            const numOrders = baseOrders + trend + Math.floor(Math.random() * 2); 

            const targetDate = new Date(thirtyDaysAgo);
            targetDate.setDate(thirtyDaysAgo.getDate() + i);
            
            for (let j = 0; j < numOrders; j++) {
                const orderNum = `ORD-H-${i}-${j}`;
                const [record, created] = await Order.findOrCreate({
                    where: { order_id: orderNum },
                    defaults: {
                        customer_name: `Enterprise Client ${j + 1}`,
                        status: i > 27 ? 'Pending' : 'delivered', 
                        total_amount: Math.floor(Math.random() * 5000) + 1000,
                        subtotal: Math.floor(Math.random() * 4000) + 800,
                        tax_amount: Math.floor(Math.random() * 1000) + 200,
                        priority: 'normal',
                        created_at: targetDate,
                        updated_at: targetDate
                    }
                });
                if (created) orderCount++;
            }
        }
        
        console.log(`Seeded ${orderCount} historical orders.`);

        console.log("✅ Seeding complete!");
        process.exit(0);

    } catch (e) {
        console.error("Seeding error:", e);
        process.exit(1);
    }
}

seed();
