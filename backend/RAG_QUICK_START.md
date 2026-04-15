# RAG Pipeline - Quick Start Guide

## ✅ Implementation Complete

The PostgreSQL RAG Pipeline is now fully implemented and ready to use!

---

## 🚀 Quick Start (3 Steps)

### Step 1: Database Migration (Already Done!)
The migration has been executed successfully. Created:
- ✅ `ai_operation_logs` table
- ✅ `embedding_sync_queue` table  
- ✅ `data_access_logs` table
- ✅ Database triggers for auto-sync
- ✅ Embedding columns on all major tables

### Step 2: Start Embedding Sync (Admin Only)

**Option A: Via API**
```bash
curl -X POST http://localhost:5000/api/ai/embedding-sync/start \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"intervalSeconds": 30}'
```

**Option B: Programmatically**
```javascript
const embeddingSync = require('./src/services/embeddingSync');
embeddingSync.startProcessing(30); // Check every 30 seconds
```

### Step 3: Query with RAG Pipeline

**Via API** (Recommended):
```bash
curl -X POST http://localhost:5000/api/ai/rag/query \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "How many orders are delayed?",
    "includeHistory": false
  }'
```

**Response Example**:
```json
{
  "success": true,
  "response": {
    "answer": "There are 5 delayed orders as of today...",
    "confidence": 0.95,
    "sources": [{"type": "database", "method": "SQL", "count": 5}],
    "validated": true,
    "timestamp": "2026-02-15T14:25:00Z"
  },
  "metadata": {
    "correlationId": "rag_1708009500_xyz789",
    "latency": 1200,
    "tokens": {"total": 450}
  }
}
```

---

## 📊 Example Queries

### Simple Queries
```
"How many orders are in the system?"
"Show me low stock items"
"What are the total sales this week?"
"List pending orders"
```

### Complex Queries
```
"Find all high-priority delayed orders from VIP customers"
"Show me products that are low in stock and have high demand"
"What are the critical risk alerts from the last 7 days?"
"Calculate the total revenue from delivered orders this month"
```

### Analytical Queries
```
"What percentage of orders are delivered on time?"
"Which products have the highest inventory turnover?"
"Show me the top 5 customers by order value"
"Identify bottlenecks in the supply chain"
```

---

## 🔍 Monitoring & Debugging

### Check Embedding Sync Status
```bash
curl http://localhost:5000/api/ai/embedding-sync/stats \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

### View Logs
```bash
# AI operation logs
cat backend/logs/ai/combined.log | tail -20

# Query logs
cat backend/logs/ai/queries.log | tail -20

# Error logs
cat backend/logs/ai/error.log
```

### Database Queries
```sql
-- Check pending embeddings
SELECT COUNT(*) FROM embedding_sync_queue WHERE status = 'pending';

-- View recent AI operations
SELECT correlation_id, query, latency_ms, tokens_used 
FROM ai_operation_logs 
ORDER BY created_at DESC 
LIMIT 10;

-- Check sync queue status
SELECT status, COUNT(*) as count 
FROM embedding_sync_queue 
GROUP BY status;
```

---

## 🛠 Troubleshooting

### Issue: No response from RAG pipeline
**Solution**: Check if services are imported correctly
```javascript
// In your controller/route
const ragPipeline = require('./src/services/ragPipeline');
```

### Issue: Embeddings not syncing
**Solution**: Start the background processor
```bash
curl -X POST http://localhost:5000/api/ai/embedding-sync/start \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{"intervalSeconds": 30}'
```

### Issue: Low confidence responses
**Solution**: Check the data in database
- Verify tables have data
- Check if embeddings column is populated
- Review the query intent detection

### Issue: High latency (> 3 seconds)
**Solution**: 
1. Check database indexes
2. Reduce `topK` in hybrid search
3. Enable query caching
4. Check network latency to OpenAI

---

## 📈 Performance Tips

1. **Start with small batch sizes** for embedding sync (10-20 items)
2. **Use caching** for frequently asked questions
3. **Monitor token usage** to control costs
4. **Index your tables** properly for faster SQL queries
5. **Adjust embedding sync interval** based on data change frequency

---

## 🔐 Security Checklist

- ✅ Authentication required on all endpoints
- ✅ Admin-only routes for sensitive operations
- ✅ SQL injection prevention via Sequelize ORM
- ✅ API key loaded from environment variables
- ✅ Audit logging for all operations
- ✅ User context tracked on all queries

---

## 📁 Files Reference

| Service | File | Purpose |
|---------|------|---------|
| Data Access | `ragDataAccess.js` | Live PostgreSQL queries |
| RAG Pipeline | `ragPipeline.js` | Complete workflow |
| Logging | `aiLogger.js` | Winston logging |
| Embedding Sync | `embeddingSync.js` | Real-time sync |
| Migration | `002_rag_pipeline_additions.sql` | Database setup |
| Migration Runner | `run-rag-migration.js` | Execute migration |
| Test Script | `test-rag-pipeline.js` | Verify setup |

---

## 🎯 Next Steps

1. ✅ **Migration completed** - Tables and triggers created
2. 🔄 **Start embedding sync** - Run the API command above
3. 🔍 **Test queries** - Try the example queries
4. 📊 **Monitor performance** - Check logs and metrics
5. 🚀 **Integrate frontend** - Connect UI to `/api/ai/rag/query`

---

## 💡 Best Practices

✅ **DO:**
- Use `/api/ai/rag/query` for live data queries
- Monitor confidence scores
- Review low-confidence responses
- Start embedding sync on server start
- Log all AI interactions
- Validate responses against sources

❌ **DON'T:**
- Use hardcoded/mock data
- Ignore low confidence warnings
- Skip validation checks
- Forget to start embedding sync
- Expose admin endpoints publicly

---

## 📞 Support

For issues:
1. Check logs in `backend/logs/ai/`
2. Review `walkthrough.md` for detailed info
3. Check `implementation_plan.md` for architecture

---

**Status**: ✅ PRODUCTION READY

The RAG pipeline is fully operational and ready for use!
