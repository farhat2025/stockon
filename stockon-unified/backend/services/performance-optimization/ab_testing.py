# backend/optimization/ab_testing.py

import os
from typing import Dict, List, Optional
from datetime import datetime, timedelta
import numpy as np
from scipy import stats
from supabase import create_client

class ABTestingEngine:
    """Automated A/B testing for agent optimization"""
    
    def __init__(self):
        self.db = create_client(
            os.getenv("SUPABASE_URL"),
            os.getenv("SUPABASE_KEY")
        )
        self.min_sample_size = 30
        self.confidence_level = 0.95
        
    def create_price_test(self, agent_id: str, base_price: float) -> Dict:
        """Create pricing A/B test"""
        
        print(f"\n💰 Creating price test for agent {agent_id}")
        
        # Generate price variants
        variants = {
            'control': {
                'price': base_price,
                'name': 'Current Price',
                'traffic_split': 0.25
            },
            'discount_20': {
                'price': base_price * 0.8,
                'name': '20% Discount',
                'traffic_split': 0.25
            },
            'premium_20': {
                'price': base_price * 1.2,
                'name': '20% Premium',
                'traffic_split': 0.25
            },
            'premium_50': {
                'price': base_price * 1.5,
                'name': '50% Premium',
                'traffic_split': 0.25
            }
        }
        
        # Create test in database
        test = self.db.table('ab_tests').insert({
            'agent_id': agent_id,
            'test_type': 'pricing',
            'variants_data': {
                name: {
                    **data,
                    'visitors': 0,
                    'conversions': 0,
                    'revenue': 0
                }
                for name, data in variants.items()
            },
            'status': 'running',
            'started_at': datetime.now().isoformat()
        }).execute()
        
        test_id = test.data[0]['id']
        
        print(f"✅ Price test created (ID: {test_id})")
        print(f"   Variants: {len(variants)}")
        print(f"   Duration: 14 days or 100+ conversions")
        
        return {
            'test_id': test_id,
            'test_type': 'pricing',
            'variants': variants,
            'duration_days': 14,
            'min_conversions': 100
        }
    
    def create_positioning_test(self, agent_id: str, agent_name: str) -> Dict:
        """Test different value propositions"""
        
        print(f"\n📢 Creating positioning test for {agent_name}")
        
        # Generate positioning variants using AI
        import anthropic
        claude = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
        
        prompt = f"""
        Generate 4 different value proposition headlines for this product:
        Product: {agent_name}
        
        Create:
        1. Feature-focused headline
        2. Benefit-focused headline
        3. Transformation-focused headline
        4. Question-focused headline
        
        Respond with JSON:
        {{
            "control": "current headline",
            "variant_a": "feature-focused",
            "variant_b": "benefit-focused",
            "variant_c": "transformation-focused"
        }}
        """
        
        try:
            response = claude.messages.create(
                model="claude-3-5-sonnet-20241022",
                max_tokens=500,
                messages=[{"role": "user", "content": prompt}]
            )
            
            import json
            headlines = json.loads(response.content[0].text)
        except:
            # Fallback headlines
            headlines = {
                "control": f"{agent_name} - Current Solution",
                "variant_a": f"Advanced {agent_name} Features",
                "variant_b": f"Save Time with {agent_name}",
                "variant_c": f"Transform Your Workflow"
            }
        
        # Create variants
        variants = {}
        for name, headline in headlines.items():
            variants[name] = {
                'headline': headline,
                'traffic_split': 1.0 / len(headlines),
                'visitors': 0,
                'conversions': 0,
                'revenue': 0
            }
        
        # Create test
        test = self.db.table('ab_tests').insert({
            'agent_id': agent_id,
            'test_type': 'positioning',
            'variants_data': variants,
            'status': 'running',
            'started_at': datetime.now().isoformat()
        }).execute()
        
        test_id = test.data[0]['id']
        
        print(f"✅ Positioning test created (ID: {test_id})")
        for name, data in variants.items():
            print(f"   {name}: {data['headline']}")
        
        return {
            'test_id': test_id,
            'test_type': 'positioning',
            'variants': variants,
            'duration_days': 7,
            'min_conversions': 50
        }
    
    def record_visitor(self, test_id: str, variant: str):
        """Record visitor to variant"""
        
        # Get test
        test = self.db.table('ab_tests').select('*').eq('id', test_id).execute()
        
        if not test.data:
            return
        
        test_data = test.data[0]
        variants = test_data['variants_data']
        
        # Increment visitor count
        if variant in variants:
            variants[variant]['visitors'] = variants[variant].get('visitors', 0) + 1
            
            # Update database
            self.db.table('ab_tests').update({
                'variants_data': variants
            }).eq('id', test_id).execute()
    
    def record_conversion(self, test_id: str, variant: str, revenue: float = 0):
        """Record conversion for variant"""
        
        test = self.db.table('ab_tests').select('*').eq('id', test_id).execute()
        
        if not test.data:
            return
        
        test_data = test.data[0]
        variants = test_data['variants_data']
        
        if variant in variants:
            variants[variant]['conversions'] = variants[variant].get('conversions', 0) + 1
            variants[variant]['revenue'] = variants[variant].get('revenue', 0) + revenue
            
            self.db.table('ab_tests').update({
                'variants_data': variants
            }).eq('id', test_id).execute()
            
            # Check if test should end
            self._check_test_completion(test_id)
    
    def analyze_test(self, test_id: str) -> Dict:
        """Analyze A/B test results with statistical significance"""
        
        print(f"\n📊 Analyzing test {test_id}...")
        
        # Get test data
        test = self.db.table('ab_tests').select('*').eq('id', test_id).execute()
        
        if not test.data:
            return {'error': 'Test not found'}
        
        test_data = test.data[0]
        variants = test_data['variants_data']
        
        # Calculate metrics for each variant
        results = {}
        
        for variant_name, data in variants.items():
            visitors = data.get('visitors', 0)
            conversions = data.get('conversions', 0)
            revenue = data.get('revenue', 0)
            
            conversion_rate = (conversions / visitors * 100) if visitors > 0 else 0
            revenue_per_visitor = revenue / visitors if visitors > 0 else 0
            
            results[variant_name] = {
                'visitors': visitors,
                'conversions': conversions,
                'revenue': revenue,
                'conversion_rate': conversion_rate,
                'revenue_per_visitor': revenue_per_visitor,
                'sample_size_adequate': visitors >= self.min_sample_size
            }
        
        # Find best variant by revenue per visitor
        best_variant = max(results.items(), key=lambda x: x[1]['revenue_per_visitor'])
        control = results.get('control', results[list(results.keys())[0]])
        
        # Statistical test: Compare best vs control
        if best_variant[0] != 'control':
            stat_test = self._two_proportion_ztest(
                control['conversions'], control['visitors'],
                best_variant[1]['conversions'], best_variant[1]['visitors']
            )
        else:
            stat_test = {'z_stat': 0, 'p_value': 1.0, 'significant': False}
        
        # Calculate improvement
        if control['revenue_per_visitor'] > 0:
            improvement = ((best_variant[1]['revenue_per_visitor'] - control['revenue_per_visitor']) / 
                          control['revenue_per_visitor'] * 100)
        else:
            improvement = 0
        
        # Determine recommendation
        if stat_test['significant'] and improvement > 5:
            recommendation = f"ADOPT {best_variant[0]}: {improvement:.1f}% improvement (significant)"
            should_adopt = True
        elif improvement > 10 and best_variant[1]['sample_size_adequate']:
            recommendation = f"CONSIDER {best_variant[0]}: {improvement:.1f}% improvement (not yet significant, needs more data)"
            should_adopt = False
        else:
            recommendation = "KEEP control: No significant improvement"
            should_adopt = False
        
        # Projected annual impact
        current_monthly_revenue = control['revenue_per_visitor'] * control['visitors'] * 30  # Assume 30 days
        projected_monthly_revenue = best_variant[1]['revenue_per_visitor'] * control['visitors'] * 30
        annual_impact = (projected_monthly_revenue - current_monthly_revenue) * 12
        
        analysis = {
            'test_id': test_id,
            'test_type': test_data['test_type'],
            'status': test_data['status'],
            'duration_days': (datetime.now() - datetime.fromisoformat(test_data['started_at'].replace('Z', '+00:00'))).days,
            'variants_results': results,
            'winner': best_variant[0],
            'improvement_pct': improvement,
            'statistical_test': stat_test,
            'recommendation': recommendation,
            'should_adopt': should_adopt,
            'projected_annual_impact': annual_impact,
            'confidence_level': (1 - stat_test['p_value']) * 100
        }
        
        print(f"\n✅ Analysis complete:")
        print(f"   Winner: {best_variant[0]}")
        print(f"   Improvement: {improvement:+.1f}%")
        print(f"   Significant: {stat_test['significant']}")
        print(f"   Recommendation: {recommendation}")
        
        return analysis
    
    def _two_proportion_ztest(self, x1: int, n1: int, x2: int, n2: int) -> Dict:
        """Two-proportion z-test for statistical significance"""
        
        if n1 == 0 or n2 == 0:
            return {'z_stat': 0, 'p_value': 1.0, 'significant': False}
        
        p1 = x1 / n1
        p2 = x2 / n2
        p_pool = (x1 + x2) / (n1 + n2)
        
        se = np.sqrt(p_pool * (1 - p_pool) * (1/n1 + 1/n2))
        
        if se == 0:
            return {'z_stat': 0, 'p_value': 1.0, 'significant': False}
        
        z = (p1 - p2) / se
        p_value = 2 * (1 - stats.norm.cdf(abs(z)))
        
        significant = p_value < (1 - self.confidence_level)
        
        return {
            'z_stat': z,
            'p_value': p_value,
            'significant': significant,
            'confidence': (1 - p_value) * 100
        }
    
    def _check_test_completion(self, test_id: str):
        """Check if test should be completed"""
        
        test = self.db.table('ab_tests').select('*').eq('id', test_id).execute()
        
        if not test.data:
            return
        
        test_data = test.data[0]
        
        # Check duration
        started = datetime.fromisoformat(test_data['started_at'].replace('Z', '+00:00'))
        days_running = (datetime.now().replace(tzinfo=started.tzinfo) - started).days
        
        # Check sample size
        variants = test_data['variants_data']
        total_conversions = sum(v.get('conversions', 0) for v in variants.values())
        
        # End conditions
        should_end = (
            days_running >= 14 or  # 14 days elapsed
            total_conversions >= 100  # 100+ total conversions
        )
        
        if should_end and test_data['status'] == 'running':
            # Analyze and complete
            analysis = self.analyze_test(test_id)
            
            # Mark as completed
            self.db.table('ab_tests').update({
                'status': 'completed',
                'completed_at': datetime.now().isoformat(),
                'winner': analysis['winner'],
                'improvement_pct': analysis['improvement_pct']
            }).eq('id', test_id).execute()
            
            # Auto-adopt if recommended
            if analysis['should_adopt']:
                self._adopt_variant(test_id, analysis['winner'])
    
    def _adopt_variant(self, test_id: str, variant_name: str):
        """Adopt winning variant"""
        
        test = self.db.table('ab_tests').select('*').eq('id', test_id).execute()
        
        if not test.data:
            return
        
        test_data = test.data[0]
        agent_id = test_data['agent_id']
        test_type = test_data['test_type']
        variant_data = test_data['variants_data'][variant_name]
        
        # Update agent based on test type
        if test_type == 'pricing':
            # Update agent pricing
            new_price = variant_data['price']
            
            self.db.table('portfolio_agents').update({
                'metrics': {
                    'price': new_price,
                    'price_updated_from_ab_test': test_id
                }
            }).eq('id', agent_id).execute()
            
            print(f"💰 Adopted new price: ${new_price}")
            
        elif test_type == 'positioning':
            # Update agent headline
            new_headline = variant_data['headline']
            
            self.db.table('portfolio_agents').update({
                'metrics': {
                    'headline': new_headline,
                    'headline_updated_from_ab_test': test_id
                }
            }).eq('id', agent_id).execute()
            
            print(f"📢 Adopted new headline: {new_headline}")
    
    def get_active_tests(self) -> List[Dict]:
        """Get all currently running tests"""
        
        tests = self.db.table('ab_tests').select('*').eq('status', 'running').execute()
        
        active_tests = []
        
        for test in tests.data:
            variants = test['variants_data']
            total_visitors = sum(v.get('visitors', 0) for v in variants.values())
            total_conversions = sum(v.get('conversions', 0) for v in variants.values())
            
            # Calculate days running
            started = datetime.fromisoformat(test['started_at'].replace('Z', '+00:00'))
            days_running = (datetime.now().replace(tzinfo=started.tzinfo) - started).days
            
            active_tests.append({
                'test_id': test['id'],
                'agent_id': test['agent_id'],
                'test_type': test['test_type'],
                'days_running': days_running,
                'total_visitors': total_visitors,
                'total_conversions': total_conversions,
                'variants_count': len(variants),
                'progress': min(100, (total_conversions / 100) * 100)  # Progress towards 100 conversions
            })
        
        return active_tests
    
    def auto_create_tests(self, agent_id: str) -> List[Dict]:
        """Automatically create relevant tests for an agent"""
        
        print(f"\n🧪 Auto-creating tests for agent {agent_id}")
        
        # Get agent details
        agent = self.db.table('portfolio_agents').select('*, agent_ideas(*)').eq(
            'id', agent_id
        ).execute()
        
        if not agent.data:
            return []
        
        agent_data = agent.data[0]
        idea = agent_data.get('agent_ideas', {})
        
        tests_created = []
        
        # 1. Price test (if agent has revenue)
        revenue = self.db.table('agent_revenue').select('*').eq(
            'portfolio_agent_id', agent_id
        ).order('date', desc=True).limit(1).execute()
        
        if revenue.data and revenue.data[0]['customers'] > 0:
            base_price = revenue.data[0]['mrr'] / revenue.data[0]['customers']
            price_test = self.create_price_test(agent_id, base_price)
            tests_created.append(price_test)
        
        # 2. Positioning test
        agent_name = agent_data['name']
        positioning_test = self.create_positioning_test(agent_id, agent_name)
        tests_created.append(positioning_test)
        
        print(f"✅ Created {len(tests_created)} tests")
        
        return tests_created