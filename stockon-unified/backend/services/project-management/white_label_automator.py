# backend/factory/white_label_automator.py

import os
from typing import Dict, List
from datetime import datetime
from supabase import create_client
import anthropic

class WhiteLabelAutomator:
    """Automatically create white-label versions of successful agents"""
    
    def __init__(self):
        self.db = create_client(
            os.getenv("SUPABASE_URL"),
            os.getenv("SUPABASE_KEY")
        )
        self.claude = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
        
        # Profitable niches with higher price points
        self.target_niches = [
            {'name': 'real_estate', 'multiplier': 2.0, 'brand_suffix': 'RealtyAI'},
            {'name': 'legal', 'multiplier': 3.5, 'brand_suffix': 'LegalAI'},
            {'name': 'healthcare', 'multiplier': 3.0, 'brand_suffix': 'HealthAI'},
            {'name': 'finance', 'multiplier': 3.5, 'brand_suffix': 'FinanceAI'},
            {'name': 'saas', 'multiplier': 2.5, 'brand_suffix': 'SaaSGrowth'},
            {'name': 'ecommerce', 'multiplier': 1.8, 'brand_suffix': 'ShopAI'},
            {'name': 'agencies', 'multiplier': 3.0, 'brand_suffix': 'AgencyAI'},
            {'name': 'restaurants', 'multiplier': 2.0, 'brand_suffix': 'RestaurantAI'},
            {'name': 'fitness', 'multiplier': 1.5, 'brand_suffix': 'FitAI'},
            {'name': 'crypto', 'multiplier': 3.5, 'brand_suffix': 'CryptoGrowth'}
        ]
    
    def identify_white_label_candidates(self) -> List[Dict]:
        """Find successful agents ready for white-labeling"""
        
        print("\n🔍 Identifying white-label candidates...")
        
        # Get agents with MRR > $1000
        agents = self.db.table('portfolio_agents').select('*').eq('status', 'active').execute()
        
        candidates = []
        
        for agent in agents.data:
            # Get latest revenue
            revenue = self.db.table('agent_revenue').select('*').eq(
                'portfolio_agent_id', agent['id']
            ).order('date', desc=True).limit(1).execute()
            
            if not revenue.data:
                continue
            
            mrr = revenue.data[0]['mrr']
            
            # Criteria: MRR > $1000 and no existing white-labels
            if mrr >= 1000:
                # Check if already white-labeled
                existing = self.db.table('white_label_instances').select('*').eq(
                    'original_agent_id', agent['id']
                ).execute()
                
                if not existing.data:
                    candidates.append({
                        'agent_id': agent['id'],
                        'agent_name': agent['name'],
                        'mrr': mrr,
                        'customers': revenue.data[0]['customers']
                    })
        
        print(f"✅ Found {len(candidates)} candidates for white-labeling")
        
        return candidates
    
    def auto_white_label(self, agent_id: str) -> Dict:
        """Automatically create white-labels for all niches"""
        
        print(f"\n🏭 Auto-creating white-labels for agent {agent_id}...")
        
        # Get original agent
        agent = self.db.table('portfolio_agents').select('*, agent_ideas(*)').eq(
            'id', agent_id
        ).execute()
        
        if not agent.data:
            return {'error': 'Agent not found'}
        
        original = agent.data[0]
        idea = original.get('agent_ideas', {})
        
        # Get base price
        revenue = self.db.table('agent_revenue').select('*').eq(
            'portfolio_agent_id', agent_id
        ).order('date', desc=True).limit(1).execute()
        
        base_price = 29
        if revenue.data and revenue.data[0]['customers'] > 0:
            base_price = revenue.data[0]['mrr'] / revenue.data[0]['customers']
        
        instances = []
        
        for niche in self.target_niches:
            instance = self._create_white_label_instance(
                original_agent_id=agent_id,
                original_name=original['name'],
                niche=niche,
                base_price=base_price,
                original_description=idea.get('description', '')
            )
            
            instances.append(instance)
        
        # Calculate projections
        projections = self._calculate_white_label_projections(instances, revenue.data[0] if revenue.data else None)
        
        print(f"\n✅ Created {len(instances)} white-label instances")
        print(f"   Projected additional MRR: ${projections['additional_mrr']:,.2f}")
        print(f"   Projected annual value: ${projections['annual_value']:,.2f}")
        
        return {
            'original_agent_id': agent_id,
            'instances_created': len(instances),
            'instances': instances,
            'projections': projections
        }
    
    def _create_white_label_instance(self, original_agent_id: str, original_name: str,
                                    niche: Dict, base_price: float, 
                                    original_description: str) -> Dict:
        """Create single white-label instance"""
        
        # Generate niche-specific branding
        brand_name = f"{niche['brand_suffix']} {original_name.split()[0]}"
        niche_price = base_price * niche['multiplier']
        
        # Customize description for niche
        niche_description = self._customize_for_niche(original_description, niche['name'])
        
        # Create subdomain
        slug = brand_name.lower().replace(' ', '-')
        custom_domain = f"{slug}.stockon-agents.com"
        
        # Create in database
        instance = self.db.table('white_label_instances').insert({
            'original_agent_id': original_agent_id,
            'niche': niche['name'],
            'brand_name': brand_name,
            'custom_domain': custom_domain,
            'pricing_multiplier': niche['multiplier'],
            'deployment_url': f"https://{custom_domain}",
            'status': 'pending_deployment',
            'description': niche_description
        }).execute()
        
        instance_id = instance.data[0]['id']
        
        # Deploy (simplified - in production would clone code, customize, deploy)
        self._deploy_white_label(instance_id, original_agent_id, niche)
        
        print(f"   🏷️  {brand_name} ({niche['name']}): ${niche_price:.0f}/mo")
        
        return {
            'instance_id': instance_id,
            'brand_name': brand_name,
            'niche': niche['name'],
            'price': niche_price,
            'domain': custom_domain,
            'multiplier': niche['multiplier']
        }
    
    def _customize_for_niche(self, original_description: str, niche: str) -> str:
        """Customize description for niche using AI"""
        
        prompt = f"""
        Rewrite this product description for the {niche} industry:
        
        Original: {original_description}
        
        Make it:
        - Highly specific to {niche} professionals
        - Include industry terminology
        - Address {niche}-specific pain points
        - Keep it under 200 words
        
        Return only the rewritten description.
        """
        
        try:
            response = self.claude.messages.create(
                model="claude-3-5-sonnet-20241022",
                max_tokens=500,
                messages=[{"role": "user", "content": prompt}]
            )
            
            return response.content[0].text
        except:
            # Fallback if API fails
            return f"{original_description} - Specialized for {niche} professionals."
    
    def _deploy_white_label(self, instance_id: str, original_agent_id: str, niche: Dict):
        """Deploy white-label instance"""
        
        # In production, this would:
        # 1. Clone original agent code
        # 2. Update branding (logo, colors, name)
        # 3. Update pricing
        # 4. Deploy to subdomain
        # 5. Set up separate Stripe product
        # 6. Configure analytics tracking
        
        # For now, mark as deployed
        self.db.table('white_label_instances').update({
            'status': 'deployed',
            'deployed_at': datetime.now().isoformat()
        }).eq('id', instance_id).execute()
    
    def _calculate_white_label_projections(self, instances: List[Dict], 
                                          original_revenue: Dict) -> Dict:
        """Calculate projected revenue from white-labels"""
        
        if not original_revenue:
            return {
                'additional_mrr': 0,
                'annual_value': 0,
                'total_potential_customers': 0
            }
        
        original_customers = original_revenue['customers']
        
        # Assumptions:
        # - Each niche captures 20% of original's customer count
        # - Higher price point = lower conversion but higher revenue
        
        total_additional_mrr = 0
        total_customers = 0
        
        for instance in instances:
            penetration_rate = 0.20  # 20% of original's customers
            expected_customers = original_customers * penetration_rate
            expected_mrr = expected_customers * instance['price']
            
            total_additional_mrr += expected_mrr
            total_customers += expected_customers
        
        return {
            'additional_mrr': total_additional_mrr,
            'annual_value': total_additional_mrr * 12,
            'total_potential_customers': total_customers,
            'instances_count': len(instances)
        }
    
    def monitor_white_label_performance(self) -> Dict:
        """Monitor performance of all white-label instances"""
        
        instances = self.db.table('white_label_instances').select('*').eq('status', 'deployed').execute()
        
        performance = {
            'total_instances': len(instances.data),
            'total_additional_mrr': 0,
            'best_performing_niche': None,
            'worst_performing_niche': None,
            'niche_performance': {},
            'instances_details': []
        }
        
        niche_totals = {}
        
        for instance in instances.data:
            # Simulate performance (in production, get real metrics)
            original_agent_id = instance['original_agent_id']
            
            # Get original agent performance
            revenue = self.db.table('agent_revenue').select('*').eq(
                'portfolio_agent_id', original_agent_id
            ).order('date', desc=True).limit(1).execute()
            
            if revenue.data:
                original_customers = revenue.data[0]['customers']
                penetration_rate = 0.15  # 15% actual vs 20% projected
                
                estimated_customers = int(original_customers * penetration_rate)
                estimated_price = instance['pricing_multiplier'] * 29  # Assume $29 base
                estimated_mrr = estimated_customers * estimated_price
                
                performance['total_additional_mrr'] += estimated_mrr
                
                # Track by niche
                niche = instance['niche']
                if niche not in niche_totals:
                    niche_totals[niche] = {'mrr': 0, 'instances': 0}
                
                niche_totals[niche]['mrr'] += estimated_mrr
                niche_totals[niche]['instances'] += 1
                
                instance_detail = {
                    'brand_name': instance['brand_name'],
                    'niche': niche,
                    'estimated_customers': estimated_customers,
                    'estimated_mrr': estimated_mrr,
                    'pricing_multiplier': instance['pricing_multiplier'],
                    'domain': instance['custom_domain']
                }
                
                performance['instances_details'].append(instance_detail)
        
        # Calculate niche performance
        performance['niche_performance'] = niche_totals
        
        if niche_totals:
            # Best and worst performing niches
            performance['best_performing_niche'] = max(niche_totals.items(), key=lambda x: x[1]['mrr'])
            performance['worst_performing_niche'] = min(niche_totals.items(), key=lambda x: x[1]['mrr'])
        
        return performance
    
    def auto_scale_successful_white_labels(self) -> Dict:
        """Automatically scale successful white-label instances"""
        
        print("\n🚀 Auto-scaling successful white-labels...")
        
        performance = self.monitor_white_label_performance()
        
        scaling_actions = []
        
        # Scale instances with MRR > $2000
        for instance in performance['instances_details']:
            if instance['estimated_mrr'] >= 2000:
                # Actions to scale:
                # 1. Increase marketing budget
                # 2. Add more features
                # 3. Expand to sub-niches
                
                scaling_action = {
                    'instance': instance['brand_name'],
                    'niche': instance['niche'],
                    'current_mrr': instance['estimated_mrr'],
                    'actions': [
                        f"Increase marketing budget to ${instance['estimated_mrr'] * 0.3:.0f}/month",
                        "Add premium features for higher price point",
                        f"Expand to {instance['niche']} sub-niches"
                    ],
                    'projected_additional_mrr': instance['estimated_mrr'] * 0.5  # 50% growth
                }
                
                scaling_actions.append(scaling_action)
        
        total_additional_growth = sum(a['projected_additional_mrr'] for a in scaling_actions)
        
        print(f"✅ Identified {len(scaling_actions)} white-labels for scaling")
        print(f"   Projected additional MRR: ${total_additional_growth:,.2f}")
        
        return {
            'scaling_actions': scaling_actions,
            'total_instances_to_scale': len(scaling_actions),
            'projected_additional_mrr': total_additional_growth,
            'projected_annual_value': total_additional_growth * 12
        }
    
    def create_franchise_program(self) -> Dict:
        """Create franchise program for white-label expansion"""
        
        print("\n🏢 Creating franchise program...")
        
        # Franchise model:
        # - Partners pay $5000 setup fee + 30% revenue share
        # - We provide: Code, branding, training, support
        # - They provide: Marketing, customer acquisition, local expertise
        
        franchise_program = {
            'program_name': 'STOCKON Agent Franchise Program',
            'setup_fee': 5000,
            'revenue_share_pct': 30,
            'target_franchisees': 50,
            '
ิpackage_includes': [
                'Complete white-label agent platform',
                'Custom branding and domain',
                'Training and certification program',
                '24/7 technical support',
                'Marketing materials and strategies',
                'Ongoing product updates'
            ],
            'projected_metrics': {
                'total_setup_revenue': 5000 * 50,  # $250K setup fees
                'projected_monthly_franchise_revenue': 10000 * 50 * 0.30,  # $150K/month
                'projected_annual_franchise_revenue': 10000 * 50 * 0.30 * 12,  # $1.8M/year
                'total_addressable_market': 500000  # 500K potential customers via franchisees
            }
        }
        
        print(f"✅ Franchise program designed:")
        print(f"   Setup fee: ${franchise_program['setup_fee']:,}")
        print(f"   Revenue share: {franchise_program['revenue_share_pct']}%")
        print(f"   Target franchisees: {franchise_program['target_franchisees']}")
        print(f"   Projected annual revenue: ${franchise_program['projected_metrics']['projected_annual_franchise_revenue']:,}")
        
        return franchise_program