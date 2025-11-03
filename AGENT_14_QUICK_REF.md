# Agent #14: Marketplace Manager - Quick Reference

## Deployment URLs
- **Frontend**: https://0fi6qkrl6shx.space.minimax.io
- **Edge Function**: https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/agent-14-marketplace
- **Function ID**: fb44c5b2-9bd6-464b-9e64-0dd2320df00f

## API Endpoints

### 1. Browse Agents
```bash
GET /agent-14-marketplace?method=browse&category=BUSINESS&persona_type=FOUNDER&page=1&limit=12
```

**Parameters**:
- `category`: BUSINESS | TECHNICAL | FINANCIAL | MARKETING
- `persona_type`: FOUNDER | DEVELOPER | INVESTOR | EXPLORER
- `search_query`: text search
- `min_price`: minimum token price
- `max_price`: maximum token price
- `featured_only`: true | false
- `page`: page number (default: 1)
- `limit`: results per page (default: 12)

**Response**:
```json
{
  "agents": [...],
  "pagination": {
    "page": 1,
    "limit": 12,
    "total": 14,
    "pages": 2
  }
}
```

### 2. Get Personalized Recommendations
```bash
GET /agent-14-marketplace?method=recommendations&user_id=USER_ID&context=PERSONA_MATCH
```

**Parameters**:
- `user_id`: UUID of user
- `context`: PERSONA_MATCH | SEARCH | SIMILAR_USERS

**Response**:
```json
{
  "recommendations": [
    {
      "id": 14,
      "agent_name": "Marketplace Manager",
      "recommendation_score": 1.0,
      "recommendation_reason": "Perfectly suited for founder persona..."
    }
  ],
  "context": "PERSONA_MATCH",
  "total": 7
}
```

### 3. Get Agent Details
```bash
GET /agent-14-marketplace?method=agent-details&agent_id=1
```

**Response**:
```json
{
  "agent": {...},
  "similar_agents": [...],
  "reviews": [...],
  "stats": {
    "total_reviews": 5,
    "average_rating": 4.8,
    "total_usage": 1250
  }
}
```

### 4. AI-Enhanced Search
```bash
GET /agent-14-marketplace?method=ai-search&query=business%20validation&persona_type=FOUNDER
```

**Response**:
```json
{
  "results": [...],
  "query_enhanced": {
    "categories": ["BUSINESS"],
    "keywords": ["business", "validation"],
    "search_type": "semantic"
  },
  "insights": {
    "query_analysis": {
      "total_results": 5,
      "categories_found": ["BUSINESS", "FINANCIAL"],
      "price_range": {"min": 12.75, "max": 25.00}
    },
    "recommendations": [...]
  }
}
```

### 5. Get Analytics
```bash
GET /agent-14-marketplace?method=analytics&agent_id=14&timeframe=7d
```

**Parameters**:
- `agent_id`: specific agent (optional, omit for all)
- `timeframe`: 24h | 7d | 30d

**Response**:
```json
{
  "analytics": [...],
  "summary": {
    "total_views": 1330,
    "total_clicks": 522,
    "total_conversions": 67,
    "total_revenue": "1943.00",
    "conversion_rate": "5.04%",
    "timeframe": "7d"
  }
}
```

## Database Tables

### marketplace_agents
```sql
SELECT id, agent_name, category, token_price, rating, usage_count, is_featured
FROM marketplace_agents
WHERE is_active = true
ORDER BY rating DESC, usage_count DESC;
```

### marketplace_user_preferences
```sql
SELECT user_id, persona_type, preferred_categories, budget_range_min, budget_range_max
FROM marketplace_user_preferences
WHERE user_id = 'USER_ID';
```

### agent_recommendations
```sql
SELECT agent_id, recommendation_score, reason, context, created_at
FROM agent_recommendations
WHERE user_id = 'USER_ID' AND viewed = false
ORDER BY recommendation_score DESC;
```

### agent_reviews
```sql
SELECT rating, title, review_text, use_case, helpful_votes
FROM agent_reviews
WHERE agent_id = AGENT_ID
ORDER BY created_at DESC;
```

### marketplace_analytics
```sql
SELECT date, views, searches, conversions, revenue_generated
FROM marketplace_analytics
WHERE agent_id = AGENT_ID AND date >= CURRENT_DATE - INTERVAL '7 days'
ORDER BY date DESC;
```

## Frontend Component Usage

### Import and Use MarketplaceBrowser
```typescript
import MarketplaceBrowser from './components/MarketplaceBrowser';

function App() {
  return (
    <div>
      <MarketplaceBrowser />
    </div>
  );
}
```

### Component Props
```typescript
// No props required - fully self-contained
<MarketplaceBrowser />
```

## Demo Data

### Users
- `11111111-1111-1111-1111-111111111111` (FOUNDER, prefers BUSINESS/FINANCIAL)
- `22222222-2222-2222-2222-222222222222` (DEVELOPER, prefers TECHNICAL)
- `33333333-3333-3333-3333-333333333333` (INVESTOR, prefers FINANCIAL)
- `44444444-4444-4444-4444-444444444444` (EXPLORER, prefers BUSINESS/TECHNICAL)

### Featured Agents
1. Marketplace Manager (#14) - $29.00, 4.9★
2. Cloud Infrastructure Manager (#9) - $42.00, 4.9★
3. Smart Contract Custodian (#4) - $25.00, 4.9★
4. AI Project Validator (#1) - $15.50, 4.8★
5. Risk Assessment Analyst (#5) - $22.00, 4.8★
6. Full Stack Developer (#7) - $35.00, 4.7★
7. Data Science Analyst (#12) - $38.50, 4.8★

### Categories
- **BUSINESS**: 4 agents (validation, strategy, discovery)
- **TECHNICAL**: 4 agents (development, infrastructure, analytics)
- **FINANCIAL**: 3 agents (investment, risk, contracts)
- **MARKETING**: 2 agents (content, social media)

## Common Use Cases

### 1. Browse All Agents for a Persona
```bash
curl 'https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/agent-14-marketplace?method=browse&persona_type=FOUNDER&limit=20'
```

### 2. Search for Specific Agent Type
```bash
curl 'https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/agent-14-marketplace?method=browse&search_query=validation'
```

### 3. Get Budget-Conscious Recommendations
```bash
curl 'https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/agent-14-marketplace?method=browse&min_price=10&max_price=20&featured_only=false'
```

### 4. Find Similar Agents
```bash
curl 'https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/agent-14-marketplace?method=agent-details&agent_id=1'
# Returns similar agents in the same category
```

### 5. Track Agent Performance
```bash
curl 'https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/agent-14-marketplace?method=analytics&agent_id=14&timeframe=30d'
```

## Testing Commands

### Test Browse
```bash
curl -s 'https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/agent-14-marketplace?method=browse&limit=3' | jq '.agents[] | {name: .agent_name, price: .token_price, rating: .rating}'
```

### Test Recommendations
```bash
curl -s 'https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/agent-14-marketplace?method=recommendations&user_id=11111111-1111-1111-1111-111111111111' | jq '.recommendations[] | {name: .agent_name, score: .recommendation_score}'
```

### Test Search
```bash
curl -s 'https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/agent-14-marketplace?method=ai-search&query=business%20development' | jq '.results[] | {name: .agent_name, category: .category}'
```

### Test Analytics
```bash
curl -s 'https://uarsjurrcchaxxrvqgcm.supabase.co/functions/v1/agent-14-marketplace?method=analytics&timeframe=7d' | jq '.summary'
```

## Troubleshooting

### Issue: No results returned
**Solution**: Check filters - may be too restrictive. Try removing filters one by one.

### Issue: Recommendations empty
**Solution**: Ensure user has preferences set in `marketplace_user_preferences` table.

### Issue: Agent details not loading
**Solution**: Verify `agent_id` exists in `marketplace_agents` table and `is_active = true`.

### Issue: Analytics showing zeros
**Solution**: Check date range - analytics data seeded for current date and previous day only.

## Performance Tips

1. **Use Pagination**: Don't request all agents at once, use page/limit parameters
2. **Cache Results**: Frontend caches browsed agents in state
3. **Debounce Search**: Implement 300ms delay on search input
4. **Lazy Load Details**: Only fetch agent details when modal opens
5. **Optimize Filters**: Apply multiple filters in one request vs sequential

## Security Notes

- All endpoints use RLS (Row Level Security)
- Anon key required for all requests
- No sensitive data exposed in responses
- User preferences protected by user_id matching
- Rate limiting handled by Supabase infrastructure

## Quick Start Checklist

- [ ] Access frontend at https://0fi6qkrl6shx.space.minimax.io
- [ ] Navigate to "Marketplace" tab
- [ ] Try Browse mode with different filters
- [ ] Switch to Personalized mode for recommendations
- [ ] Click "Details" on an agent card
- [ ] Test search functionality
- [ ] Check pagination controls

## Support

For issues or questions:
- Check `/workspace/AGENT_14_COMPLETE.md` for full documentation
- Review edge function code at `/workspace/supabase/functions/agent-14-marketplace/index.ts`
- Inspect component at `/workspace/stockon-unified/apps/stockon-agent/src/components/MarketplaceBrowser.tsx`
