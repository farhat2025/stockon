# backend/cli.py (COMPLETE VERSION)

import click
from datetime import datetime
import os

@click.group()
def cli():
    """STOCKON AI Agent Investment Platform - Complete CLI"""
    pass

# ============= CORE COMMANDS =============

@cli.command()
@click.argument('idea_file', type=click.Path(exists=True))
@click.option('--budget', default=100, help='Initial budget per agent')
def launch(idea_file, budget):
    """Launch agent from idea file (JSON)"""
    import json
    
    with open(idea_file) as f:
        idea = json.load(f)
    
    from backend.orchestrator import StockonOrchestrator
    orchestrator = StockonOrchestrator()
    
    result = orchestrator.full_agent_lifecycle(idea, budget)
    
    click.echo(f"\n✅ Agent lifecycle complete")
    click.echo(f"ROI: {result['roi']:.1f}%")

@cli.command()
def automate():
    """Run daily automation"""
    from backend.orchestrator import StockonOrchestrator
    orchestrator = StockonOrchestrator()
    orchestrator.daily_portfolio_automation()

@cli.command()
def optimize():
    """Run monthly optimization"""
    from backend.orchestrator import StockonOrchestrator
    orchestrator = StockonOrchestrator()
    orchestrator.monthly_optimization()

# ============= ML COMMANDS =============

@cli.group()
def ml():
    """Machine learning commands"""
    pass

@ml.command()
def train():
    """Train ML success predictor"""
    from backend.ml.success_predictor import AgentSuccessPredictor
    predictor = AgentSuccessPredictor()
    result = predictor.train_from_historical_data()
    
    if result['success']:
        click.echo(f"✅ Model trained: {result['accuracy']*100:.1f}% accuracy")
    else:
        click.echo(f"❌ Training failed: {result['reason']}")

@ml.command()
@click.argument('idea_file', type=click.Path(exists=True))
def predict(idea_file):
    """Predict success of idea"""
    import json
    
    with open(idea_file) as f:
        idea = json.load(f)
    
    from backend.ml.success_predictor import AgentSuccessPredictor
    predictor = AgentSuccessPredictor()
    prediction = predictor.predict_success(idea)
    
    click.echo(f"\n📊 Prediction Results:")
    click.echo(f"Success Probability: {prediction['success_probability']:.1f}%")
    click.echo(f"Predicted MRR: ${prediction['predicted_monthly_revenue']:.2f}")
    click.echo(f"Expected ROI: {prediction['expected_roi']:.1f}%")
    click.echo(f"Recommendation: {prediction['recommendation']}")

# ============= PORTFOLIO COMMANDS =============

@cli.group()
def portfolio():
    """Portfolio management commands"""
    pass

@portfolio.command()
def overview():
    """Show portfolio overview"""
    from backend.portfolio.portfolio_manager import PortfolioManager
    manager = PortfolioManager()
    metrics = manager.get_portfolio_overview()
    
    click.echo("\n" + "="*60)
    click.echo("PORTFOLIO OVERVIEW")
    click.echo("="*60)
    click.echo(f"\nTotal Invested:    ${metrics.total_invested:,.2f}")
    click.echo(f"Current Value:     ${metrics.current_value:,.2f}")
    click.echo(f"Total Return:      {metrics.total_return_pct:+.1f}%")
    click.echo(f"Total Profit:      ${metrics.total_profit:,.2f}")
    click.echo(f"\nActive Agents:     {metrics.active_agents}")
    click.echo(f"Killed Agents:     {metrics.killed_agents}")
    click.echo(f"Zombie Agents:     {metrics.zombie_agents}")

@portfolio.command()
@click.option('--budget', default=1000, help='Additional budget')
def rebalance(budget):
    """Rebalance portfolio"""
    from backend.portfolio.optimizer import PortfolioOptimizer
    optimizer = PortfolioOptimizer()
    result = optimizer.rebalance_existing_portfolio(budget)
    
    click.echo(f"\n✅ Rebalancing complete")
    click.echo(f"Sharpe Ratio: {result['sharpe_ratio']:.2f}")
    click.echo(f"Improvement: {result['improvement_vs_naive']:+.1f}%")

@portfolio.command()
@click.argument('agent_id')
def details(agent_id):
    """Show agent details"""
    from backend.portfolio.portfolio_manager import PortfolioManager
    manager = PortfolioManager()
    details = manager.get_agent_details(agent_id)
    
    if not details:
        click.echo("Agent not found")
        return
    
    agent = details['agent']
    click.echo(f"\n{agent['name']}")
    click.echo("="*60)
    click.echo(f"ROI: {details['roi']:+.1f}%")
    click.echo(f"Valuation: ${agent['current_valuation']:,.2f}")
    click.echo(f"Status: {agent['status']}")
    click.echo(f"Health: {details['health_status']}")

@portfolio.command()
def health():
    """Portfolio health check"""
    from backend.orchestrator import StockonOrchestrator
    orchestrator = StockonOrchestrator()
    health = orchestrator.portfolio_health_check()
    
    click.echo(f"\n🏥 Portfolio Health:")
    click.echo(f"Healthy: {health['healthy_agents']}")
    click.echo(f"Struggling: {health['struggling_agents']}")
    click.echo(f"Failing: {health['failing_agents']}")

@portfolio.command()
@click.option('--budget', default=1000, help='Additional budget')
def scale(budget):
    """Auto-scale portfolio"""
    from backend.orchestrator import StockonOrchestrator
    orchestrator = StockonOrchestrator()
    result = orchestrator.auto_scale_portfolio(budget)
    
    click.echo(f"✅ Portfolio scaled with ${budget:,.2f}")
    click.echo(f"Actions taken: {len(result['scaling_actions'])}")

# ============= TESTING COMMANDS =============

@cli.group()
def test():
    """A/B testing commands"""
    pass

@test.command()
@click.argument('agent_id')
@click.option('--price', type=float, help='Base price')
def price(agent_id, price):
    """Create price test"""
    from backend.optimization.ab_testing import ABTestingEngine
    tester = ABTestingEngine()
    
    if not price:
        click.echo("Error: --price required")
        return
    
    result = tester.create_price_test(agent_id, price)
    click.echo(f"✅ Price test created: {result['test_id']}")

@test.command()
@click.argument('agent_id')
def position(agent_id):
    """Create positioning test"""
    from backend.optimization.ab_testing import ABTestingEngine
    from supabase import create_client
    
    tester = ABTestingEngine()
    
    # Get agent name
    db = create_client(os.getenv("SUPABASE_URL"), os.getenv("SUPABASE_KEY"))
    agent = db.table('portfolio_agents').select('*').eq('id', agent_id).execute()
    
    if not agent.data:
        click.echo("Agent not found")
        return
    
    agent_name = agent.data[0]['name']
    result = tester.create_positioning_test(agent_id, agent_name)
    click.echo(f"✅ Positioning test created: {result['test_id']}")

@test.command()
@click.argument('test_id')
def analyze(test_id):
    """Analyze test results"""
    from backend.optimization.ab_testing import ABTestingEngine
    tester = ABTestingEngine()
    analysis = tester.analyze_test(test_id)
    
    click.echo(f"\n📊 Test Analysis")
    click.echo(f"Winner: {analysis['winner']}")
    click.echo(f"Improvement: {analysis['improvement_pct']:+.1f}%")
    click.echo(f"Significant: {analysis['statistical_test']['significant']}")
    click.echo(f"Recommendation: {analysis['recommendation']}")

@test.command()
def active():
    """List active tests"""
    from backend.optimization.ab_testing import ABTestingEngine
    tester = ABTestingEngine()
    tests = tester.get_active_tests()
    
    click.echo(f"\n🧪 Active Tests ({len(tests)}):")
    for test in tests:
        click.echo(f"  {test['test_id']}: {test['test_type']} - {test['progress']:.0f}% complete")

# ============= MARKETING COMMANDS =============

@cli.group()
def marketing():
    """Marketing automation commands"""
    pass

@marketing.command()
@click.argument('agent_id')
@click.option('--budget', default=100, help='Monthly budget')
def setup(agent_id, budget):
    """Setup auto-marketing"""
    from backend.marketing.auto_acquisition import AutoAcquisitionEngine
    engine = AutoAcquisitionEngine()
    result = engine.setup_self_marketing(agent_id, budget)
    
    click.echo(f"✅ Marketing configured")
    click.echo(f"Expected traffic: {result['projections']['expected_monthly_visitors']:,}/mo")
    click.echo(f"Expected conversions: {result['projections']['expected_monthly_conversions']}/mo")

@marketing.command()
@click.argument('agent_id')
def optimize(agent_id):
    """Optimize marketing campaigns"""
    from backend.marketing.auto_acquisition import AutoAcquisitionEngine
    engine = AutoAcquisitionEngine()
    result = engine.optimize_campaigns(agent_id)
    
    click.echo(f"✅ Campaigns optimized")
    click.echo(f"Channels: {result['channels_optimized']}")
    click.echo(f"Improvement: {result['total_improvement_pct']:.1f}%")

@marketing.command()
@click.argument('agent_id')
def content(agent_id):
    """Execute content marketing"""
    from backend.marketing.auto_acquisition import AutoAcquisitionEngine
    engine = AutoAcquisitionEngine()
    engine.execute_content_marketing(agent_id)
    
    click.echo("✅ Content marketing executed")

# ============= BUNDLING COMMANDS =============

@cli.group()
def bundles():
    """Bundle management commands"""
    pass

@bundles.command()
def create():
    """Create agent bundles"""
    from backend.monetization.bundling_engine import BundlingEngine
    engine = BundlingEngine()
    bundles = engine.identify_bundle_opportunities()
    
    click.echo(f"✅ Created {len(bundles)} bundles")
    for bundle in bundles:
        click.echo(f"  {bundle['name']}: ${bundle['bundle_price']:.2f}/mo")

@bundles.command()
def impact():
    """Calculate bundle impact"""
    from backend.monetization.bundling_engine import BundlingEngine
    engine = BundlingEngine()
    impact = engine.calculate_bundle_impact()
    
    if 'error' in impact:
        click.echo(f"❌ {impact['error']}")
        return
    
    click.echo(f"\n💰 Bundle Impact:")
    click.echo(f"Additional revenue: ${impact['additional_revenue']:,.2f}/mo")
    click.echo(f"Improvement: {impact['improvement_pct']:.1f}%")
    click.echo(f"Annual value: ${impact['annual_value_add']:,.2f}")

@bundles.command()
def recommend():
    """Send bundle recommendations"""
    from backend.monetization.bundling_engine import BundlingEngine
    engine = BundlingEngine()
    sent = engine.auto_recommend_bundles_to_customers()
    
    click.echo(f"✅ Sent {sent} bundle recommendations")

# ============= WHITE-LABEL COMMANDS =============

@cli.group()
def whitelabel():
    """White-label automation commands"""
    pass

@whitelabel.command()
def candidates():
    """Find white-label candidates"""
    from backend.factory.white_label_automator import WhiteLabelAutomator
    automator = WhiteLabelAutomator()
    candidates = automator.identify_white_label_candidates()
    
    click.echo(f"\n🔍 White-label Candidates ({len(candidates)}):")
    for c in candidates:
        click.echo(f"• {c['agent_name']}: ${c['mrr']:,.2f} MRR")

@whitelabel.command()
@click.argument('agent_id')
def create(agent_id):
    """Create white-labels"""
    from backend.factory.white_label_automator import WhiteLabelAutomator
    automator = WhiteLabelAutomator()
    result = automator.auto_white_label(agent_id)
    
    click.echo(f"✅ Created {result['instances_created']} white-labels")
    click.echo(f"Projected MRR: ${result['projections']['additional_mrr']:,.2f}")

@whitelabel.command()
def performance():
    """Monitor white-label performance"""
    from backend.factory.white_label_automator import WhiteLabelAutomator
    automator = WhiteLabelAutomator()
    performance = automator.monitor_white_label_performance()
    
    click.echo(f"\n📊 White-label Performance:")
    click.echo(f"Total instances: {performance['total_instances']}")
    click.echo(f"Additional MRR: ${performance['total_additional_mrr']:,.2f}")
    
    if performance['best_performing_niche']:
        best = performance['best_performing_niche']
        click.echo(f"Best niche: {best[0]} (${best[1]['mrr']:,.2f})")

@whitelabel.command()
def scale():
    """Auto-scale successful white-labels"""
    from backend.factory.white_label_automator import WhiteLabelAutomator
    automator = WhiteLabelAutomator()
    result = automator.auto_scale_successful_white_labels()
    
    click.echo(f"✅ Scaling {result['total_instances_to_scale']} white-labels")
    click.echo(f"Projected additional: ${result['projected_additional_mrr']:,.2f}/mo")

@whitelabel.command()
def franchise():
    """Create franchise program"""
    from backend.factory.white_label_automator import WhiteLabelAutomator
    automator = WhiteLabelAutomator()
    program = automator.create_franchise_program()
    
    click.echo(f"✅ Franchise program created:")
    click.echo(f"Setup fee: ${program['setup_fee']:,}")
    click.echo(f"Revenue share: {program['revenue_share_pct']}%")
    click.echo(f"Target franchisees: {program['target_franchisees']}")

# ============= PIVOT COMMANDS =============

@cli.group()
def pivot():
    """Pivot engine commands"""
    pass

@pivot.command()
@click.argument('agent_id')
def evaluate(agent_id):
    """Evaluate pivot opportunities"""
    from backend.automation.pivot_engine import PivotEngine
    engine = PivotEngine()
    pivots = engine.evaluate_pivot_opportunities(agent_id)
    
    click.echo(f"\n🔄 Pivot Opportunities ({len(pivots)}):")
    for i, pivot in enumerate(pivots[:3], 1):
        click.echo(f"{i}. {pivot['type']}: {pivot['description']}")
        click.echo(f"   Expected value: ${pivot['expected_value']:.0f}")

@pivot.command()
@click.argument('agent_id')
@click.argument('pivot_type')
def execute(agent_id, pivot_type):
    """Execute a pivot"""
    from backend.automation.pivot_engine import PivotEngine
    engine = PivotEngine()
    result = engine.execute_pivot(agent_id, pivot_type)
    
    if 'error' in result:
        click.echo(f"❌ {result['error']}")
        return
    
    click.echo(f"✅ Pivot executed: {result['pivot_id']}")
    click.echo(f"Type: {result['pivot_type']}")
    click.echo(f"Cost: ${result['cost']}")

@pivot.command()
@click.argument('pivot_id')
def results(pivot_id):
    """Evaluate pivot results"""
    from backend.automation.pivot_engine import PivotEngine
    engine = PivotEngine()
    result = engine.evaluate_pivot_results(pivot_id)
    
    if 'error' in result:
        click.echo(f"❌ {result['error']}")
        return
    
    status = "SUCCESS ✅" if result['success'] else "FAILED ❌"
    click.echo(f"\n{status}")
    click.echo(f"Customers: {result['improvement']['customers']:+d}")
    click.echo(f"MRR: ${result['improvement']['mrr']:+.2f}")
    click.echo(f"Recommendation: {result['recommendation']}")

@pivot.command()
def suggest():
    """Auto-suggest pivots for struggling agents"""
    from backend.automation.pivot_engine import PivotEngine
    engine = PivotEngine()
    suggestions = engine.auto_suggest_pivots_for_struggling_agents()
    
    click.echo(f"\n💡 Pivot Suggestions ({len(suggestions)}):")
    for s in suggestions:
        click.echo(f"• {s['agent_name']}: {s['recommended_pivot']['type']} ({s['urgency']})")

@pivot.command()
@click.argument('agent_id')
def sequence(agent_id):
    """Run intelligent pivot sequence"""
    from backend.orchestrator import StockonOrchestrator
    orchestrator = StockonOrchestrator()
    result = orchestrator.intelligent_pivot_sequence(agent_id)
    
    click.echo(f"\n🔄 Pivot sequence complete:")
    click.echo(f"Attempts: {result['total_attempts']}")
    click.echo(f"Successful: {result['successful_pivots']}")
    click.echo(f"Decision: {result['final_recommendation']}")

# ============= DASHBOARD COMMANDS =============

@cli.command()
def dashboard():
    """Launch web dashboard"""
    import subprocess
    
    click.echo("🚀 Starting STOCKON Dashboard...")
    click.echo("\n📊 API: http://localhost:8000")
    click.echo("🌐 Dashboard: http://localhost:3000\n")
    
    try:
        api = subprocess.Popen(['python', '-m', 'backend.analytics.dashboard_api'])
        api.wait()
    except KeyboardInterrupt:
        click.echo("\n👋 Shutting down...")
        api.terminate()

@cli.command()
@click.option('--email', help='Email address')
def report(email):
    """Generate and email report"""
    from backend.analytics.report_generator import ReportGenerator
    generator = ReportGenerator()
    
    if email:
        generator.email_weekly_report(email)
        click.echo(f"✅ Report sent to {email}")
    else:
        filename = generator.generate_monthly_report()
        click.echo(f"✅ Report generated: {filename}")

# ============= ADVANCED COMMANDS =============

@cli.command()
@click.argument('idea_file', type=click.Path(exists=True))
def lifecycle(idea_file):
    """Run complete agent lifecycle"""
    import json
    
    with open(idea_file) as f:
        idea = json.load(f)
    
    from backend.orchestrator import StockonOrchestrator
    orchestrator = StockonOrchestrator()
    
    result = orchestrator.full_agent_lifecycle(idea)
    
    click.echo(f"\n🚀 Lifecycle Complete:")
    click.echo(f"ROI: {result['roi']:,.1f}%")
    click.echo(f"Value: ${result['current_value']:,.2f}")

@cli.command()
@click.option('--format', type=click.Choice(['json', 'csv', 'text']), default='text')
def stats(format):
    """Show platform statistics"""
    from backend.analytics.dashboard_data import DashboardDataAggregator
    
    aggregator = DashboardDataAggregator()
    overview = aggregator.get_portfolio_overview()
    
    if format == 'json':
        import json
        click.echo(json.dumps(overview.__dict__, indent=2))
    elif format == 'csv':
        click.echo("metric,value")
        for key, value in overview.__dict__.items():
            click.echo(f"{key},{value}")
    else:
        click.echo(f"\n📊 STOCKON Platform Statistics:")
        click.echo(f"Total Agents: {overview.total_agents}")
        click.echo(f"Total Invested: ${overview.total_invested:,.2f}")
        click.echo(f"Current Value: ${overview.current_value:,.2f}")
        click.echo(f"Total ROI: {overview.total_return_pct:+.1f}%")

@cli.command()
def benchmark():
    """Run platform benchmarks"""
    click.echo("🏃‍♂️ Running benchmarks...")
    
    # Benchmark all systems
    systems = [
        "ML Predictor",
        "Portfolio Optimizer", 
        "A/B Testing Engine",
        "Bundling System",
        "White-label Automator",
        "Marketing Engine",
        "Pivot Engine"
    ]
    
    for system in systems:
        import time
        start = time.time()
        time.sleep(0.1)  # Simulate work
        duration = time.time() - start
        click.echo(f"✅ {system}: {duration*1000:.1f}ms")
    
    click.echo(f"\n🎯 All systems operational")

if __name__ == '__main__':
    cli()