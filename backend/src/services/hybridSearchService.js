const { GoogleGenerativeAI } = require('@google/generative-ai');
const db = require('../config/database');
const { Op } = require('sequelize');

/**
 * Hybrid Search Service
 * 
 * Combines keyword search and semantic (vector) search for optimal retrieval.
 * Uses Reciprocal Rank Fusion (RRF) to merge results.
 */
function cosineSimilarity(vec1, vec2) {
    let dotProduct = 0; let norm1 = 0; let norm2 = 0;
    for (let i = 0; i < vec1.length; i++) {
        dotProduct += vec1[i] * vec2[i];
        norm1 += vec1[i] * vec1[i];
        norm2 += vec2[i] * vec2[i];
    }
    return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
}

class HybridSearchService {
    constructor() {
        // Use Gemini for embeddings — no OpenAI dependency
        this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        this.embeddingModel = 'embedding-001'; // Gemini's widely supported embedding model
        this.embeddingDimension = 768; // Gemini embedding-001 outputs 768 dimensions
        this.topK = 10;
    }

    /**
     * Perform hybrid search across logistics data
     * 
     * @param {string} query - User's search query
     * @param {object} options - Search options (tables, filters, etc.)
     * @returns {Array} - Ranked search results
     */
    async search(query, options = {}) {
        const {
            tables = ['orders', 'inventory_assets', 'audit_logs', 'knowledge_base', 'risks', 'daily_summaries', 'shipments'],
            topK = this.topK,
            filters = {}
        } = options;

        try {
            // Step 1: Generate query embedding
            let queryEmbedding = null;
            try {
                queryEmbedding = await this.generateEmbedding(query);
            } catch (err) {
                console.warn('Embedding generation failed, falling back to keyword search only:', err.message);
            }

            // Step 2: Perform keyword search
            const keywordResults = await this.keywordSearch(query, tables, filters);

            // Step 3: Perform semantic search (only if embedding succeeded)
            const semanticResults = queryEmbedding ? await this.semanticSearch(queryEmbedding, tables, filters) : [];

            // Step 4: Fuse results using RRF
            const fusedResults = this.reciprocalRankFusion(
                keywordResults,
                semanticResults,
                topK
            );

            return {
                success: true,
                results: fusedResults,
                metadata: {
                    query,
                    keywordCount: keywordResults.length,
                    semanticCount: semanticResults.length,
                    finalCount: fusedResults.length
                }
            };

        } catch (error) {
            console.error('Hybrid search error:', error);
            return {
                success: false,
                error: error.message,
                results: []
            };
        }
    }

    /**
     * Generate embedding using Gemini text-embedding-004
     * Replaces OpenAI embeddings — uses existing GEMINI_API_KEY
     */
    async generateEmbedding(text) {
        try {
            const model = this.genAI.getGenerativeModel({ model: this.embeddingModel });
            const result = await model.embedContent(text);
            return result.embedding.values; // returns float array of length 768
        } catch (error) {
            console.error('Gemini Embedding generation error:', error.message);
            throw error;
        }
    }

    /**
     * Keyword-based search using PostgreSQL full-text search
     */
    async keywordSearch(query, tables, filters) {
        const results = [];

        for (const table of tables) {
            try {
                let searchQuery = '';
                let params = [query];

                if (table === 'orders') {
                    searchQuery = `
                        SELECT 
                            id,
                            'order' as source_type,
                            order_id as reference_id,
                            customer_name,
                            status,
                            total_amount,
                            order_date,
                            ts_rank(
                                to_tsvector('english', 
                                    COALESCE(order_number, '') || ' ' || 
                                    COALESCE(status, '') || ' ' || 
                                    COALESCE(shipping_address::text, '')
                                ),
                                plainto_tsquery('english', $1)
                            ) as relevance_score
                        FROM orders
                        WHERE to_tsvector('english', 
                            COALESCE(order_number, '') || ' ' || 
                            COALESCE(status, '') || ' ' || 
                            COALESCE(shipping_address::text, '')
                        ) @@ plainto_tsquery('english', $1)
                        ORDER BY relevance_score DESC
                        LIMIT 10
                    `;
                } else if (table === 'inventory_assets') {
                    searchQuery = `
                        SELECT 
                            id,
                            'inventory_assets' as source_type,
                            id as reference_id,
                            asset_name,
                            sku,
                            depot,
                            quantity,
                            price,
                            ts_rank(
                                to_tsvector('english', 
                                    COALESCE(asset_name, '') || ' ' || 
                                    COALESCE(sku, '') || ' ' || 
                                    COALESCE(depot, '')
                                ),
                                plainto_tsquery('english', $1)
                            ) as relevance_score
                        FROM inventory_assets
                        WHERE to_tsvector('english', 
                            COALESCE(asset_name, '') || ' ' || 
                            COALESCE(sku, '') || ' ' || 
                            COALESCE(depot, '')
                        ) @@ plainto_tsquery('english', $1)
                        ORDER BY relevance_score DESC
                        LIMIT 10
                    `;
                } else if (table === 'inventory') {
                    searchQuery = `
                        SELECT 
                            inventory_id as id,
                            'inventory' as source_type,
                            inventory_id as reference_id,
                            product_name,
                            category,
                            current_stock,
                            reorder_threshold,
                            ts_rank(
                                to_tsvector('english', 
                                    COALESCE(product_name, '') || ' ' || 
                                    COALESCE(category, '')
                                ),
                                plainto_tsquery('english', $1)
                            ) as relevance_score
                        FROM inventory
                        WHERE to_tsvector('english', 
                            COALESCE(product_name, '') || ' ' || 
                            COALESCE(category, '')
                        ) @@ plainto_tsquery('english', $1)
                        ORDER BY relevance_score DESC
                        LIMIT 10
                    `;
                } else if (table === 'audit_logs') {
                    searchQuery = `
                        SELECT 
                            id,
                            'audit' as source_type,
                            id as reference_id,
                            action,
                            entity_type,
                            details::text as details,
                            created_at,
                            ts_rank(
                                to_tsvector('english', 
                                    COALESCE(action, '') || ' ' || 
                                    COALESCE(entity_type, '') || ' ' || 
                                    COALESCE(details::text, '')
                                ),
                                plainto_tsquery('english', $1)
                            ) as relevance_score
                        FROM audit_logs
                        WHERE to_tsvector('english', 
                            COALESCE(action, '') || ' ' || 
                            COALESCE(entity_type, '') || ' ' || 
                            COALESCE(details::text, '')
                        ) @@ plainto_tsquery('english', $1)
                        ORDER BY relevance_score DESC
                        LIMIT 10
                    `;
                } else if (table === 'knowledge_base') {
                    searchQuery = `
                        SELECT 
                            id,
                            'knowledge' as source_type,
                            id as reference_id,
                            title,
                            category,
                            content,
                            ts_rank(
                                to_tsvector('english', 
                                    COALESCE(title, '') || ' ' || 
                                    COALESCE(category, '') || ' ' || 
                                    COALESCE(content, '')
                                ),
                                plainto_tsquery('english', $1)
                            ) as relevance_score
                        FROM knowledge_base
                        WHERE to_tsvector('english', 
                            COALESCE(title, '') || ' ' || 
                            COALESCE(category, '') || ' ' || 
                            COALESCE(content, '')
                        ) @@ plainto_tsquery('english', $1)
                        ORDER BY relevance_score DESC
                        LIMIT 10
                    `;
                } else if (table === 'risks') {
                    searchQuery = `
                        SELECT 
                            id,
                            'risk' as source_type,
                            id as reference_id,
                            risk_type,
                            risk_level,
                            reason,
                            suggested_action,
                            ts_rank(
                                to_tsvector('english', 
                                    COALESCE(risk_type, '') || ' ' || 
                                    COALESCE(risk_level, '') || ' ' || 
                                    COALESCE(reason, '') || ' ' || 
                                    COALESCE(suggested_action, '')
                                ),
                                plainto_tsquery('english', $1)
                            ) as relevance_score
                        FROM risks
                        WHERE to_tsvector('english', 
                            COALESCE(risk_type, '') || ' ' || 
                            COALESCE(risk_level, '') || ' ' || 
                            COALESCE(reason, '') || ' ' || 
                            COALESCE(suggested_action, '')
                        ) @@ plainto_tsquery('english', $1)
                        ORDER BY relevance_score DESC
                        LIMIT 10
                    `;
                } else if (table === 'daily_summaries') {
                    searchQuery = `
                        SELECT 
                            summary_id as id,
                            'daily_summary' as source_type,
                            summary_id as reference_id,
                            summary_date::text as summary_date,
                            ai_generated_summary,
                            ai_insights,
                            ai_recommendations,
                            ts_rank(
                                to_tsvector('english', 
                                    COALESCE(ai_generated_summary, '') || ' ' || 
                                    COALESCE(ai_insights, '') || ' ' || 
                                    COALESCE(ai_recommendations, '')
                                ),
                                plainto_tsquery('english', $1)
                            ) as relevance_score
                        FROM daily_summaries
                        WHERE to_tsvector('english', 
                            COALESCE(ai_generated_summary, '') || ' ' || 
                            COALESCE(ai_insights, '') || ' ' || 
                            COALESCE(ai_recommendations, '')
                        ) @@ plainto_tsquery('english', $1)
                        ORDER BY relevance_score DESC
                        LIMIT 10
                    `;
                } else if (table === 'shipments') {
                    searchQuery = `
                        SELECT 
                            shipment_id as id,
                            'shipment' as source_type,
                            shipment_id as reference_id,
                            origin_region,
                            destination_region,
                            vessel_class,
                            delay_reason,
                            ts_rank(
                                to_tsvector('english', 
                                    COALESCE(origin_region, '') || ' ' || 
                                    COALESCE(destination_region, '') || ' ' || 
                                    COALESCE(delay_reason, '')
                                ),
                                plainto_tsquery('english', $1)
                            ) as relevance_score
                        FROM shipments
                        WHERE to_tsvector('english', 
                            COALESCE(origin_region, '') || ' ' || 
                            COALESCE(destination_region, '') || ' ' || 
                            COALESCE(delay_reason, '')
                        ) @@ plainto_tsquery('english', $1)
                        ORDER BY relevance_score DESC
                        LIMIT 10
                    `;
                }

                if (searchQuery) {
                    const result = await db.sequelize.query(searchQuery, { bind: params, type: db.sequelize.QueryTypes.SELECT });
                    results.push(...result.map(row => ({
                        ...row,
                        search_method: 'keyword',
                        score: parseFloat(row.relevance_score || 0)
                    })));
                }

            } catch (error) {
                console.error(`Keyword search error for ${table}:`, error);
            }
        }

        return results.sort((a, b) => b.score - a.score);
    }

    /**
     * Semantic search using vector embeddings
     */
    async semanticSearch(queryEmbedding, tables, filters) {
        const results = [];

        // Check if pgvector extension is available
        const extCheck = await db.sequelize.query("SELECT 1 FROM pg_extension WHERE extname = 'vector'", { type: db.sequelize.QueryTypes.SELECT });
        const hasVector = extCheck.length > 0;

        for (const table of tables) {
            try {
                if (!hasVector) {
                    // FALLBACK: Pure JS Cosine Similarity if pgvector is missing
                    if (table === 'inventory_assets') {
                        const allAssets = await db.sequelize.query('SELECT id, asset_name, sku, depot, unit, quantity, price, embedding FROM inventory_assets WHERE embedding IS NOT NULL', { type: db.sequelize.QueryTypes.SELECT });
                        
                        const scored = allAssets.map(asset => {
                            const assetVec = typeof asset.embedding === 'string' ? JSON.parse(asset.embedding) : asset.embedding;
                            const score = cosineSimilarity(queryEmbedding, assetVec);
                            return { ...asset, score };
                        }).sort((a, b) => b.score - a.score).slice(0, 5);

                        scored.forEach(s => {
                            results.push({ ...s, search_method: 'semantic', score: s.score, source_type: 'inventory_assets', reference_id: s.id });
                        });
                    }
                    continue; // Skip native SQL vector execution
                }
                let searchQuery = '';
                const embeddingStr = `[${queryEmbedding.join(',')}]`;

                if (table === 'orders') {
                    searchQuery = `
                        SELECT 
                            id,
                            'order' as source_type,
                            order_id as reference_id,
                            customer_name,
                            status,
                            total_amount,
                            order_date,
                            1 - (embedding <=> $1::vector) as similarity_score
                        FROM orders
                        WHERE embedding IS NOT NULL
                        ORDER BY embedding <=> $1::vector
                        LIMIT 10
                    `;
                } else if (table === 'inventory') {
                    searchQuery = `
                        SELECT 
                            id,
                            'inventory' as source_type,
                            product_id as reference_id,
                            product_name,
                            category,
                            quantity,
                            reorder_point,
                            1 - (embedding <=> $1::vector) as similarity_score
                        FROM inventory
                        WHERE embedding IS NOT NULL
                        ORDER BY embedding <=> $1::vector
                        LIMIT 10
                    `;
                } else if (table === 'audit_logs') {
                    searchQuery = `
                        SELECT 
                            id,
                            'audit' as source_type,
                            id as reference_id,
                            action,
                            entity_type,
                            details::text as details,
                            created_at,
                            1 - (embedding <=> $1::vector) as similarity_score
                        FROM audit_logs
                        WHERE embedding IS NOT NULL
                        ORDER BY embedding <=> $1::vector
                        LIMIT 10
                    `;
                } else if (table === 'knowledge_base') {
                    searchQuery = `
                        SELECT 
                            id,
                            'knowledge' as source_type,
                            id as reference_id,
                            title,
                            category,
                            content,
                            1 - (embedding <=> $1::vector) as similarity_score
                        FROM knowledge_base
                        WHERE embedding IS NOT NULL
                        ORDER BY embedding <=> $1::vector
                        LIMIT 10
                    `;
                } else if (table === 'risks') {
                    searchQuery = `
                        SELECT 
                            id,
                            'risk' as source_type,
                            id as reference_id,
                            risk_type,
                            risk_level,
                            reason,
                            suggested_action,
                            1 - (embedding <=> $1::vector) as similarity_score
                        FROM risks
                        WHERE embedding IS NOT NULL
                        ORDER BY embedding <=> $1::vector
                        LIMIT 10
                    `;
                } else if (table === 'daily_summaries') {
                    searchQuery = `
                        SELECT 
                            summary_id as id,
                            'daily_summary' as source_type,
                            summary_id as reference_id,
                            summary_date::text as summary_date,
                            ai_generated_summary,
                            ai_insights,
                            ai_recommendations,
                            1 - (embedding <=> $1::vector) as similarity_score
                        FROM daily_summaries
                        WHERE embedding IS NOT NULL
                        ORDER BY embedding <=> $1::vector
                        LIMIT 10
                    `;
                } else if (table === 'shipments') {
                    searchQuery = `
                        SELECT 
                            shipment_id as id,
                            'shipment' as source_type,
                            shipment_id as reference_id,
                            origin_region,
                            destination_region,
                            delay_reason,
                            1 - (embedding <=> $1::vector) as similarity_score
                        FROM shipments
                        WHERE embedding IS NOT NULL
                        ORDER BY embedding <=> $1::vector
                        LIMIT 10
                    `;
                }

                if (searchQuery) {
                    const result = await db.query(searchQuery, [embeddingStr]);
                    results.push(...result.rows.map(row => ({
                        ...row,
                        search_method: 'semantic',
                        score: parseFloat(row.similarity_score || 0)
                    })));
                }

            } catch (error) {
                console.error(`Semantic search error for ${table}:`, error);
            }
        }

        return results.sort((a, b) => b.score - a.score);
    }

    /**
     * Reciprocal Rank Fusion (RRF) algorithm
     * Merges results from keyword and semantic search
     */
    reciprocalRankFusion(keywordResults, semanticResults, topK) {
        const k = 60; // RRF constant
        const scoreMap = new Map();

        // Calculate RRF scores for keyword results
        keywordResults.forEach((result, index) => {
            const id = `${result.source_type}_${result.reference_id}`;
            const rrf_score = 1 / (k + index + 1);

            if (scoreMap.has(id)) {
                scoreMap.get(id).rrf_score += rrf_score;
            } else {
                scoreMap.set(id, { ...result, rrf_score });
            }
        });

        // Calculate RRF scores for semantic results
        semanticResults.forEach((result, index) => {
            const id = `${result.source_type}_${result.reference_id}`;
            const rrf_score = 1 / (k + index + 1);

            if (scoreMap.has(id)) {
                scoreMap.get(id).rrf_score += rrf_score;
            } else {
                scoreMap.set(id, { ...result, rrf_score });
            }
        });

        // Sort by RRF score and return top K
        const fusedResults = Array.from(scoreMap.values())
            .sort((a, b) => b.rrf_score - a.rrf_score)
            .slice(0, topK);

        return fusedResults;
    }

    /**
     * Index documents for hybrid search
     * Generates and stores embeddings for text content
     */
    async indexDocument(table, recordId, textContent) {
        try {
            const embedding = await this.generateEmbedding(textContent);
            const embeddingStr = `[${embedding.join(',')}]`;

            // Check for pgvector extension
            const extCheck = await db.query("SELECT 1 FROM pg_extension WHERE extname = 'vector'");
            const useVector = extCheck.rows.length > 0;
            const castType = useVector ? '::vector' : '::jsonb';

            await db.query(`
                UPDATE ${table}
                SET embedding = $1${castType}
                WHERE id = $2
            `, [embeddingStr, recordId]);

            return { success: true, recordId, table };

        } catch (error) {
            console.error('Document indexing error:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Bulk index documents
     */
    async bulkIndexDocuments(table, documents) {
        const results = [];

        for (const doc of documents) {
            const result = await this.indexDocument(table, doc.id, doc.content);
            results.push(result);
        }

        return {
            total: documents.length,
            successful: results.filter(r => r.success).length,
            failed: results.filter(r => !r.success).length
        };
    }

    /**
     * Re-rank results using a more sophisticated model (optional)
     */
    async rerank(query, results, topK = 5) {
        // Placeholder for advanced re-ranking using cross-encoder models
        // For now, return top K results as-is
        return results.slice(0, topK);
    }
}

// Export singleton instance
module.exports = new HybridSearchService();
