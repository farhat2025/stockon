-- Financial Analyzer Agent #72 - Test Queries

-- 1. Verify all tables exist
SELECT table_name, 
       (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name) as column_count
FROM information_schema.tables t
WHERE table_schema = 'public' 
  AND table_name IN ('fin_agents', 'fin_investors', 'fin_investments', 'fin_performance_history')
ORDER BY table_name;

-- 2. Check sample data
SELECT 'Agents' as table_name, COUNT(*) as record_count FROM fin_agents
UNION ALL
SELECT 'Investors', COUNT(*) FROM fin_investors
UNION ALL
SELECT 'Investments', COUNT(*) FROM fin_investments
UNION ALL
SELECT 'Performance History', COUNT(*) FROM fin_performance_history;

-- 3. View all investors with their portfolios
SELECT 
    i.id,
    i.name,
    i.email,
    i.total_investment,
    i.current_portfolio_value,
    i.overall_roi,
    i.diversification_score,
    i.sharpe_ratio,
    COUNT(inv.id) as investment_count
FROM fin_investors i
LEFT JOIN fin_investments inv ON inv.investor_id = i.id
GROUP BY i.id, i.name, i.email, i.total_investment, i.current_portfolio_value, 
         i.overall_roi, i.diversification_score, i.sharpe_ratio
ORDER BY i.id;

-- 4. View investments with calculated ROI
SELECT 
    inv.id,
    i.name as investor_name,
    inv.asset_type,
    inv.asset_name,
    inv.initial_amount,
    inv.current_value,
    ROUND((inv.current_value - inv.initial_amount), 2) as roi,
    ROUND(((inv.current_value - inv.initial_amount) / inv.initial_amount * 100), 2) as roi_percentage,
    inv.purchase_date
FROM fin_investments inv
JOIN fin_investors i ON i.id = inv.investor_id
ORDER BY investor_name, roi_percentage DESC;

-- 5. Asset type distribution
SELECT 
    asset_type,
    COUNT(*) as count,
    ROUND(SUM(initial_amount), 2) as total_invested,
    ROUND(SUM(current_value), 2) as total_current_value,
    ROUND((SUM(current_value) - SUM(initial_amount)) / SUM(initial_amount) * 100, 2) as avg_roi_percentage
FROM fin_investments
GROUP BY asset_type
ORDER BY avg_roi_percentage DESC;

-- 6. Best and worst performing investments
(SELECT 'BEST' as performance_type, asset_name, asset_type, 
        ROUND(((current_value - initial_amount) / initial_amount * 100), 2) as roi_percentage
 FROM fin_investments
 ORDER BY roi_percentage DESC
 LIMIT 5)
UNION ALL
(SELECT 'WORST' as performance_type, asset_name, asset_type,
        ROUND(((current_value - initial_amount) / initial_amount * 100), 2) as roi_percentage
 FROM fin_investments
 ORDER BY roi_percentage ASC
 LIMIT 5);

-- 7. Check Financial Analyzer Agent
SELECT * FROM fin_agents WHERE type = 'financial_analyzer';

-- 8. Manual ROI calculation test (should match database values)
SELECT 
    asset_name,
    initial_amount,
    current_value,
    roi as stored_roi,
    ROUND((current_value - initial_amount), 2) as calculated_roi,
    roi_percentage as stored_roi_pct,
    ROUND(((current_value - initial_amount) / initial_amount * 100), 2) as calculated_roi_pct,
    CASE 
        WHEN ABS(roi - (current_value - initial_amount)) < 0.01 THEN 'MATCH'
        ELSE 'MISMATCH'
    END as validation
FROM fin_investments
LIMIT 10;
