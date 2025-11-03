"""
AgentCore_13: Risk Score Agent (Updated with JWT Forwarding)
Comprehensive project risk evaluation with secure JWT authentication

Security Fix: Implements JWT Forwarding instead of Service Key for user operations
"""
from typing import Dict, List, Optional, Union
from datetime import datetime
from dataclasses import dataclass, asdict
from enum import Enum
import logging
import httpx
import os
from pathlib import Path
import json

logger = logging.getLogger(__name__)

# ─────────────────────────────────────────────────────────────
# Enums & Data Classes
# ─────────────────────────────────────────────────────────────
class RiskLevel(Enum):
    """Risk levels"""
    LOW = "low"           # 61-100
    MEDIUM = "medium"     # 31-60
    HIGH = "high"         # 0-30

class RiskCategory(Enum):
    """Risk categories"""
    MARKET = "market_risk"
    EXECUTION = "execution_risk"
    FINANCIAL = "financial_risk"
    TEAM = "team_risk"

@dataclass
class RiskScore:
    """Risk assessment result"""
    overall_score: float  # 0-100
    risk_level: RiskLevel
    category_scores: Dict[str, float]
    warnings: List[str]
    recommendations: List[str]
    timestamp: str
    confidence: float  # 0-1
    user_id: Optional[str]  # For proper user attribution
    
    def to_dict(self):
        return {
            **asdict(self),
            'risk_level': self.risk_level.value
        }

# ─────────────────────────────────────────────────────────────
# Supabase Client with JWT Forwarding
# ─────────────────────────────────────────────────────────────
class SupabaseJWTClient:
    """
    Secure Supabase client that forwards user JWT instead of using Service Key
    for user-specific operations to maintain proper RLS isolation
    """
    
    def __init__(self):
        self.supabase_url = os.getenv('SUPABASE_URL')
        self.supabase_anon_key = os.getenv('SUPABASE_ANON_KEY')
        self.supabase_service_key = os.getenv('SUPABASE_SERVICE_KEY')  # Only for system operations
        
        if not self.supabase_url:
            raise ValueError("SUPABASE_URL environment variable is required")
            
    async def _get_headers(self, user_jwt: Optional[str] = None) -> Dict[str, str]:
        """Get appropriate headers for Supabase requests"""
        headers = {
            'apikey': self.supabase_anon_key,
            'Content-Type': 'application/json'
        }
        
        if user_jwt:
            # Forward user JWT for user-specific operations (RLS respected)
            headers['Authorization'] = f'Bearer {user_jwt}'
            logger.info("Using forwarded user JWT for request")
        elif self.supabase_service_key:
            # Use service key only for system operations (no user attribution)
            headers['Authorization'] = f'Bearer {self.supabase_service_key}'
            logger.warning("Using service key for system operation (no user attribution)")
        else:
            raise ValueError("Either user_jwt or service key must be provided")
            
        return headers

    async def insert_risk_assessment(
        self, 
        assessment_data: Dict, 
        user_jwt: Optional[str] = None
    ) -> Dict:
        """
        Insert risk assessment with proper user attribution
        Uses JWT forwarding to maintain RLS isolation
        """
        if not user_jwt and self.supabase_service_key:
            raise ValueError(
                "User JWT required for user-specific operations. "
                "Service Key should not be used for user-attributed data insertion."
            )
            
        headers = await self._get_headers(user_jwt)
        
        url = f"{self.supabase_url}/rest/v1/risk_assessments"
        
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(url, json=assessment_data, headers=headers)
                response.raise_for_status()
                return response.json()
        except httpx.HTTPError as e:
            logger.error(f"Failed to insert risk assessment: {e}")
            raise

    async def get_user_assessments(
        self, 
        user_id: str, 
        user_jwt: Optional[str] = None
    ) -> List[Dict]:
        """
        Get risk assessments for a specific user
        Uses JWT for proper RLS enforcement
        """
        headers = await self._get_headers(user_jwt)
        
        url = f"{self.supabase_url}/rest/v1/risk_assessments"
        params = {
            'user_id': f'eq.{user_id}',
            'select': '*'
        }
        
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.get(url, params=params, headers=headers)
                response.raise_for_status()
                return response.json()
        except httpx.HTTPError as e:
            logger.error(f"Failed to get user assessments: {e}")
            raise

    async def get_statistics(self, user_jwt: Optional[str] = None) -> Dict:
        """
        Get system statistics (uses service key, no user attribution needed)
        """
        headers = await self._get_headers(user_jwt if not self.supabase_service_key else None)
        
        # For system-wide statistics, we can use service key
        url = f"{self.supabase_url}/rest/v1/rpc/get_risk_statistics"
        
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(url, json={}, headers=headers)
                response.raise_for_status()
                return response.json()
        except httpx.HTTPError as e:
            logger.error(f"Failed to get statistics: {e}")
            # Return mock data if RPC function doesn't exist
            return {
                'total_assessments': 0,
                'approval_rate': 0.0,
                'average_score': 0.0,
                'processing_time_avg_seconds': 0
            }

# ─────────────────────────────────────────────────────────────
# AgentCore_13: Main Class
# ─────────────────────────────────────────────────────────────
class RiskScoreAgent:
    """
    AgentCore_13: Comprehensive Risk Score Agent
    NOW WITH SECURE JWT FORWARDING IMPLEMENTATION
    
    Processes 4 weighted risk categories:
    1. Market Risk (30%)
    2. Execution Risk (25%)
    3. Financial Risk (25%)
    4. Team Risk (20%)
    
    Security: Uses JWT forwarding for all user-specific operations
    """
    
    # Weights for each category
    WEIGHTS = {
        RiskCategory.MARKET: 0.30,
        RiskCategory.EXECUTION: 0.25,
        RiskCategory.FINANCIAL: 0.25,
        RiskCategory.TEAM: 0.20
    }
    
    # Thresholds
    THRESHOLDS = {
        'high_risk': 30,
        'medium_risk': 60,
        'low_risk': 61
    }

    def __init__(self):
        self.version = "1.1.0"  # Updated version with JWT security
        self.agent_id = "AgentCore_13"
        self.supabase_client = SupabaseJWTClient()
        
    # ─────────────────────────────────────────────────────────
    # Risk Calculation Methods (unchanged core logic)
    # ─────────────────────────────────────────────────────────
    
    def _calculate_market_risk(self, project: Dict) -> Dict:
        """Market risk analysis (30% weight)"""
        score = 100.0
        warnings = []
        details = {}
        
        # Market Size analysis
        tam = project.get('market_size', {})
        tam_value = tam.get('value', 0)
        
        if tam_value < 1_000_000:
            score -= 40
            warnings.append("❌ Market too small (<$1M)")
            details['market_size'] = 'very_small'
        elif tam_value < 10_000_000:
            score -= 25
            warnings.append("⚠️ Relatively small market")
            details['market_size'] = 'small'
        elif tam_value < 100_000_000:
            score -= 10
            details['market_size'] = 'medium'
        else:
            details['market_size'] = 'large'
        
        # Market Growth Rate analysis
        growth_rate = project.get('market_growth_rate', 0)
        
        if growth_rate < 0:
            score -= 25
            warnings.append("❌ Declining market")
            details['growth'] = 'negative'
        elif growth_rate < 5:
            score -= 15
            warnings.append("⚠️ Slow market growth (<5%)")
            details['growth'] = 'slow'
        elif growth_rate < 15:
            score -= 5
            details['growth'] = 'moderate'
        else:
            details['growth'] = 'fast'
        
        # Competition Level
        competitors = project.get('competitors', [])
        num_competitors = len(competitors)
        
        if num_competitors > 10:
            score -= 20
            warnings.append("❌ Very high competition (>10 competitors)")
            details['competition'] = 'very_high'
        elif num_competitors > 5:
            score -= 10
            warnings.append("⚠️ High competition")
            details['competition'] = 'high'
        elif num_competitors > 2:
            score -= 5
            details['competition'] = 'moderate'
        else:
            details['competition'] = 'low'
        
        # Market Timing
        market_stage = project.get('market_stage', 'unknown')
        
        if market_stage == 'declining':
            score -= 15
            warnings.append("❌ Market in declining stage")
        elif market_stage == 'mature':
            score -= 8
            warnings.append("⚠️ Mature market (growth challenges)")
        
        details['stage'] = market_stage
        
        return {
            'score': max(0, min(100, score)),
            'warnings': warnings,
            'details': details
        }
    
    def _calculate_execution_risk(self, project: Dict) -> Dict:
        """Execution risk analysis (25% weight)"""
        score = 100.0
        warnings = []
        details = {}
        
        # Business Plan Clarity
        has_business_plan = bool(project.get('business_plan'))
        plan_detail_level = project.get('plan_detail_level', 0)
        
        if not has_business_plan:
            score -= 30
            warnings.append("❌ No clear business plan")
            details['plan'] = 'missing'
        elif plan_detail_level < 5:
            score -= 20
            warnings.append("⚠️ Business plan not detailed enough")
            details['plan'] = 'basic'
        elif plan_detail_level < 8:
            score -= 10
            details['plan'] = 'good'
        else:
            details['plan'] = 'detailed'
        
        # Timeline Realism
        timeline_months = project.get('timeline_months', 0)
        project_complexity = project.get('complexity', 'medium')
        
        min_realistic_timeline = {
            'low': 3,
            'medium': 6,
            'high': 12
        }
        
        min_months = min_realistic_timeline.get(project_complexity, 6)
        
        if timeline_months < min_months:
            score -= 25
            warnings.append(f"❌ Unrealistic timeline (needs at least {min_months} months)")
            details['timeline'] = 'unrealistic'
        elif timeline_months < min_months * 1.5:
            score -= 15
            warnings.append("⚠️ Timeline too optimistic")
            details['timeline'] = 'optimistic'
        elif timeline_months > min_months * 3:
            score -= 10
            warnings.append("⚠️ Timeline too long")
            details['timeline'] = 'too_long'
        else:
            details['timeline'] = 'realistic'
        
        # Milestones Definition
        milestones = project.get('milestones', [])
        
        if len(milestones) < 3:
            score -= 25
            warnings.append("❌ Insufficient milestones (<3)")
            details['milestones'] = 'insufficient'
        elif len(milestones) < 5:
            score -= 15
            warnings.append("⚠️ Too few milestones")
            details['milestones'] = 'few'
        else:
            measurable = sum(1 for m in milestones if m.get('measurable', False))
            if measurable < len(milestones) * 0.7:
                score -= 10
                warnings.append("⚠️ Some milestones not measurable")
                details['milestones'] = 'not_measurable'
            else:
                details['milestones'] = 'good'
        
        # Technical Complexity
        tech_stack = project.get('tech_stack', [])
        uses_new_tech = project.get('uses_bleeding_edge_tech', False)
        
        if uses_new_tech:
            score -= 15
            warnings.append("⚠️ Using bleeding edge tech (technical risk)")
            details['tech_risk'] = 'high'
        elif len(tech_stack) > 10:
            score -= 10
            warnings.append("⚠️ High technical complexity")
            details['tech_risk'] = 'medium'
        else:
            details['tech_risk'] = 'low'
        
        return {
            'score': max(0, min(100, score)),
            'warnings': warnings,
            'details': details
        }
    
    def _calculate_financial_risk(self, project: Dict) -> Dict:
        """Financial risk analysis (25% weight)"""
        score = 100.0
        warnings = []
        details = {}
        
        funding_requested = project.get('funding_requested', 0)
        estimated_costs = project.get('estimated_costs', {})
        total_costs = sum(estimated_costs.values())
        revenue_projections = project.get('revenue_projections', {})
        
        # Funding Adequacy
        if funding_requested < total_costs * 0.8:
            score -= 35
            warnings.append("❌ Insufficient funding to cover costs")
            details['funding'] = 'insufficient'
        elif funding_requested < total_costs:
            score -= 20
            warnings.append("⚠️ Funding may not be enough")
            details['funding'] = 'tight'
        elif funding_requested > total_costs * 2:
            score -= 15
            warnings.append("⚠️ Funding request too high")
            details['funding'] = 'excessive'
        else:
            details['funding'] = 'adequate'
        
        # Revenue Projections Realism
        year1_revenue = revenue_projections.get('year1', 0)
        year2_revenue = revenue_projections.get('year2', 0)
        
        if year1_revenue == 0:
            score -= 10
            warnings.append("⚠️ No revenue projections for year 1")
            details['revenue'] = 'no_projection'
        elif year2_revenue > year1_revenue * 10:
            score -= 20
            warnings.append("⚠️ Unrealistic growth projections (>10x)")
            details['revenue'] = 'unrealistic_growth'
        elif year2_revenue < year1_revenue:
            score -= 15
            warnings.append("⚠️ Negative growth projections")
            details['revenue'] = 'negative_growth'
        else:
            details['revenue'] = 'realistic'
        
        # Burn Rate & Runway
        monthly_burn = project.get('monthly_burn_rate', 0)
        
        if monthly_burn > 0:
            runway_months = funding_requested / monthly_burn
            
            if runway_months < 6:
                score -= 35
                warnings.append("❌ Very short runway (<6 months)")
                details['runway'] = 'critical'
            elif runway_months < 12:
                score -= 20
                warnings.append("⚠️ Short runway (<12 months)")
                details['runway'] = 'short'
            elif runway_months < 18:
                score -= 10
                details['runway'] = 'adequate'
            else:
                details['runway'] = 'healthy'
        else:
            warnings.append("⚠️ No burn rate information")
            score -= 10
            details['runway'] = 'unknown'
        
        return {
            'score': max(0, min(100, score)),
            'warnings': warnings,
            'details': details
        }
    
    def _calculate_team_risk(self, project: Dict) -> Dict:
        """Team risk analysis (20% weight)"""
        score = 100.0
        warnings = []
        details = {}
        
        team = project.get('team', [])
        founder = project.get('founder', {})
        
        # Founder Experience
        years_experience = founder.get('years_experience', 0)
        previous_exits = founder.get('previous_exits', 0)
        industry_experience = founder.get('industry_experience', False)
        
        if years_experience < 2:
            score -= 30
            warnings.append("❌ Founder experience too limited (<2 years)")
            details['founder_exp'] = 'junior'
        elif years_experience < 5:
            score -= 15
            warnings.append("⚠️ Founder experience limited")
            details['founder_exp'] = 'intermediate'
        else:
            details['founder_exp'] = 'senior'
        
        if not industry_experience:
            score -= 10
            warnings.append("⚠️ No previous experience in the field")
        
        if previous_exits > 0:
            score = min(100, score + 10)  # Bonus for previous success
            details['previous_success'] = True
        
        # Team Completeness
        required_roles = ['tech', 'business', 'marketing']
        covered_roles = [role for role in required_roles if any(
            role in member.get('role', '').lower() for member in team
        )]
        
        if len(covered_roles) < 2:
            score -= 30
            warnings.append("❌ Team incomplete (missing key roles)")
            details['team_completeness'] = 'incomplete'
        elif len(covered_roles) < 3:
            score -= 15
            warnings.append("⚠️ Team needs reinforcement")
            details['team_completeness'] = 'partial'
        else:
            details['team_completeness'] = 'complete'
        
        # Team Commitment
        full_time_count = sum(1 for m in team if m.get('commitment') == 'full_time')
        total_team = len(team)
        
        if total_team == 0:
            score -= 30
            warnings.append("❌ No team defined")
            details['commitment'] = 'no_team'
        elif full_time_count == 0:
            score -= 30
            warnings.append("❌ No one committed full-time")
            details['commitment'] = 'part_time'
        elif full_time_count < total_team * 0.5:
            score -= 20
            warnings.append("⚠️ Most team part-time")
            details['commitment'] = 'mixed'
        else:
            details['commitment'] = 'full_time'
        
        return {
            'score': max(0, min(100, score)),
            'warnings': warnings,
            'details': details
        }
    
    # ─────────────────────────────────────────────────────────
    # Main Calculation Method
    # ─────────────────────────────────────────────────────────
    
    def calculate_risk_score(self, project: Dict) -> RiskScore:
        """
        Calculate comprehensive risk score for project
        
        Args:
            project: Project data dictionary
            
        Returns:
            RiskScore object with all risk metrics
        """
        start_time = datetime.now()
        
        # Calculate each category
        market = self._calculate_market_risk(project)
        execution = self._calculate_execution_risk(project)
        financial = self._calculate_financial_risk(project)
        team = self._calculate_team_risk(project)
        
        # Weighted average
        overall = (
            market['score'] * self.WEIGHTS[RiskCategory.MARKET] +
            execution['score'] * self.WEIGHTS[RiskCategory.EXECUTION] +
            financial['score'] * self.WEIGHTS[RiskCategory.FINANCIAL] +
            team['score'] * self.WEIGHTS[RiskCategory.TEAM]
        )
        
        # Determine risk level
        if overall >= self.THRESHOLDS['low_risk']:
            risk_level = RiskLevel.LOW
        elif overall >= self.THRESHOLDS['medium_risk']:
            risk_level = RiskLevel.MEDIUM
        else:
            risk_level = RiskLevel.HIGH
        
        # Collect all warnings
        all_warnings = (
            market['warnings'] +
            execution['warnings'] +
            financial['warnings'] +
            team['warnings']
        )
        
        # Generate recommendations
        recommendations = self._generate_recommendations(
            risk_level, market, execution, financial, team
        )
        
        # Calculate confidence
        confidence = self._calculate_confidence(project)
        
        # Calculate processing time
        processing_time = (datetime.now() - start_time).total_seconds() * 1000
        
        return RiskScore(
            overall_score=round(overall, 2),
            risk_level=risk_level,
            category_scores={
                'market': round(market['score'], 2),
                'execution': round(execution['score'], 2),
                'financial': round(financial['score'], 2),
                'team': round(team['score'], 2)
            },
            warnings=all_warnings,
            recommendations=recommendations,
            timestamp=datetime.now().isoformat(),
            confidence=round(confidence, 2),
            user_id=project.get('user_id')  # For proper attribution
        )
    
    # ─────────────────────────────────────────────────────────
    # Secure Storage Method with JWT Forwarding
    # ─────────────────────────────────────────────────────────
    
    async def save_assessment(
        self, 
        risk_result: RiskScore, 
        user_jwt: Optional[str] = None,
        project_id: Optional[str] = None
    ) -> Dict:
        """
        Securely save risk assessment using JWT forwarding
        
        This method ensures that:
        1. User JWT is forwarded to Supabase for proper RLS enforcement
        2. Assessment is attributed to the correct user
        3. Service Key is NOT used for user-specific operations
        
        Args:
            risk_result: The calculated risk assessment result
            user_jwt: User's JWT token (REQUIRED for user-specific operations)
            project_id: Optional project identifier
            
        Returns:
            Dict with saved assessment data
        """
        # Security validation: User JWT required for user-specific operations
        if not user_jwt:
            raise ValueError(
                "User JWT is required for user-specific risk assessment storage. "
                "Service Key cannot be used to bypass RLS for user data."
            )
        
        # Prepare assessment data for storage
        assessment_data = {
            'overall_score': risk_result.overall_score,
            'risk_level': risk_result.risk_level.value,
            'market_score': risk_result.category_scores.get('market', 0),
            'execution_score': risk_result.category_scores.get('execution', 0),
            'financial_score': risk_result.category_scores.get('financial', 0),
            'team_score': risk_result.category_scores.get('team', 0),
            'warnings': risk_result.warnings,
            'recommendations': risk_result.recommendations,
            'confidence': risk_result.confidence,
            'user_id': risk_result.user_id,  # Critical for RLS
            'project_id': project_id,
            'processing_time_ms': int((datetime.now() - datetime.fromisoformat(
                risk_result.timestamp.replace('Z', '+00:00')
            )).total_seconds() * 1000)
        }
        
        try:
            # Save using JWT forwarding (secure approach)
            result = await self.supabase_client.insert_risk_assessment(
                assessment_data, 
                user_jwt=user_jwt
            )
            
            logger.info(
                f"Risk assessment saved securely for user {risk_result.user_id} "
                f"with JWT forwarding (Service Key bypass avoided)"
            )
            
            return result
            
        except Exception as e:
            logger.error(f"Failed to save risk assessment: {e}")
            raise
    
    # ─────────────────────────────────────────────────────────
    # Helper Methods (unchanged)
    # ─────────────────────────────────────────────────────────
    
    def _generate_recommendations(
        self, 
        risk_level: RiskLevel,
        market: Dict,
        execution: Dict,
        financial: Dict,
        team: Dict
    ) -> List[str]:
        """Generate recommendations based on analysis"""
        recs = []
        
        # Market recommendations
        if market['score'] < 70:
            if market['details'].get('market_size') in ['very_small', 'small']:
                recs.append("💡 Consider expanding target market or focus on profitable niche")
            if market['details'].get('competition') in ['very_high', 'high']:
                recs.append("💡 Define competitive advantage clearly and focus on differentiation")
        
        # Execution recommendations
        if execution['score'] < 70:
            if execution['details'].get('plan') in ['missing', 'basic']:
                recs.append("💡 Develop detailed business plan with measurable milestones")
            if execution['details'].get('timeline') == 'unrealistic':
                recs.append("💡 Revise timeline to be more realistic")
        
        # Financial recommendations
        if financial['score'] < 70:
            if financial['details'].get('funding') in ['insufficient', 'tight']:
                recs.append("💡 Calculate costs accurately and add 20-30% buffer")
            if financial['details'].get('runway') in ['critical', 'short']:
                recs.append("💡 Reduce burn rate or seek more funding to ensure 12+ month runway")
        
        # Team recommendations
        if team['score'] < 70:
            if team['details'].get('team_completeness') != 'complete':
                recs.append("💡 Strengthen team with missing key roles")
            if team['details'].get('commitment') in ['part_time', 'mixed']:
                recs.append("💡 Secure full-time commitment from key members")
        
        # Overall recommendation
        if risk_level == RiskLevel.HIGH:
            recs.insert(0, "⚠️ Recommend restructuring project before funding application")
        elif risk_level == RiskLevel.MEDIUM:
            recs.insert(0, "💼 Project fundable but needs improvements")
        else:
            recs.insert(0, "✅ Project ready for funding with low risk")
        
        return recs
    
    def _calculate_confidence(self, project: Dict) -> float:
        """Calculate assessment confidence based on data completeness"""
        required_fields = [
            'market_size',
            'market_growth_rate',
            'business_plan',
            'timeline_months',
            'funding_requested',
            'estimated_costs',
            'team',
            'founder'
        ]
        
        provided = sum(1 for field in required_fields if project.get(field))
        confidence = provided / len(required_fields)
        
        return confidence

# ─────────────────────────────────────────────────────────────
# Updated Integration Class with JWT Support
# ─────────────────────────────────────────────────────────────
class ProjectEvaluator:
    """
    Final decision engine - integrates multiple agents
    NOW WITH SECURE JWT FORWARDING SUPPORT
    """
    
    def __init__(self):
        self.risk_agent = RiskScoreAgent()
    
    async def evaluate_project_with_security(
        self, 
        project: Dict, 
        user_jwt: Optional[str] = None
    ) -> Dict:
        """
        Comprehensive project evaluation with secure JWT handling
        
        Args:
            project: Project data
            user_jwt: User's JWT for secure operations (REQUIRED for user operations)
            
        Returns:
            Dict with evaluation results and security context
        """
        # 1. AI Validation (mock - integrate with AgentCore_01)
        ai_score = self._get_ai_validation_score(project)
        
        # 2. Risk Assessment
        risk_result = self.risk_agent.calculate_risk_score(project)
        
        # 3. Final Decision Logic
        decision = self._make_final_decision(
            ai_score=ai_score,
            risk_score=risk_result.overall_score,
            risk_level=risk_result.risk_level
        )
        
        # 4. Save assessment securely if JWT provided
        save_result = None
        if user_jwt:
            try:
                save_result = await self.risk_agent.save_assessment(
                    risk_result, 
                    user_jwt=user_jwt,
                    project_id=project.get('id')
                )
            except Exception as e:
                logger.error(f"Failed to save assessment: {e}")
                # Continue without saving - don't fail the evaluation
        
        return {
            'approved': decision['approved'],
            'ai_score': ai_score,
            'risk_score': risk_result.overall_score,
            'risk_level': risk_result.risk_level.value,
            'final_decision': decision['reason'],
            'confidence': risk_result.confidence,
            'warnings': risk_result.warnings,
            'recommendations': risk_result.recommendations,
            'category_scores': risk_result.category_scores,
            'user_id': risk_result.user_id,
            'saved_assessment_id': save_result.get('id') if save_result else None,
            'security_notes': {
                'jwt_used': user_jwt is not None,
                'service_key_bypassed': user_jwt is not None,
                'rls_enforced': user_jwt is not None
            }
        }
    
    def _get_ai_validation_score(self, project: Dict) -> int:
        """Mock AI validation (integrate with AgentCore_01)"""
        return project.get('mock_ai_score', 75)
    
    def _make_final_decision(
        self, 
        ai_score: int, 
        risk_score: float,
        risk_level: RiskLevel
    ) -> Dict:
        """Final decision logic"""
        if ai_score >= 75 and risk_level == RiskLevel.LOW:
            return {
                'approved': True,
                'reason': '✅ Excellent project: High AI score + Low risk'
            }
        elif ai_score >= 75 and risk_level == RiskLevel.MEDIUM:
            return {
                'approved': None,  # Needs human review
                'reason': '📋 Needs review: High AI but medium risk'
            }
        else:
            return {
                'approved': False,
                'reason': f'❌ Rejected: AI={ai_score}, Risk={risk_level.value}'
            }

# ─────────────────────────────────────────────────────────────
# Usage Example
# ─────────────────────────────────────────────────────────────
if __name__ == "__main__":
    import asyncio
    
    async def main():
        # Sample project data
        sample_project = {
            'name': 'AI Chatbot SaaS',
            'user_id': 'user-123',  # Critical for proper attribution
            'market_size': {'value': 50_000_000},
            'market_growth_rate': 25,
            'market_stage': 'emerging',
            'competitors': ['Intercom', 'Drift'],
            'business_plan': 'detailed_plan.pdf',
            'plan_detail_level': 8,
            'timeline_months': 8,
            'complexity': 'medium',
            'milestones': [
                {'name': 'MVP', 'measurable': True},
                {'name': 'Beta Launch', 'measurable': True},
                {'name': '100 Users', 'measurable': True},
                {'name': 'Revenue $5K MRR', 'measurable': True}
            ],
            'tech_stack': ['React', 'Node.js', 'OpenAI API'],
            'uses_bleeding_edge_tech': False,
            'funding_requested': 75_000,
            'estimated_costs': {
                'development': 40_000,
                'marketing': 20_000,
                'operations': 15_000
            },
            'revenue_projections': {
                'year1': 60_000,
                'year2': 180_000
            },
            'monthly_burn_rate': 5_000,
            'founder': {
                'years_experience': 6,
                'previous_exits': 0,
                'industry_experience': True
            },
            'team': [
                {'role': 'tech_lead', 'commitment': 'full_time'},
                {'role': 'marketing', 'commitment': 'full_time'},
                {'role': 'sales', 'commitment': 'part_time'}
            ]
        }
        
        # Mock JWT (in reality, this would come from user authentication)
        user_jwt = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.example.jwt.token"
        
        # Create evaluator and run evaluation
        evaluator = ProjectEvaluator()
        result = await evaluator.evaluate_project_with_security(
            sample_project, 
            user_jwt=user_jwt  # JWT forwarding for security
        )
        
        # Print results
        print("=" * 60)
        print(f"🎯 Risk Assessment for: {sample_project['name']}")
        print("=" * 60)
        print(f"\n📊 Overall Risk Score: {result['risk_score']}/100")
        print(f"🎚️  Risk Level: {result['risk_level'].upper()}")
        print(f"🎯 Confidence: {result['confidence'] * 100}%")
        print(f"🔐 Security: JWT Used={result['security_notes']['jwt_used']}")
        
        print("\n📈 Category Breakdown:")
        for category, score in result['category_scores'].items():
            print(f"  • {category.capitalize()}: {score}/100")
        
        if result['warnings']:
            print(f"\n⚠️  Warnings ({len(result['warnings'])}):")
            for warning in result['warnings']:
                print(f"  {warning}")
        
        if result['recommendations']:
            print(f"\n💡 Recommendations ({len(result['recommendations'])}):")
            for rec in result['recommendations']:
                print(f"  {rec}")
        
        print("\n" + "=" * 60)
    
    # Run the example
    asyncio.run(main())