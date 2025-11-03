"""
Venture Crew Examples for Stockon Unified platform
Demonstrates practical venture building scenarios and use cases
"""

import json
import os
from datetime import datetime, timedelta

class VentureExamples:
    """Collection of venture building examples"""
    
    def __init__(self):
        self.examples = self._load_examples()
    
    def _load_examples(self):
        """Load all venture examples"""
        return {
            'tech_startups': self._get_tech_startup_examples(),
            'fintech_ventures': self._get_fintech_ventures(),
            'ai_ml_ventures': self._get_ai_ml_ventures(),
            'healthtech_ventures': self._get_healthtech_ventures(),
            'cleantech_ventures': self._get_cleantech_ventures(),
            'ecommerce_ventures': self._get_ecommerce_ventures()
        }
    
    def _get_tech_startup_examples(self):
        """Technology startup examples"""
        return [
            {
                'name': 'QuantumAI Trading Platform',
                'description': 'Next-generation trading platform using quantum computing and AI',
                'industry': 'Technology',
                'stage': 'prototype',
                'funding_goal': 2500000,
                'equity_offered': 18.0,
                'team_size': 8,
                'timeline_months': 24,
                'target_market': 'Institutional traders and hedge funds',
                'business_model': 'SaaS platform with performance-based pricing',
                'key_features': [
                    'Quantum-powered portfolio optimization',
                    'Real-time risk assessment',
                    'Automated hedge strategies',
                    'Multi-asset support'
                ],
                'team_composition': {
                    'ceo': {'name': 'Dr. Sarah Chen', 'background': 'Former Goldman Sachs VP'},
                    'cto': {'name': 'Marcus Rodriguez', 'background': 'Quantum computing researcher'},
                    'cmo': {'name': 'Jennifer Liu', 'background': 'Ex-Bloomberg marketing director'}
                },
                'milestones': [
                    {'name': 'Quantum Algorithm Development', 'duration_months': 6},
                    {'name': 'Beta Platform Launch', 'duration_months': 12},
                    {'name': 'Institutional Partnership', 'duration_months': 18},
                    {'name': 'Series A Funding', 'duration_months': 24}
                ],
                'risk_factors': [
                    'Regulatory uncertainty in quantum computing',
                    'High technical complexity',
                    'Competition from established players'
                ],
                'success_metrics': {
                    'users_target_12_months': 50,
                    'revenue_target_year_2': 5000000,
                    'market_share_target': 5
                }
            },
            {
                'name': 'Blockchain Supply Chain Tracker',
                'description': 'Enterprise blockchain solution for supply chain transparency',
                'industry': 'Technology',
                'stage': 'idea',
                'funding_goal': 1200000,
                'equity_offered': 20.0,
                'team_size': 6,
                'timeline_months': 18,
                'target_market': 'Manufacturing and logistics companies',
                'business_model': 'Enterprise licensing with transaction fees',
                'key_features': [
                    'Immutable product tracking',
                    'Smart contract automation',
                    'Real-time logistics optimization',
                    'Compliance reporting'
                ],
                'team_composition': {
                    'ceo': {'name': 'Alex Thompson', 'background': 'Supply chain consultant'},
                    'cto': {'name': 'Priya Patel', 'background': 'Blockchain architect'},
                    'cfo': {'name': 'Michael Chang', 'background': 'Former Deloitte consultant'}
                },
                'milestones': [
                    {'name': 'Blockchain Network Setup', 'duration_months': 4},
                    {'name': 'Pilot Program Launch', 'duration_months': 9},
                    {'name': 'Enterprise Sales', 'duration_months': 15}
                ],
                'competitive_advantages': [
                    'Proven supply chain expertise',
                    'Enterprise-grade security',
                    'Regulatory compliance built-in'
                ]
            }
        ]
    
    def _get_fintech_ventures(self):
        """FinTech venture examples"""
        return [
            {
                'name': 'Peer-to-Peer Lending Platform',
                'description': 'AI-driven P2P lending platform for small businesses',
                'industry': 'Financial Technology',
                'stage': 'fundraising',
                'funding_goal': 5000000,
                'equity_offered': 25.0,
                'team_size': 12,
                'timeline_months': 36,
                'target_market': 'Small and medium businesses',
                'business_model': 'Interest rate spread with risk assessment fees',
                'key_features': [
                    'AI-powered credit scoring',
                    'Dynamic risk pricing',
                    'Automated loan processing',
                    'Investor diversification tools'
                ],
                'regulatory_compliance': [
                    'SEC registration',
                    'KYC/AML procedures',
                    'Data protection compliance',
                    'Consumer credit regulations'
                ],
                'team_expertise': [
                    '15+ years in banking',
                    'AI/ML specialists',
                    'Regulatory compliance experts',
                    'Small business lending experience'
                ],
                'projected_metrics': {
                    'loan_volume_year_3': 100000000,
                    'default_rate_target': 2.5,
                    'return_on_equity_target': 15
                }
            },
            {
                'name': 'Cryptocurrency Portfolio Manager',
                'description': 'Automated cryptocurrency portfolio management for retail investors',
                'industry': 'Financial Technology',
                'stage': 'mvp',
                'funding_goal': 2000000,
                'equity_offered': 15.0,
                'team_size': 7,
                'timeline_months': 24,
                'target_market': 'Retail crypto investors',
                'business_model': 'Subscription-based asset management',
                'key_features': [
                    'Automated rebalancing',
                    'Tax optimization strategies',
                    'Multi-exchange integration',
                    'Risk management alerts'
                ],
                'compliance_framework': [
                    'SEC guidelines compliance',
                    'Tax reporting automation',
                    'Anti-money laundering protocols',
                    'Cybersecurity standards'
                ]
            }
        ]
    
    def _get_ai_ml_ventures(self):
        """AI/ML venture examples"""
        return [
            {
                'name': 'AI-Powered Medical Diagnosis',
                'description': 'Machine learning platform for early disease detection',
                'industry': 'Healthcare Technology',
                'stage': 'clinical_trials',
                'funding_goal': 8000000,
                'equity_offered': 30.0,
                'team_size': 15,
                'timeline_months': 48,
                'target_market': 'Hospitals and diagnostic centers',
                'business_model': 'Medical device licensing and per-scan pricing',
                'key_features': [
                    'Radiology image analysis',
                    'Predictive disease modeling',
                    'Treatment recommendation engine',
                    'Electronic health record integration'
                ],
                'regulatory_pathway': [
                    'FDA 510(k) clearance',
                    'Clinical trial validation',
                    'HIPAA compliance',
                    'International regulatory approvals'
                ],
                'clinical_validation': {
                    'accuracy_rate': 94.5,
                    'false_positive_rate': 2.1,
                    'sensitivity': 96.2,
                    'specificity': 93.8
                },
                'market_opportunity': {
                    'addressable_market': 15000000000,
                    'target_penetration_5_years': 8,
                    'cost_savings_per_case': 2500
                }
            },
            {
                'name': 'Conversational AI for Customer Service',
                'description': 'Enterprise-grade AI chatbot with natural language processing',
                'industry': 'Artificial Intelligence',
                'stage': 'scaling',
                'funding_goal': 15000000,
                'equity_offered': 22.0,
                'team_size': 25,
                'timeline_months': 60,
                'target_market': 'Enterprise customer service departments',
                'business_model': 'SaaS platform with usage-based pricing',
                'key_features': [
                    'Natural language understanding',
                    'Multi-language support',
                    'Integration with CRM systems',
                    'Real-time analytics dashboard'
                ],
                'technology_stack': [
                    'GPT-based language models',
                    'Cloud-native architecture',
                    'Microservices deployment',
                    'Real-time processing pipeline'
                ],
                'enterprise_features': [
                    'Custom model training',
                    'Advanced security protocols',
                    'Compliance reporting',
                    'White-label solutions'
                ]
            }
        ]
    
    def _get_healthtech_ventures(self):
        """HealthTech venture examples"""
        return [
            {
                'name': 'Telemedicine Platform for Mental Health',
                'description': 'Comprehensive mental health telemedicine platform',
                'industry': 'Health Technology',
                'stage': 'growth',
                'funding_goal': 12000000,
                'equity_offered': 28.0,
                'team_size': 20,
                'timeline_months': 36,
                'target_market': 'Individuals seeking mental health support',
                'business_model': 'Subscription-based therapy sessions with insurance integration',
                'key_features': [
                    'Video therapy sessions',
                    'AI-powered mood tracking',
                    'Prescription management',
                    'Crisis intervention tools'
                ],
                'compliance_certifications': [
                    'HIPAA compliance',
                    'SOC 2 Type II',
                    'FDA digital therapeutics guidance',
                    'State medical licensing'
                ],
                'therapist_network': {
                    'total_therapists': 500,
                    'specializations': ['CBT', 'DBT', 'EMDR', 'Family Therapy'],
                    'geographic_coverage': 'All 50 states',
                    'average_response_time': '24 hours'
                },
                'patient_outcomes': {
                    'treatment_completion_rate': 78,
                    'symptom_improvement': 65,
                    'patient_satisfaction': 4.7,
                    'insurance_acceptance': 95
                }
            },
            {
                'name': 'Personalized Nutrition AI',
                'description': 'AI-driven personalized nutrition and meal planning platform',
                'industry': 'Health Technology',
                'stage': 'mvp',
                'funding_goal': 3000000,
                'equity_offered': 18.0,
                'team_size': 10,
                'timeline_months': 30,
                'target_market': 'Health-conscious consumers',
                'business_model': 'Premium subscription with supplement partnerships',
                'key_features': [
                    'DNA-based nutrition recommendations',
                    'Metabolic health tracking',
                    'Personalized meal planning',
                    'Wearable device integration'
                ],
                'scientific_basis': [
                    'Nutrigenomics research',
                    'Microbiome analysis',
                    'Biomarker optimization',
                    'Clinical nutrition studies'
                ]
            }
        ]
    
    def _get_cleantech_ventures(self):
        """CleanTech venture examples"""
        return [
            {
                'name': 'Solar Energy Storage System',
                'description': 'Next-generation home and commercial solar battery storage',
                'industry': 'Clean Technology',
                'stage': 'pre_production',
                'funding_goal': 25000000,
                'equity_offered': 35.0,
                'team_size': 30,
                'timeline_months': 48,
                'target_market': 'Homeowners and commercial properties',
                'business_model': 'Hardware sales with software service subscriptions',
                'key_features': [
                    '10-year battery life',
                    'Smart grid integration',
                    'Emergency backup power',
                    'Mobile app monitoring'
                ],
                'technical_specifications': {
                    'capacity': '20 kWh',
                    'efficiency': '95%',
                    'cycle_life': 8000,
                    'warranty': '15 years'
                },
                'sustainability_metrics': {
                    'co2_reduction_per_unit': '15 tons/year',
                    'recyclability': '95%',
                    'manufacturing_carbon_neutral': True,
                    'supply_chain_sustainability': 'certified'
                },
                'market_analyst_projections': {
                    'global_market_2028': 50000000000,
                    'annual_growth_rate': 25,
                    'target_market_share': 3
                }
            },
            {
                'name': 'Carbon Capture Technology',
                'description': 'Direct air capture technology for carbon sequestration',
                'industry': 'Clean Technology',
                'stage': 'research',
                'funding_goal': 50000000,
                'equity_offered': 40.0,
                'team_size': 40,
                'timeline_months': 72,
                'target_market': 'Industrial emitters and carbon offset markets',
                'business_model': 'Equipment sales with carbon credit monetization',
                'key_features': [
                    'Modular capture units',
                    'Low energy consumption',
                    'Scalable deployment',
                    'CO2 utilization products'
                ],
                'environmental_impact': {
                    'capture_capacity_per_unit': '1000 tons CO2/year',
                    'energy_source': 'Renewable only',
                    'cost_per_ton_captured': 150,
                    'carbon_credits_generated': 'verifiable'
                }
            }
        ]
    
    def _get_ecommerce_ventures(self):
        """E-commerce venture examples"""
        return [
            {
                'name': 'Sustainable Fashion Marketplace',
                'description': 'Curated marketplace for eco-friendly fashion brands',
                'industry': 'E-commerce',
                'stage': 'growth',
                'funding_goal': 8000000,
                'equity_offered': 20.0,
                'team_size': 18,
                'timeline_months': 36,
                'target_market': 'Environmentally conscious consumers',
                'business_model': 'Marketplace commission with premium brand partnerships',
                'key_features': [
                    'Sustainability rating system',
                    'Circular fashion marketplace',
                    'Brand authentication verification',
                    'Carbon footprint tracking'
                ],
                'sustainability_criteria': [
                    'Organic materials requirement',
                    'Fair trade certifications',
                    'Carbon neutral shipping',
                    'Packaging sustainability'
                ],
                'brand_partnerships': {
                    'total_brands': 250,
                    'independent_designers': 150,
                    'established_brands': 100,
                    'certification_verification': '100%'
                },
                'customer_metrics': {
                    'repeat_purchase_rate': 65,
                    'average_order_value': 185,
                    'customer_lifetime_value': 750,
                    'sustainability_score': 4.8
                }
            },
            {
                'name': 'AI-Powered Personal Shopping',
                'description': 'Personalized shopping assistant using computer vision and AI',
                'industry': 'E-commerce',
                'stage': 'mvp',
                'funding_goal': 5000000,
                'equity_offered': 25.0,
                'team_size': 12,
                'timeline_months': 24,
                'target_market': 'Busy professionals seeking personalized fashion',
                'business_model': 'Subscription service with affiliate commissions',
                'key_features': [
                    'Virtual styling consultations',
                    'Body shape analysis',
                    'Style preference learning',
                    'Outfit planning automation'
                ],
                'technology_components': [
                    'Computer vision for style analysis',
                    'Natural language processing for preferences',
                    'Recommendation algorithms',
                    'Virtual try-on technology'
                ]
            }
        ]
    
    def get_venture_by_industry(self, industry):
        """Get ventures by industry"""
        return self.examples.get(industry.lower().replace(' ', '_'), [])
    
    def get_venture_by_stage(self, stage):
        """Get ventures by development stage"""
        all_ventures = []
        for category in self.examples.values():
            all_ventures.extend(category)
        
        return [venture for venture in all_ventures if venture.get('stage') == stage]
    
    def get_venture_details(self, name):
        """Get detailed information for a specific venture"""
        for category in self.examples.values():
            for venture in category:
                if venture.get('name') == name:
                    return venture
        return None
    
    def generate_team_structure_example(self, venture_name):
        """Generate team structure example for a venture"""
        venture = self.get_venture_details(venture_name)
        if not venture:
            return None
        
        team_size = venture.get('team_size', 5)
        
        team_structure = {
            'executive_team': {
                'ceo': 'Vision and strategy',
                'cto': 'Technology and product development',
                'cfo': 'Financial management and fundraising',
                'cmo': 'Marketing and business development'
            },
            'department_breakdown': {
                'engineering': max(2, team_size // 3),
                'product': max(1, team_size // 6),
                'marketing': max(1, team_size // 6),
                'sales': max(1, team_size // 6),
                'operations': max(1, team_size // 8)
            },
            'hiring_timeline': [
                {'role': 'Senior Engineers', 'timeline_months': 3},
                {'role': 'Product Managers', 'timeline_months': 6},
                {'role': 'Sales Team', 'timeline_months': 9},
                {'role': 'Operations Staff', 'timeline_months': 12}
            ]
        }
        
        return team_structure
    
    def generate_funding_timeline_example(self, venture_name):
        """Generate funding timeline example"""
        venture = self.get_venture_details(venture_name)
        if not venture:
            return None
        
        stage = venture.get('stage', 'idea')
        funding_goal = venture.get('funding_goal', 1000000)
        
        timeline = []
        
        if stage in ['idea', 'prototype', 'mvp']:
            timeline.append({
                'round': 'Pre-Seed',
                'amount': funding_goal * 0.1,
                'timeline_months': 6,
                'milestones': ['MVP Development', 'Initial Team Building']
            })
        
        if stage in ['prototype', 'mvp', 'fundraising']:
            timeline.append({
                'round': 'Seed',
                'amount': funding_goal * 0.3,
                'timeline_months': 12,
                'milestones': ['Product Launch', 'Early Customer Acquisition']
            })
        
        if stage in ['mvp', 'fundraising', 'growth']:
            timeline.append({
                'round': 'Series A',
                'amount': funding_goal * 0.6,
                'timeline_months': 24,
                'milestones': ['Market Expansion', 'Team Scaling']
            })
        
        return timeline
    
    def export_ventures_to_json(self, output_path):
        """Export all venture examples to JSON file"""
        export_data = {
            'export_date': datetime.now().isoformat(),
            'total_ventures': sum(len(category) for category in self.examples.values()),
            'categories': self.examples,
            'metadata': {
                'source': 'Stockon Unified Venture Crew Examples',
                'version': '1.0',
                'categories_included': list(self.examples.keys())
            }
        }
        
        with open(output_path, 'w') as f:
            json.dump(export_data, f, indent=2)
        
        return output_data
    
    def get_venture_summary_report(self):
        """Generate summary report of all venture examples"""
        total_ventures = 0
        stage_distribution = {}
        industry_distribution = {}
        funding_distribution = {'early_stage': 0, 'growth_stage': 0, 'mature': 0}
        
        for category, ventures in self.examples.items():
            total_ventures += len(ventures)
            
            for venture in ventures:
                # Stage distribution
                stage = venture.get('stage', 'unknown')
                stage_distribution[stage] = stage_distribution.get(stage, 0) + 1
                
                # Industry distribution
                industry = venture.get('industry', 'unknown')
                industry_distribution[industry] = industry_distribution.get(industry, 0) + 1
                
                # Funding distribution
                funding_goal = venture.get('funding_goal', 0)
                if funding_goal < 5000000:
                    funding_distribution['early_stage'] += 1
                elif funding_goal < 20000000:
                    funding_distribution['growth_stage'] += 1
                else:
                    funding_distribution['mature'] += 1
        
        report = {
            'total_ventures': total_ventures,
            'stage_distribution': stage_distribution,
            'industry_distribution': industry_distribution,
            'funding_distribution': funding_distribution,
            'average_funding': sum(
                venture.get('funding_goal', 0) 
                for category in self.examples.values() 
                for venture in category
            ) / total_ventures if total_ventures > 0 else 0,
            'categories': list(self.examples.keys())
        }
        
        return report

# Example usage and demonstration
def demonstrate_venture_examples():
    """Demonstrate venture examples functionality"""
    
    # Initialize venture examples
    ventures = VentureExamples()
    
    print("=== Stockon Unified Venture Crew Examples ===\n")
    
    # Generate summary report
    report = ventures.get_venture_summary_report()
    print("Summary Report:")
    print(f"Total Ventures: {report['total_ventures']}")
    print(f"Average Funding Goal: ${report['average_funding']:,.0f}")
    print(f"Categories: {', '.join(report['categories'])}")
    print()
    
    # Show stage distribution
    print("Stage Distribution:")
    for stage, count in report['stage_distribution'].items():
        print(f"  {stage}: {count}")
    print()
    
    # Show industry distribution
    print("Industry Distribution:")
    for industry, count in report['industry_distribution'].items():
        print(f"  {industry}: {count}")
    print()
    
    # Get example ventures by industry
    print("=== Tech Startup Examples ===")
    tech_ventures = ventures.get_venture_by_industry('Technology')
    for venture in tech_ventures:
        print(f"Venture: {venture['name']}")
        print(f"Stage: {venture['stage']}")
        print(f"Funding Goal: ${venture['funding_goal']:,}")
        print(f"Team Size: {venture['team_size']}")
        print()
    
    # Get detailed venture information
    print("=== Detailed Venture Analysis ===")
    if tech_ventures:
        detailed = ventures.get_venture_details(tech_ventures[0]['name'])
        if detailed:
            print(f"Detailed analysis for: {detailed['name']}")
            print(f"Business Model: {detailed['business_model']}")
            print(f"Key Features: {', '.join(detailed.get('key_features', []))}")
            print()
    
    # Generate team structure example
    if tech_ventures:
        team_structure = ventures.generate_team_structure_example(tech_ventures[0]['name'])
        if team_structure:
            print("=== Team Structure Example ===")
            print(f"Executive Team: {', '.join(team_structure['executive_team'].keys())}")
            print("Department Breakdown:")
            for dept, count in team_structure['department_breakdown'].items():
                print(f"  {dept}: {count} people")
            print()
    
    # Export to JSON
    output_path = '/workspace/stockon-unified/tests/fixtures/venture_examples.json'
    export_result = ventures.export_ventures_to_json(output_path)
    print(f"=== Export Complete ===")
    print(f"Exported to: {output_path}")
    print(f"Total ventures exported: {export_result['total_ventures']}")
    
    return ventures

if __name__ == '__main__':
    # Run demonstration
    demonstrate_venture_examples()