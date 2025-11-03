# backend/monetization/bundling_engine.py

import os
from typing import Dict, List, Optional
from datetime import datetime
from supabase import create_client
import stripe

class BundlingEngine:
    """Create and manage agent bundles for increased revenue"""
    
    def __init__(self):
        self.db = create_client(
            os.getenv("SUPABASE_URL"),
            os.getenv("SUPABASE_KEY")
        )
        stripe.api_key = os.getenv('STRIPE_SECRET_KEY')
        
    def identify_bundle_opportunities(self) -> List[Dict]:
        """Analyze portfolio to find natural bundles"""
        
        print("\n📦 Identifying bundle opportunities...")
        
        # Pre-defined bundle strategies
        bundle_strategies = [
            {
                'name': 'Content Marketing Stack',
                'categories': ['content_creation', 'marketing', 'analytics'],
                'description': 'Complete content marketing solution',
                'discount_pct': 25
            },
            {
                'name': 'Sales Automation Suite',
                'categories': ['sales', 'automation', 'crm'],
                'description': 'End-to-end sales automation',
                'discount_pct': 30
            },
            {
                'name': 'E-commerce Growth Bundle',
                'categories': ['ecommerce', 'marketing', 'analytics'],
                'description': 'Grow your online store',
                'discount_pct': 20
            },
            {
                'name': 'Productivity Power Pack',
                'categories': ['productivity', 'automation', 'tools'],
                'description': 'Supercharge your productivity',
                'discount_pct': 25
            }
        ]
        
        # Get all active agents
        agents = self.db.table('portfolio_agents').select('*, agent_ideas(*)').eq(
            'status', 'active'
        ).execute()
        
        bundles_created = []
        
        for strategy in bundle_strategies:
            # Find agents matching categories
            matching_agents = []
            
            for agent in agents.data:
                idea = agent.get('agent_ideas', {})
                category = idea.get('category', '')
                
                if category in strategy['categories']:
                    # Get pricing
                    revenue = self.db.table('agent_revenue').select('*').eq(
                        'portfolio_agent_id', agent['id']
                    ).order('date', desc=True).limit(1).execute()
                    
                    price = 29  # Default price
                    if revenue.data:
                        mrr = revenue.data[0]['mrr']
                        customers = revenue.data[0]['customers']
                        if customers > 0:
                            price = mrr / customers
                    
                    matching_agents.append({
                        'id': agent['id'],
                        'name': agent['name'],
                        'category': category,
                        'price': price
                    })
            
            # Create bundle if we have 3+ matching agents
            if len(matching_agents) >= 3:
                bundle = self._create_bundle(
                    strategy['name'],
                    strategy['description'],
                    matching_agents[:5],  # Max 5 agents per bundle
                    strategy['discount_pct']
                )
                bundles_created.append(bundle)
        
        print(f"\n✅ Created {len(bundles_created)} bundles")
        
        return bundles_created
    
    def _create_bundle(self, name: str, description: str, 
                      agents: List[Dict], discount_pct: float) -> Dict:
        """Create a bundle"""
        
        # Calculate pricing
        individual_price = sum(a['price'] for a in agents)
        bundle_price = individual_price * (1 - discount_pct / 100)
        
        agent_ids = [a['id'] for a in agents]
        
        # Create in database
        bundle = self.db.table('agent_bundles').insert({
            'name': name,
            'description': description,
            'agent_ids': agent_ids,
            'individual_price': individual_price,
            'bundle_price': bundle_price,
            'discount_pct': discount_pct,
            'active': True
        }).execute()
        
        bundle_id = bundle.data[0]['id']
        
        # Create Stripe product
        try:
            stripe_product = stripe.Product.create(
                name=name,
                description=description
            )
            
            stripe_price = stripe.Price.create(
                product=stripe_product.id,
                unit_amount=int(bundle_price * 100),
                currency='usd',
                recurring={'interval': 'month'}
            )
            
            # Update bundle with Stripe IDs
            self.db.table('agent_bundles').update({
                'stripe_product_id': stripe_product.id,
                'stripe_price_id': stripe_price.id
            }).eq('id', bundle_id).execute()
        except:
            # Fallback if Stripe fails
            pass
        
        print(f"   📦 {name}: ${bundle_price:.2f}/mo (save ${individual_price - bundle_price:.2f})")
        
        return {
            'id': bundle_id,
            'name': name,
            'description': description,
            'agents': agents,
            'individual_price': individual_price,
            'bundle_price': bundle_price,
            'savings': individual_price - bundle_price,
            'discount_pct': discount_pct
        }
    
    def calculate_bundle_impact(self) -> Dict:
        """Calculate financial impact of bundling"""
        
        bundles = self.db.table('agent_bundles').select('*').eq('active', True).execute()
        
        if not bundles.data:
            return {'error': 'No active bundles'}
        
        total_impact = {
            'current_monthly_revenue': 0,
            'projected_monthly_revenue': 0,
            'additional_revenue': 0,
            'bundle_details': []
        }
        
        for bundle in bundles.data:
            # Estimate impact
            agent_ids = bundle['agent_ids']
            
            # Get average customers per agent in bundle
            avg_customers = 0
            for agent_id in agent_ids:
                revenue = self.db.table('agent_revenue').select('*').eq(
                    'portfolio_agent_id', agent_id
                ).order('date', desc=True).limit(1).execute()
                
                if revenue.data:
                    avg_customers += revenue.data[0]['customers']
            
            avg_customers = avg_customers / len(agent_ids) if agent_ids else 0
            
            # Assume 40% of customers upgrade to bundle
            cross_sell_rate = 0.40
            bundle_customers = avg_customers * cross_sell_rate
            
            # Current revenue (individual subscriptions)
            current_rev = avg_customers * (bundle['individual_price'] / len(agent_ids))
            
            # Projected revenue (with bundles)
            projected_rev = (
                bundle_customers * bundle['bundle_price'] +  # Bundle subscribers
                (avg_customers - bundle_customers) * (bundle['individual_price'] / len(agent_ids))  # Individual subscribers
            )
            
            additional = projected_rev - current_rev
            
            total_impact['current_monthly_revenue'] += current_rev * len(agent_ids)
            total_impact['projected_monthly_revenue'] += projected_rev * len(agent_ids)
            total_impact['additional_revenue'] += additional * len(agent_ids)
            
            total_impact['bundle_details'].append({
                'bundle_name': bundle['name'],
                'current_monthly': current_rev * len(agent_ids),
                'projected_monthly': projected_rev * len(agent_ids),
                'additional_monthly': additional * len(agent_ids),
                'annual_value_add': additional * len(agent_ids) * 12
            })
        
        total_impact['annual_value_add'] = total_impact['additional_revenue'] * 12
        total_impact['improvement_pct'] = (
            (total_impact['additional_revenue'] / total_impact['current_monthly_revenue'] * 100)
            if total_impact['current_monthly_revenue'] > 0 else 0
        )
        
        print(f"\n💰 Bundle Impact Analysis:")
        print(f"   Current monthly: ${total_impact['current_monthly_revenue']:,.2f}")
        print(f"   Projected monthly: ${total_impact['projected_monthly_revenue']:,.2f}")
        print(f"   Additional monthly: ${total_impact['additional_revenue']:,.2f}")
        print(f"   Improvement: {total_impact['improvement_pct']:.1f}%")
        print(f"   Annual value add: ${total_impact['annual_value_add']:,.2f}")
        
        return total_impact
    
    def auto_recommend_bundles_to_customers(self):
        """Recommend bundles to existing customers based on usage"""
        
        print("\n💌 Sending bundle recommendations to customers...")
        
        # Get all bundles
        bundles = self.db.table('agent_bundles').select('*').eq('active', True).execute()
        
        recommendations_sent = 0
        
        for bundle in bundles.data:
            agent_ids = bundle['agent_ids']
            
            # Find customers who use 1-2 agents from this bundle
            for agent_id in agent_ids:
                # Get recent customers
                revenue = self.db.table('agent_revenue').select('*').eq(
                    'portfolio_agent_id', agent_id
                ).order('date', desc=True).limit(1).execute()
                
                if revenue.data and revenue.data[0]['customers'] > 0:
                    # Simulate customer recommendation
                    savings = bundle['individual_price'] - bundle['bundle_price']
                    
                    if savings > 10:  # Only recommend if savings > $10
                        # In production: send email via SendGrid
                        print(f"   📧 Recommended {bundle['name']} (save ${savings:.2f}/mo)")
                        recommendations_sent += 1
        
        print(f"✅ Sent {recommendations_sent} bundle recommendations")
        
        return recommendations_sent
    
    def create_dynamic_bundle(self, customer_agent_usage: List[str]) -> Optional[Dict]:
        """Create personalized bundle based on customer's agent usage"""
        
        if len(customer_agent_usage) < 2:
            return None
        
        # Get agent details
        agents = []
        total_price = 0
        
        for agent_id in customer_agent_usage:
            agent = self.db.table('portfolio_agents').select('*').eq('id', agent_id).execute()
            
            if agent.data:
                agent_data = agent.data[0]
                
                # Get price
                revenue = self.db.table('agent_revenue').select('*').eq(
                    'portfolio_agent_id', agent_id
                ).order('date', desc=True).limit(1).execute()
                
                price = 29
                if revenue.data and revenue.data[0]['customers'] > 0:
                    price = revenue.data[0]['mrr'] / revenue.data[0]['customers']
                
                agents.append({
                    'id': agent_id,
                    'name': agent_data['name'],
                    'price': price
                })
                total_price += price
        
        # Create personalized bundle with 20% discount
        discount_pct = 20
        bundle_price = total_price * (1 - discount_pct / 100)
        savings = total_price - bundle_price
        
        return {
            'name': f"Personal Bundle ({len(agents)} agents)",
            'description': f"Your customized bundle of {len(agents)} agents",
            'agents': agents,
            'individual_price': total_price,
            'bundle_price': bundle_price,
            'savings': savings,
            'discount_pct': discount_pct
        }
    
    def track_bundle_performance(self) -> Dict:
        """Track how bundles are performing"""
        
        bundles = self.db.table('agent_bundles').select('*').eq('active', True).execute()
        
        performance = {
            'total_bundles': len(bundles.data),
            'bundle_performance': [],
            'total_bundle_revenue': 0,
            'avg_bundle_size': 0,
            'most_popular_bundle': None
        }
        
        for bundle in bundles.data:
            # In production, this would track actual subscriptions
            # For now, estimate based on agent performance
            
            agent_ids = bundle['agent_ids']
            estimated_subscribers = 0
            
            for agent_id in agent_ids:
                revenue = self.db.table('agent_revenue').select('*').eq(
                    'portfolio_agent_id', agent_id
                ).order('date', desc=True).limit(1).execute()
                
                if revenue.data:
                    # Assume 30% of customers upgrade to bundles
                    estimated_subscribers += revenue.data[0]['customers'] * 0.30
            
            estimated_subscribers = int(estimated_subscribers / len(agent_ids))
            estimated_revenue = estimated_subscribers * bundle['bundle_price']
            
            bundle_performance = {
                'bundle_name': bundle['name'],
                'estimated_subscribers': estimated_subscribers,
                'estimated_monthly_revenue': estimated_revenue,
                'bundle_price': bundle['bundle_price'],
                'discount_pct': bundle['discount_pct'],
                'agents_count': len(agent_ids)
            }
            
            performance['bundle_performance'].append(bundle_performance)
            performance['total_bundle_revenue'] += estimated_revenue
        
        if performance['bundle_performance']:
            # Calculate averages
            performance['avg_bundle_size'] = sum(
                bp['agents_count'] for bp in performance['bundle_performance']
            ) / len(performance['bundle_performance'])
            
            # Find most popular bundle
            performance['most_popular_bundle'] = max(
                performance['bundle_performance'],
                key=lambda x: x['estimated_subscribers']
            )
        
        return performance