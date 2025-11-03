# backend/automation/pivot_engine.py

import os
from typing import Dict, List, Optional
from datetime import datetime, timedelta
from supabase import create_client
import anthropic

class PivotEngine:
    """Try pivots before killing struggling agents"""
    
    def __init__(self):
        self.db = create_client(
            os.getenv("SUPABASE_URL"),
            os.getenv("SUPABASE_KEY")
        )
        self.claude = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
        
        # Pivot strategies
        self.pivot_types = {
            'pricing_pivot': {
                'cost': 20,
                'timeframe_days': 14,
                'success_probability': 0.40
            },
            'market_pivot': {
                'cost': 30,
                'timeframe_days': 7,
                'success_probability': 0.35
            },
            'feature_pivot': {
                'cost': 100,
                'timeframe_days': 14,
                'success_probability': 0.45
            },
            'distribution_pivot': {
                'cost': 20,
                'timeframe_days': 21,
                'success_probability': 0.30
            },
            'positioning_pivot': {
                'cost': 15,
                'timeframe_days': 7,
                'success_probability': 0.35
            }
        }
    
    def evaluate_pivot_opportunities(self, agent_id: str) -> List[Dict]:
        """Analyze which pivots might save a struggling agent"""
        
        print(f"\n🔄 Evaluating pivot opportunities for agent {agent_id}")
        
        # Get agent data
        agent = self.db.table('portfolio_agents').select('*, agent_ideas(*)').eq(
            'id', agent_id
        ).execute()
        
        if not agent.data:
            return []
        
        agent_data = agent.data[0]
        idea = agent_data.get('agent_ideas', {})
        
        # Get current metrics
        revenue = self.db.table('agent_revenue').select('*').eq(
            'portfolio_agent_id', agent_id
        ).order('date', desc=True).limit(30).execute()
        
        if not revenue.data:
            return []
        
        current_metrics = {
            'customers': revenue.data[0]['customers'],
            'mrr': revenue.data[0]['mrr'],
            'profit': revenue.data[0]['profit']
        }
        
        # AI analysis of what's wrong
        diagnosis = self._diagnose_problems(agent_data, idea, current_metrics, revenue.data)
        
        # Generate pivot recommendations
        pivots = self._generate_pivot_recommendations(diagnosis, agent_data, idea, current_metrics)
        
        # Rank by expected value
        pivots = sorted(pivots, key=lambda x: x['expected_value'], reverse=True)
        
        print(f"\n✅ Found {len(pivots)} potential pivots:")
        for i, pivot in enumerate(pivots[:3], 1):
            print(f"   {i}. {pivot['type']}: {pivot['description']}")
            print(f"      Expected value: ${pivot['expected_value']:.0f}, Success prob: {pivot['success_probability']*100:.0f}%")
        
        return pivots
    
    def _diagnose_problems(self, agent: Dict, idea: Dict, metrics: Dict, 
                          revenue_history: List[Dict]) -> Dict:
        """Use AI to diagnose what's wrong"""
        
        prompt = f"""
        Diagnose why this AI agent business is struggling:
        
        Agent: {agent['name']}
        Description: {idea.get('description', '')}
        Category: {idea.get('category', '')}
        
        Current Metrics:
        - Customers: {metrics['customers']}
        - MRR: ${metrics['mrr']}
        - Profit: ${metrics['profit']}
        
        Days Live: {(datetime.now() - datetime.fromisoformat(agent['deployed_at'].replace('Z', '+00:00'))).days}
        
        Historical Trend:
        {self._format_revenue_trend(revenue_history[:7])}
        
        What are the likely problems? Consider:
        1. Wrong target market?
        2. Poor product-market fit?
        3. Pricing issues?
        4. Distribution/marketing problems?
        5. Feature gaps?
        6. Positioning/messaging issues?
        
        Respond with JSON:
        {{
            "primary_problem": "...",
            "secondary_problems": ["...", "..."],
            "root_cause": "...",
            "recommended_pivots": ["pricing", "market", "feature", "distribution", "positioning"]
        }}
        """
        
        try:
            response = self.claude.messages.create(
                model="claude-3-5-sonnet-20241022",
                max_tokens=1000,
                messages=[{"role": "user", "content": prompt}]
            )
            
            import json
            return json.loads(response.content[0].text)
        except:
            # Fallback diagnosis
            return {
                "primary_problem": "Low customer acquisition",
                "secondary_problems": ["Pricing too high", "Poor marketing"],
                "root_cause": "Product-market fit issues",
                "recommended_pivots": ["pricing", "market", "positioning"]
            }
    
    def _format_revenue_trend(self, recent_revenue: List[Dict]) -> str:
        """Format revenue trend for AI"""
        lines = []
        for r in recent_revenue:
            lines.append(f"  {r['date']}: {r['customers']} customers, ${r['mrr']} MRR")
        return '\n'.join(lines)
    
    def _generate_pivot_recommendations(self, diagnosis: Dict, agent: Dict, 
                                       idea: Dict, current_metrics: Dict) -> List[Dict]:
        """Generate specific pivot recommendations"""
        
        pivots = []
        
        for pivot_type in diagnosis['recommended_pivots']:
            if pivot_type not in self.pivot_types:
                continue
            
            pivot_config = self.pivot_types[pivot_type]
            
            # Generate specific pivot plan
            pivot_plan = self._create_pivot_plan(pivot_type, agent, idea, diagnosis)
            
            # Calculate expected value
            success_prob = pivot_config['success_probability']
            cost = pivot_config['cost']
            
            # If successful, assume agent reaches $500 MRR
            potential_value = 500 * 12 * 3  # MRR * 12 months * 3x multiple
            expected_value = success_prob * potential_value - cost
            
            pivots.append({
                'type': pivot_type,
                'description': pivot_plan['description'],
                'implementation': pivot_plan['implementation'],
                'cost': cost,
                'timeframe_days': pivot_config['timeframe_days'],
                'success_probability': success_prob,
                'expected_value': expected_value,
                'metrics_to_track': pivot_plan['metrics_to_track']
            })
        
        return pivots
    
    def _create_pivot_plan(self, pivot_type: str, agent: Dict, 
                          idea: Dict, diagnosis: Dict) -> Dict:
        """Create detailed pivot plan"""
        
        if pivot_type == 'pricing_pivot':
            return {
                'description': 'Switch to freemium model',
                'implementation': 'Offer free tier with basic features, charge for premium',
                'metrics_to_track': ['free_signups', 'free_to_paid_conversion', 'mrr']
            }
        
        elif pivot_type == 'market_pivot':
            return {
                'description': 'Target B2B instead of B2C',
                'implementation': 'Reposition messaging for business use cases, increase pricing 2x',
                'metrics_to_track': ['b2b_signups', 'deal_size', 'sales_cycle']
            }
        
        elif pivot_type == 'feature_pivot':
            # Use AI to determine killer feature
            prompt = f"""
            Based on this diagnosis: {diagnosis['primary_problem']}
            
            What ONE feature would make this product significantly better?
            Product: {agent['name']}
            
            Respond with JSON:
            {{
                "feature_name": "...",
                "description": "...",
                "implementation_steps": ["...", "..."]
            }}
            """
            
            try:
                response = self.claude.messages.create(
                    model="claude-3-5-sonnet-20241022",
                    max_tokens=500,
                    messages=[{"role": "user", "content": prompt}]
                )
                
                import json
                feature = json.loads(response.content[0].text)
            except:
                # Fallback feature
                feature = {
                    "feature_name": "Analytics Dashboard",
                    "description": "Add comprehensive analytics and reporting",
                    "implementation_steps": ["Design dashboard", "Implement tracking", "Add reports"]
                }
            
            return {
                'description': f"Add killer feature: {feature['feature_name']}",
                'implementation': ', '.join(feature['implementation_steps']),
                'metrics_to_track': ['feature_usage', 'retention_improvement', 'nps_score']
            }
        
        elif pivot_type == 'distribution_pivot':
            return {
                'description': 'Switch from paid ads to content marketing',
                'implementation': 'Pause ads, create 10 high-value blog posts, focus on SEO',
                'metrics_to_track': ['organic_traffic', 'content_conversions', 'cac_reduction']
            }
        
        elif pivot_type == 'positioning_pivot':
            return {
                'description': 'Reposition as premium/luxury offering',
                'implementation': 'Update messaging, increase price 2x, target high-end customers',
                'metrics_to_track': ['perception_shift', 'customer_quality', 'ltv']
            }
        
        return {}
    
    def execute_pivot(self, agent_id: str, pivot_type: str) -> Dict:
        """Execute a pivot strategy"""
        
        print(f"\n🔄 Executing {pivot_type} pivot for agent {agent_id}")
        
        # Get pivot plan
        pivots = self.evaluate_pivot_opportunities(agent_id)
        pivot = next((p for p in pivots if p['type'] == pivot_type), None)
        
        if not pivot:
            return {'error': 'Pivot type not found'}
        
        # Get current metrics (baseline)
        revenue = self.db.table('agent_revenue').select('*').eq(
            'portfolio_agent_id', agent_id
        ).order('date', desc=True).limit(1).execute()
        
        metrics_before = revenue.data[0] if revenue.data else {}
        
        # Record pivot attempt
        pivot_record = self.db.table('pivot_attempts').insert({
            'agent_id': agent_id,
            'pivot_type': pivot_type,
            'description': pivot['description'],
            'cost': pivot['cost'],
            'metrics_before': metrics_before,
            'started_at': datetime.now().isoformat()
        }).execute()
        
        pivot_id = pivot_record.data[0]['id']
        
        # Execute pivot (in production, this would actually make changes)
        self._implement_pivot(agent_id, pivot)
        
        print(f"✅ Pivot initiated (ID: {pivot_id})")
        print(f"   Description: {pivot['description']}")
        print(f"   Timeframe: {pivot['timeframe_days']} days")
        print(f"   Cost: ${pivot['cost']}")
        
        # Schedule follow-up evaluation
        evaluation_date = datetime.now() + timedelta(days=pivot['timeframe_days'])
        
        return {
            'pivot_id': pivot_id,
            'agent_id': agent_id,
            'pivot_type': pivot_type,
            'description': pivot['description'],
            'cost': pivot['cost'],
            'evaluation_date': evaluation_date.isoformat(),
            'metrics_to_track': pivot['metrics_to_track']
        }
    
    def _implement_pivot(self, agent_id: str, pivot: Dict):
        """Actually implement the pivot changes"""
        
        # In production, this would:
        # - Update agent configuration
        # - Modify pricing
        # - Change marketing messages
        # - Deploy new features
        # - Update website copy
        
        # For now, just log it
        pass
    
    def evaluate_pivot_results(self, pivot_id: str) -> Dict:
        """Evaluate if pivot was successful"""
        
        print(f"\n📊 Evaluating pivot results for {pivot_id}")
        
        # Get pivot record
        pivot = self.db.table('pivot_attempts').select('*').eq('id', pivot_id).execute()
        
        if not pivot.data:
            return {'error': 'Pivot not found'}
        
        pivot_data = pivot.data[0]
        agent_id = pivot_data['agent_id']
        
        # Get current metrics
        revenue = self.db.table('agent_revenue').select('*').eq(
            'portfolio_agent_id', agent_id
        ).order('date', desc=True).limit(1).execute()
        
        metrics_after = revenue.data[0] if revenue.data else {}
        metrics_before = pivot_data['metrics_before']
        
        # Calculate improvement
        improvement = {
            'customers': metrics_after.get('customers', 0) - metrics_before.get('customers', 0),
            'mrr': metrics_after.get('mrr', 0) - metrics_before.get('mrr', 0),
            'profit': metrics_after.get('profit', 0) - metrics_before.get('profit', 0)
        }
        
        # Determine success
        success = (
            improvement['customers'] >= 5 or
            improvement['mrr'] >= 100 or
            improvement['profit'] >= 50
        )
        
        # Update pivot record
        self.db.table('pivot_attempts').update({
            'completed_at': datetime.now().isoformat(),
            'success': success,
            'metrics_after': metrics_after
        }).eq('id', pivot_id).execute()
        
        result = 'SUCCESS ✅' if success else 'FAILED ❌'
        
        print(f"\n{result}")
        print(f"   Customers: {improvement['customers']:+d}")
        print(f"   MRR: ${improvement['mrr']:+.2f}")
        print(f"   Profit: ${improvement['profit']:+.2f}")
        
        if success:
            print(f"\n🎉 Pivot successful! Agent saved from kill list.")
        else:
            print(f"\n💀 Pivot failed. Consider proceeding with kill decision.")
        
        return {
            'pivot_id': pivot_id,
            'pivot_type': pivot_data['pivot_type'],
            'success': success,
            'metrics_before': metrics_before,
            'metrics_after': metrics_after,
            'improvement': improvement,
            'recommendation': 'Keep agent' if success else 'Proceed with kill'
        }
    
    def get_pivot_history(self, agent_id: str) -> List[Dict]:
        """Get pivot history for an agent"""
        
        pivots = self.db.table('pivot_attempts').select('*').eq('agent_id', agent_id).order(
            'started_at', desc=True
        ).execute()
        
        return pivots.data
    
    def auto_suggest_pivots_for_struggling_agents(self) -> List[Dict]:
        """Automatically suggest pivots for all struggling agents"""
        
        print("\n🔄 Auto-suggesting pivots for struggling agents...")
        
        # Get agents that might need pivots
        agents = self.db.table('portfolio_agents').select('*').eq('status', 'active').execute()
        
        suggestions = []
        
        for agent in agents.data:
            # Get recent performance
            revenue = self.db.table('agent_revenue').select('*').eq(
                'portfolio_agent_id', agent['id']
            ).order('date', desc=True).limit(7).execute()
            
            if not revenue.data:
                continue
            
            recent_mrr = revenue.data[0]['mrr']
            recent_customers = revenue.data[0]['customers']
            
            # Check if struggling (low MRR, declining customers)
            is_struggling = (
                recent_mrr < 200 or  # Less than $200 MRR
                recent_customers < 10  # Less than 10 customers
            )
            
            if is_struggling:
                # Check if already attempted pivots recently
                recent_pivots = self.db.table('pivot_attempts').select('*').eq(
                    'agent_id', agent['id']
                ).gte('started_at', (datetime.now() - timedelta(days=30)).isoformat()).execute()
                
                if not recent_pivots.data:  # No recent pivots
                    pivot_opportunities = self.evaluate_pivot_opportunities(agent['id'])
                    
                    if pivot_opportunities:
                        best_pivot = pivot_opportunities[0]
                        
                        suggestions.append({
                            'agent_id': agent['id'],
                            'agent_name': agent['name'],
                            'current_mrr': recent_mrr,
                            'current_customers': recent_customers,
                            'recommended_pivot': best_pivot,
                            'urgency': 'HIGH' if recent_mrr < 100 else 'MEDIUM'
                        })
        
        print(f"✅ Found {len(suggestions)} agents needing pivot suggestions")
        
        return suggestions
    
    def bulk_execute_recommended_pivots(self, suggestions: List[Dict]) -> Dict:
        """Execute recommended pivots for multiple agents"""
        
        print(f"\n🔄 Bulk executing {len(suggestions)} recommended pivots...")
        
        executed = []
        total_cost = 0
        
        for suggestion in suggestions:
            agent_id = suggestion['agent_id']
            pivot = suggestion['recommended_pivot']
            
            # Execute if expected value is positive and cost is reasonable
            if pivot['expected_value'] > 0 and pivot['cost'] <= 100:
                result = self.execute_pivot(agent_id, pivot['type'])
                
                if 'error' not in result:
                    executed.append(result)
                    total_cost += pivot['cost']
        
        print(f"✅ Bulk pivot execution complete:")
        print(f"   Pivots executed: {len(executed)}")
        print(f"   Total cost: ${total_cost}")
        
        return {
            'pivots_executed': len(executed),
            'total_cost': total_cost,
            'execution_details': executed,
            'estimated_success_rate': 0.35  # 35% average success rate
        }