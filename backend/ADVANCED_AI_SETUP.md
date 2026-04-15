# Advanced AI Assistant - Setup Guide

## Prerequisites

- PostgreSQL 15+ 
- Node.js 18+
- OpenAI API key

## 1. Install PostgreSQL Extensions

```sql
-- Connect to your database
\c logistics_platform

-- Install required extensions
CREATE EXTENSION IF NOT EXISTS vector;
CREATE EXTENSION IF NOT EXISTS age;

-- Verify installations
SELECT * FROM pg_extension WHERE extname IN ('vector', 'age');
```

## 2. Run Database Migration

```bash
# From backend directory
psql -U your_user -d logistics_platform -f src/database/migrations/001_ai_assistant_schema.sql
```

## 3. Install Dependencies

```bash
cd backend
npm install
```

## 4. Configure Environment Variables

Add to `.env`:

```bash
# OpenAI Configuration
OPENAI_API_KEY=your-openai-api-key-here

# Database (if not already configured)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=logistics_platform
DB_USER=your_db_user
DB_PASSWORD=your_db_password
```

## 5. Start Services

```bash
# Start backend
npm start
```

## 6. Initialize Systems

### Initialize Knowledge Graph
```bash
curl -X POST http://localhost:5000/api/ai/knowledge-graph/build \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json"
```

### Start Auto-Optimization
```bash
curl -X POST http://localhost:5000/api/ai/optimization/start \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"intervalMinutes": 60}'
```

## 7. Test the System

### Execute Agentic Workflow
```bash
curl -X POST http://localhost:5000/api/ai/workflow/execute \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "How many orders are delayed and what is the total revenue this week?",
    "context": {}
  }'
```

### Perform Hybrid Search
```bash
curl -X POST http://localhost:5000/api/ai/search/hybrid \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "shipment delays in January",
    "tables": ["orders", "audit_logs"],
    "topK": 5
  }'
```

### Check Performance Metrics
```bash
curl http://localhost:5000/api/ai/evaluation/performance?days=7 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### View Cost Summary
```bash
curl http://localhost:5000/api/ai/cost/summary?days=30 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 8. Admin Features

### Create Prompt Version
```bash
curl -X POST http://localhost:5000/api/ai/prompts/version \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "promptName": "system_query",
    "promptText": "You are a logistics AI assistant...",
    "systemMessage": "Be helpful and accurate",
    "temperature": 0.7,
    "maxTokens": 500,
    "description": "Main system query prompt"
  }'
```

### Get Pending Reviews
```bash
curl http://localhost:5000/api/ai/review/pending?limit=10 \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### Submit Review
```bash
curl -X POST http://localhost:5000/api/ai/review/submit \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "queueId": 1,
    "action": "approved",
    "feedback": "Response is accurate"
  }'
```

## API Endpoints Summary

### Core Features
- `POST /api/ai/workflow/execute` - Execute agentic workflow
- `POST /api/ai/search/hybrid` - Hybrid search

### Evaluation & Monitoring (Admin)
- `GET /api/ai/evaluation/performance` - Performance metrics
- `GET /api/ai/evaluation/report` - Evaluation report

### Cost Management (Admin)
- `GET /api/ai/cost/summary` - Cost summary
- `GET /api/ai/cost/budget` - Budget status
- `GET /api/ai/cost/optimizations` - Optimization recommendations

### Prompt Management (Admin)
- `POST /api/ai/prompts/version` - Create version
- `POST /api/ai/prompts/activate` - Activate version
- `GET /api/ai/prompts/:name/versions` - List versions
- `POST /api/ai/prompts/:name/rollback` - Rollback

### Review Queue (Admin)
- `GET /api/ai/review/pending` - Get pending reviews
- `POST /api/ai/review/submit` - Submit review
- `GET /api/ai/review/stats` - Review statistics

### Auto-Optimization (Admin)
- `POST /api/ai/optimization/start` - Start monitoring
- `POST /api/ai/optimization/stop` - Stop monitoring
- `GET /api/ai/optimization/history` - Optimization history

### Knowledge Graph
- `POST /api/ai/knowledge-graph/query` - Cypher query
- `POST /api/ai/knowledge-graph/build` - Build graph
- `POST /api/ai/knowledge-graph/analyze-impact` - Impact analysis

## Troubleshooting

### Vector extension not found
```bash
# Install pgvector
git clone https://github.com/pgvector/pgvector.git
cd pgvector
make
make install
```

### AGE extension issues
```bash
# Install Apache AGE
# See: https://age.apache.org/
```

### High API costs
- Check `/api/ai/cost/summary`
- Review `/api/ai/cost/optimizations`
- Consider using `gpt-4o-mini` instead of `gpt-4o`
- Implement caching for frequent queries

## Next Steps

1. Create initial prompt versions
2. Set up budget alerts
3. Configure auto-optimization thresholds
4. Index existing data for hybrid search
5. Build knowledge graph from your data
6. Set up admin review workflow

## Support

For issues or questions, check the logs and review the implementation documentation.
