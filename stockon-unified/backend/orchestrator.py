# backend/orchestrator.py

import os
from typing import Dict, List
from datetime import datetime
from supabase import create_client

class StockonOrchestrator:
    """Master orchestrator that connects all systems"""
    
    def __init__(self):
        self.db = create_client(
            os.getenv("SUPABASE_URL"),
            os.getenv("SUPABASE_KEY")
        )
        
        # Initialize all engines
        from backend.ml.success_predictor import AgentSuccessPredictor
        from backend.portfolio.optimizer import PortfolioOptimizer
        from backend.optimization.ab_testing import ABTestingEngine
        from backend.monetization.bundling_engine import BundlingEngine
        from backend.factory.white_label_automator import WhiteLabelAutomator
        from backend.marketing.auto_acquisition import AutoAcquisitionEngine
        from backend.automation.pivot_engine import PivotEngine
        from backend.automation.kill_rules import KillRulesEngine
        from backend.automation.scale_rules import ScaleRulesEngine
        
        self.ml_predictor = AgentSuccessPredictor()
        self.optimizer = PortfolioOptimizer()
        self.ab_tester = ABTestingEngine()
        self.bundler = BundlingEngine()
        self.white_labeler = WhiteLabelAutomator()
        self.marketer = AutoAcquisitionEngine()
        self.pivot_engine = PivotEngine()
        self.kill_engine = KillRulesEngine()
        self.scale_engine = ScaleRulesEngine()
    
    def full_agent_lifecycle(self, idea: Dict, initial_budget: float = 100) -> Dict:
        """Complete agent lifecycle from idea to scale"""
        
        print("\n" + "="*60)
        print("🚀 STOCKON AGENT LIFECYCLE: FULL AUTOMATION")
        print("="*60)
        
        lifecycle_log = {
            'idea': idea,
            'stages': [],
            'total_invested': 0,
            'current_value': 0,
            'roi': 0
        }
        
        # STAGE 1: ML Prediction
        print("\n📊 STAGE 1: ML Prediction")
        prediction = self.ml_predictor.predict_success(idea)
        lifecycle_log['stages'].append({
            'stage': 'ml_prediction',
            'result': prediction
        })
        
        if prediction['recommendation'] == 'SKIP':
            print(f"❌ ML Model recommends SKIP: {prediction['success_probability']:.1f}% success probability")
            lifecycle_log['final_decision'] = 'rejected_by_ml'
            return lifecycle_log
        
        print(f"✅ ML Prediction: {prediction['success_probability']:.1f}% success probability")
        
        # STAGE 2: Validation
        print("\n🔍 STAGE 2: Validation")
        from backend.validation.idea_validator import IdeaValidator
        validator = IdeaValidator()
        
        # Create idea in database first
        idea_record = self.db.table('agent_ideas').insert({
            'name': idea['name'],
            'description': idea['description'],
            'category': idea['category'],
            'target_market': idea['target_market'],
            'pricing_model': idea['pricing_model'],
            'score': prediction['success_probability'],
            'status': 'validating',
            'source': 'orchestrator'
        }).execute()
        
        idea_id = idea_record.data[0]['id']
        
        validation_result = validator.validate_idea(idea_id)
        lifecycle_log['stages'].append({
            'stage': 'validation',
            'result': validation_result,
            'cost': validation_result.cost
        })
        lifecycle_log['total_invested'] += validation_result.cost
        
        if not validation_result.passed:
            print(f"❌ Validation failed: {validation_result.recommendation}")
            lifecycle_log['final_decision'] = 'failed_validation'
            return lifecycle_log
        
        print(f"✅ Validation passed: {validation_result.recommendation}")
        
        # STAGE 3: Build Agent
        print("\n🏗️  STAGE 3: Build Agent")
        from backend.factory.agent_builder import AgentBuilder
        builder = AgentBuilder()
        
        agent = builder.build_agent(idea_id)
        lifecycle_log['stages'].append({
            'stage': 'build',
            'result': agent,
            'cost': initial_budget
        })
        lifecycle_log['total_invested'] += initial_budget
        
        print(f"✅ Agent built and deployed: {agent['deployment_url']}")
        
        # STAGE 4: Setup Marketing
        print("\n🎯 STAGE 4: Setup Auto-Marketing")
        marketing_budget = 100  # $100/month marketing budget
        marketing = self.marketer.setup_self_marketing(agent['id'], marketing_budget)
        lifecycle_log['stages'].append({
            'stage': 'marketing_setup',
            'result': marketing
        })
        
        print(f"✅ Marketing configured: {len(marketing['marketing_stack'])} channels")
        
        # STAGE 5: A/B Testing
        print("\n🧪 STAGE 5: A/B Testing")
        # Get base price
        base_price = idea['pricing_model'].get('price', 29)
        price_test = self.ab_tester.create_price_test(agent['id'], base_price)
        lifecycle_log['stages'].append({
            'stage': 'ab_testing',
            'result': price_test
        })
        
        print(f"✅ A/B tests created: {len(price_test['variants'])} variants")
        
        # STAGE 6: Monitor & Optimize (30-90 days)
        print("\n⏱️  STAGE 6: Monitoring Phase (30-90 days)")
        print("   - Daily performance tracking")
        print("   - Weekly pivot checks")
        print("   - Monthly kill/scale evaluation")
        
        # STAGE 7: Scale or Kill Decision
        print("\n⚖️  STAGE 7: Scale/Kill Decision (after 90 days)")
        print("   This would run automatically after 90 days...")
        
        # Simulate future state
        simulated_mrr = prediction['predicted_monthly_revenue']
        simulated_customers = simulated_mrr / base_price if base_price > 0 else 0
        
        lifecycle_log['current_value'] = simulated_mrr * 12 * 3  # ARR * 3x multiple
        lifecycle_log['roi'] = ((lifecycle_log['current_value'] - lifecycle_log['total_invested']) / 
                               lifecycle_log['total_invested'] * 100) if lifecycle_log['total_invested'] > 0 else 0
        
        if simulated_mrr >= 1000:
            print(f"\n🚀 SCALE DECISION: Agent hitting ${simulated_mrr:.0f} MRR")
            print("   → White-labeling across 10 niches")
            print("   → Allocating $2,000 scaling budget")
            
            # White-label
            white_labels = self.white_labeler.auto_white_label(agent['id'])
            lifecycle_log['stages'].append({
                'stage': 'white_label',
                'result': white_labels
            })
            
            # Additional value from white-labels
            lifecycle_log['current_value'] += white_labels['projections']['annual_value'] / 12 * 3
            
        elif simulated_mrr >= 200:
            print(f"\n📈 HOLD DECISION: Agent at ${simulated_mrr:.0f} MRR")
            print("   → Continue optimizing")
            print("   → Run more A/B tests")
            
        elif simulated_mrr < 50:
            print(f"\n🔄 PIVOT DECISION: Agent only at ${simulated_mrr:.0f} MRR")
            pivots = self.pivot_engine.evaluate_pivot_opportunities(agent['id'])
            
            if pivots:
                print(f"   → Trying pivot: {pivots[0]['type']}")
                pivot_result = self.pivot_engine.execute_pivot(agent['id'], pivots[0]['type'])
                lifecycle_log['stages'].append({
                    'stage': 'pivot',
                    'result': pivot_result
                })
            else:
                print("   → No viable pivots, proceeding to kill")
                lifecycle_log['final_decision'] = 'killed'
        
        print("\n" + "="*60)
        print("📊 LIFECYCLE SUMMARY")
        print("="*60)
        print(f"Total Invested: ${lifecycle_log['total_invested']:,.2f}")
        print(f"Current Value: ${lifecycle_log['current_value']:,.2f}")
        print(f"ROI: {lifecycle_log['roi']:,.1f}%")
        print(f"Stages Completed: {len(lifecycle_log['stages'])}")
        
        return lifecycle_log
    
    def daily_portfolio_automation(self):
        """Run daily automated tasks"""
        
        print("\n🤖 DAILY AUTOMATION SEQUENCE")
        print("="*60)
        
        # 1. Update all agent metrics
        print("\n1️⃣  Updating agent metrics...")
        from backend.portfolio.performance_tracker import PerformanceTracker
        tracker = PerformanceTracker()
        tracker.update_all_agents()
        
        # 2. Check kill rules
        print("\n2️⃣  Checking kill rules...")
        kill_candidates = self.kill_engine.check_all_agents()
        
        if kill_candidates:
            print(f"   ⚠️  {len(kill_candidates)} kill candidates identified")
        
        # 3. Check scale rules
        print("\n3️⃣  Checking scale rules...")
        scale_candidates = self.scale_engine.check_all_agents()
        
        if scale_candidates:
            print(f"   🚀 {len(scale_candidates)} scale candidates identified")
        
        # 4. Execute content marketing
        print("\n4️⃣  Executing content marketing...")
        agents = self.db.table('portfolio_agents').select('*').eq('status', 'active').execute()
        for agent in agents.data[:5]:  # Limit to 5 per day
            try:
                self.marketer.execute_content_marketing(agent['id'])
            except:
                pass
        
        # 5. Check A/B test completions
        print("\n5️⃣  Checking A/B tests...")
        tests = self.db.table('ab_tests').select('*').eq('status', 'running').execute()
        for test in tests.data:
            self.ab_tester._check_test_completion(test['id'])
        
        # 6. Health alerts
        print("\n6️⃣  Checking health alerts...")
        from backend.analytics.dashboard_data import DashboardDataAggregator
        aggregator = DashboardDataAggregator()
        alerts = aggregator.get_alerts()
        
        if alerts:
            print(f"   ⚠️  {len(alerts)} alerts")
        
        print("\n✅ Daily automation complete")
    
    def monthly_optimization(self):
        """Monthly portfolio rebalancing and optimization"""
        
        print("\n📅 MONTHLY OPTIMIZATION SEQUENCE")
        print("="*60)
        
        # 1. Rebalance portfolio
        print("\n1️⃣  Rebalancing portfolio...")
        from backend.portfolio.rebalancer import PortfolioRebalancer
        rebalancer = PortfolioRebalancer()
        rebalance_results = rebalancer.monthly_rebalance()
        
        # 2. Identify bundle opportunities
        print("\n2️⃣  Identifying bundle opportunities...")
        bundles = self.bundler.identify_bundle_opportunities()
        
        # 3. Find white-label candidates
        print("\n3️⃣  Finding white-label candidates...")
        wl_candidates = self.white_labeler.identify_white_label_candidates()
        
        # Auto white-label successful agents
        for candidate in wl_candidates:
            self.white_labeler.auto_white_label(candidate['agent_id'])
        
        # 4. Retrain ML models
        print("\n4️⃣  Retraining ML models...")
        self.ml_predictor.train_from_historical_data()
        
        # 5. Generate monthly report
        print("\n5️⃣  Generating monthly report...")
        from backend.analytics.report_generator import ReportGenerator
        generator = ReportGenerator()
        report_file = generator.generate_monthly_report()
        generator.email_weekly_report('team@stockon.com')
        
        print("\n✅ Monthly optimization complete")
    
    def intelligent_pivot_sequence(self, agent_id: str) -> Dict:
        """Try multiple pivots in sequence for struggling agents"""
        
        print(f"\n🔄 Intelligent pivot sequence for agent {agent_id}")
        
        pivot_attempts = []
        max_attempts = 3
        
        for attempt in range(max_attempts):
            print(f"\n   Pivot Attempt {attempt + 1}/{max_attempts}")
            
            # Get pivot suggestions
            pivot_opportunities = self.pivot_engine.evaluate_pivot_opportunities(agent_id)
            
            if not pivot_opportunities:
                print("   No more pivot opportunities")
                break
            
            # Try the best pivot
            best_pivot = pivot_opportunities[0]
            pivot_result = self.pivot_engine.execute_pivot(agent_id, best_pivot['type'])
            
            # Wait for results (simulated)
            import time
            time.sleep(1)  # In production, wait for actual timeframe
            
            # Evaluate results
            evaluation = self.pivot_engine.evaluate_pivot_results(pivot_result['pivot_id'])
            pivot_attempts.append(evaluation)
            
            if evaluation['success']:
                print(f"   ✅ Pivot {attempt + 1} successful! Agent saved.")
                break
            else:
                print(f"   ❌ Pivot {attempt + 1} failed. Trying next...")
        
        # Final decision
        any_success = any(p['success'] for p in pivot_attempts)
        
        final_decision = {
            'agent_id': agent_id,
            'pivot_attempts': pivot_attempts,
            'total_attempts': len(pivot_attempts),
            'successful_pivots': sum(1 for p in pivot_attempts if p['success']),
            'final_recommendation': 'SAVE' if any_success else 'KILL',
            'total_pivot_cost': sum(p.get('cost', 0) for p in pivot_attempts)
        }
        
        if any_success:
            print(f"\n🎉 Agent saved after {len(pivot_attempts)} pivot attempts!")
        else:
            print(f"\n💀 All pivots failed. Recommend killing agent.")
        
        return final_decision
    
    def portfolio_health_check(self) -> Dict:
        """Comprehensive portfolio health assessment"""
        
        print("\n🏥 PORTFOLIO HEALTH CHECK")
        print("="*50)
        
        # Get all agents
        agents = self.db.table('portfolio_agents').select('*').execute()
        
        health_status = {
            'total_agents': len(agents.data),
            'healthy_agents': 0,
            'struggling_agents': 0,
            'failing_agents': 0,
            'agents_needing_attention': [],
            'portfolio_metrics': {},
            'recommendations': []
        }
        
        for agent in agents.data:
            # Get recent performance
            revenue = self.db.table('agent_revenue').select('*').eq(
                'portfolio_agent_id', agent['id']
            ).order('date', desc=True).limit(7).execute()
            
            if not revenue.data:
                continue
            
            recent_mrr = revenue.data[0]['mrr']
            recent_customers = revenue.data[0]['customers']
            
            # Classify health
            if recent_mrr >= 500 and recent_customers >= 20:
                health_status['healthy_agents'] += 1
            elif recent_mrr >= 100 and recent_customers >= 5:
                health_status['struggling_agents'] += 1
            else:
                health_status['failing_agents'] += 1
                health_status['agents_needing_attention'].append({
                    'agent_id': agent['id'],
                    'agent_name': agent['name'],
                    'mrr': recent_mrr,
                    'customers': recent_customers,
                    'status': 'failing'
                })
        
        # Generate recommendations
        if health_status['failing_agents'] > 0:
            health_status['recommendations'].append(
                f"Consider pivots for {health_status['failing_agents']} failing agents"
            )
        
        if health_status['healthy_agents'] > 3:
            health_status['recommendations'].append(
                f"White-label {health_status['healthy_agents']} successful agents"
            )
        
        print(f"✅ Health check complete:")
        print(f"   Healthy: {health_status['healthy_agents']}")
        print(f"   Struggling: {health_status['struggling_agents']}")
        print(f"   Failing: {health_status['failing_agents']}")
        
        return health_status
    
    def auto_scale_portfolio(self, additional_budget: float = 1000) -> Dict:
        """Automatically scale the entire portfolio"""
        
        print(f"\n🚀 AUTO-SCALING PORTFOLIO (${additional_budget:,.2f})")
        print("="*60)
        
        scaling_plan = {
            'total_budget': additional_budget,
            'allocation_plan': {},
            'scaling_actions': [],
            'expected_results': {}
        }
        
        # 1. Allocate 40% to successful agent white-labeling
        white_label_budget = additional_budget * 0.4
        wl_candidates = self.white_labeler.identify_white_label_candidates()
        
        for candidate in wl_candidates[:2]:  # Scale top 2
            white_labels = self.white_labeler.auto_white_label(candidate['agent_id'])
            scaling_plan['scaling_actions'].append({
                'action': 'white_label',
                'agent_id': candidate['agent_id'],
                'result': white_labels
            })
        
        # 2. Allocate 30% to marketing scaling
        marketing_budget = additional_budget * 0.3
        agents = self.db.table('portfolio_agents').select('*').eq('status', 'active').execute()
        
        for agent in agents.data[:5]:  # Scale marketing for top 5
            marketing_result = self.marketer.optimize_campaigns(agent['id'])
            scaling_plan['scaling_actions'].append({
                'action': 'marketing_scale',
                'agent_id': agent['id'],
                'result': marketing_result
            })
        
        # 3. Allocate 20% to A/B testing acceleration
        testing_budget = additional_budget * 0.2
        for agent in agents.data[:3]:  # Create tests for top 3
            tests = self.ab_tester.auto_create_tests(agent['id'])
            scaling_plan['scaling_actions'].append({
                'action': 'ab_testing',
                'agent_id': agent['id'],
                'result': tests
            })
        
        # 4. Allocate 10% to pivot attempts for struggling agents
        pivot_budget = additional_budget * 0.1
        pivot_suggestions = self.pivot_engine.auto_suggest_pivots_for_struggling_agents()
        
        if pivot_suggestions:
            pivot_results = self.pivot_engine.bulk_execute_recommended_pivots(pivot_suggestions)
            scaling_plan['scaling_actions'].append({
                'action': 'bulk_pivots',
                'result': pivot_results
            })
        
        scaling_plan['allocation_plan'] = {
            'white_labeling': white_label_budget,
            'marketing': marketing_budget,
            'ab_testing': testing_budget,
            'pivots': pivot_budget
        }
        
        print(f"✅ Auto-scaling complete:")
        print(f"   Actions taken: {len(scaling_plan['scaling_actions'])}")
        print(f"   Budget allocated: ${additional_budget:,.2f}")
        
        return scaling_plan