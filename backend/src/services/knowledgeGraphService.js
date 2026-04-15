const db = require('../config/database');

/**
 * Knowledge Graph Service
 * 
 * Manages supply chain knowledge graph using Apache AGE on PostgreSQL.
 * Models relationships between suppliers, products, warehouses, shipments, etc.
 */
class KnowledgeGraphService {
    constructor() {
        this.graphName = 'logistics_graph';
        this.initialized = false;
    }

    /**
     * Initialize the knowledge graph
     */
    async initialize() {
        if (this.initialized) return;

        try {
            // Load AGE extension
            await db.query(`CREATE EXTENSION IF NOT EXISTS age`);

            // Set search path
            await db.query(`SET search_path = ag_catalog, "$user", public`);

            // Create graph if doesn't exist
            try {
                await db.query(`SELECT create_graph($1)`, [this.graphName]);
                console.log(`✓ Created knowledge graph: ${this.graphName}`);
            } catch (error) {
                if (error.message.includes('already exists')) {
                    console.log(`✓ Knowledge graph already exists: ${this.graphName}`);
                } else {
                    throw error;
                }
            }

            this.initialized = true;

        } catch (error) {
            console.error('Knowledge graph initialization error:', error);
            throw error;
        }
    }

    /**
     * Create a node in the knowledge graph
     */
    async createNode(label, properties) {
        await this.initialize();

        try {
            const propsStr = JSON.stringify(properties);

            const query = `
                SELECT * FROM cypher($1, $$
                    CREATE (n:${label} $2)
                    RETURN n
                $$) as (node agtype);
            `;

            const result = await db.query(query, [this.graphName, propsStr]);
            return result.rows[0];

        } catch (error) {
            console.error('Create node error:', error);
            throw error;
        }
    }

    /**
     * Create a relationship between nodes
     */
    async createRelationship(fromLabel, fromProps, relationType, toLabel, toProps, relProps = {}) {
        await this.initialize();

        try {
            const fromPropsStr = JSON.stringify(fromProps);
            const toPropsStr = JSON.stringify(toProps);
            const relPropsStr = JSON.stringify(relProps);

            const query = `
                SELECT * FROM cypher($1, $$
                    MATCH (a:${fromLabel} $2), (b:${toLabel} $3)
                    CREATE (a)-[r:${relationType} $4]->(b)
                    RETURN r
                $$) as (relationship agtype);
            `;

            const result = await db.query(query, [
                this.graphName,
                fromPropsStr,
                toPropsStr,
                relPropsStr
            ]);

            return result.rows[0];

        } catch (error) {
            console.error('Create relationship error:', error);
            throw error;
        }
    }

    /**
     * Build knowledge graph from relational data
     */
    async buildFromDatabase() {
        await this.initialize();

        try {
            // Step 1: Create Product nodes
            const products = await db.query(`
                SELECT id, asset_name, unit, current_stock
                FROM inventory_assets 
                LIMIT 100
            `);

            for (const product of products.rows) {
                await this.createNode('Product', {
                    asset_id: product.id,
                    name: product.asset_name,
                    unit: product.unit
                });
            }

            // Step 2: Create Warehouse nodes
            // Assuming warehouse data exists
            await this.createNode('Warehouse', {
                warehouse_id: 1,
                location: 'Main Warehouse',
                capacity: 10000
            });

            // Step 3: Create relationships (Product) -[:STORED_IN]-> (Warehouse)
            for (const product of products.rows) {
                await this.createRelationship(
                    'Product',
                    { asset_id: product.id },
                    'STORED_IN',
                    'Warehouse',
                    { warehouse_id: 1 },
                    { current_stock: product.current_stock }
                );
            }

            console.log('✓ Knowledge graph built from database');
            return { success: true, nodeCount: products.rows.length };

        } catch (error) {
            console.error('Build graph error:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Query the knowledge graph using Cypher
     */
    async query(cypherQuery) {
        await this.initialize();

        try {
            const query = `
                SELECT * FROM cypher($1, $$
                    ${cypherQuery}
                $$) as (result agtype);
            `;

            const result = await db.query(query, [this.graphName]);
            return result.rows;

        } catch (error) {
            console.error('Graph query error:', error);
            throw error;
        }
    }

    /**
     * Find shortest path between two nodes
     */
    async findShortestPath(fromLabel, fromProps, toLabel, toProps) {
        await this.initialize();

        const fromPropsStr = JSON.stringify(fromProps);
        const toPropsStr = JSON.stringify(toProps);

        const cypherQuery = `
            MATCH path = shortestPath((a:${fromLabel} ${fromPropsStr})-[*]-(b:${toLabel} ${toPropsStr}))
            RETURN path
        `;

        return await this.query(cypherQuery);
    }

    /**
     * Find all relationships for a node
     */
    async findRelationships(label, properties) {
        await this.initialize();

        const propsStr = JSON.stringify(properties);

        const cypherQuery = `
            MATCH (n:${label} ${propsStr})-[r]->(m)
            RETURN n, r, m
        `;

        return await this.query(cypherQuery);
    }

    /**
     * Analyze supply chain impact
     * Find all downstream dependencies
     */
    async analyzeImpact(nodeLabel, nodeProps, maxDepth = 3) {
        await this.initialize();

        const propsStr = JSON.stringify(nodeProps);

        const cypherQuery = `
            MATCH path = (start:${nodeLabel} ${propsStr})-[*1..${maxDepth}]->(affected)
            RETURN affected, length(path) as depth
            ORDER BY depth
        `;

        return await this.query(cypherQuery);
    }

    /**
     * Find bottlenecks in the supply chain
     */
    async findBottlenecks() {
        await this.initialize();

        const cypherQuery = `
            MATCH (n)-[r]->()
            WITH n, count(r) as connectionCount
            WHERE connectionCount > 5
            RETURN n, connectionCount
            ORDER BY connectionCount DESC
            LIMIT 10
        `;

        return await this.query(cypherQuery);
    }

    /**
     * Sync relational database changes to graph
     */
    async syncEntity(entityType, entityId, entityData) {
        await this.initialize();

        try {
            // Check if node exists
            const exists = await this.query(`
                MATCH (n:${entityType} {entity_id: ${entityId}})
                RETURN n
            `);

            if (exists.length > 0) {
                // Update existing node
                const propsStr = JSON.stringify(entityData);
                await this.query(`
                    MATCH (n:${entityType} {entity_id: ${entityId}})
                    SET n += ${propsStr}
                    RETURN n
                `);
            } else {
                // Create new node
                await this.createNode(entityType, { entity_id: entityId, ...entityData });
            }

            // Log sync
            await db.query(`
                INSERT INTO knowledge_graph_sync (entity_type, entity_id, sync_status)
                VALUES ($1, $2, 'synced')
                ON CONFLICT (entity_type, entity_id) 
                DO UPDATE SET last_synced = NOW(), sync_status = 'synced'
            `, [entityType, entityId]);

            return { success: true };

        } catch (error) {
            console.error('Sync entity error:', error);

            // Log failure
            await db.query(`
                INSERT INTO knowledge_graph_sync (entity_type, entity_id, sync_status)
                VALUES ($1, $2, 'failed')
                ON CONFLICT (entity_type, entity_id) 
                DO UPDATE SET sync_status = 'failed'
            `, [entityType, entityId]);

            return { success: false, error: error.message };
        }
    }
}

// Export singleton instance
module.exports = new KnowledgeGraphService();
