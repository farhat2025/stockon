"""
AgentCore_13: Risk Score Agent - Clean Implementation
=====================================================

A comprehensive project risk evaluation agent that analyzes 4 weighted risk categories:
1. Market Risk (30%) - Market size, growth, competition, timing
2. Execution Risk (25%) - Business plan, timeline, milestones, technical complexity
3. Financial Risk (25%) - Funding adequacy, revenue projections, runway
4. Team Risk (20%) - Founder experience, team completeness, commitment

Risk Score: 0-100
- 0-30: High Risk (Reject)
- 31-60: Medium Risk (Review)
- 61-100: Low Risk (Approve)

Features:
- JWT-based security for user operations
- Supabase integration for data persistence
- Comprehensive risk analysis with recommendations
- Real-time risk assessment capabilities
- Type-safe implementation with full type hints
- Production-ready with proper error handling

Author: STOCKON Platform
Version: 2.0.0 (Clean)
License: MIT
"""

import logging
import os
from datetime import datetime
from enum import Enum
from typing import Dict, List, Optional, Union, Any
from dataclasses import dataclass, asdict
import httpx
import json

# Configure logging
logger = logging.getLogger(__name__)

# ──────────────────────────────────────────────────────────────────────────────
# Enums and Data Classes
# ──────────────────────────────────────────────────────────────────────────────


class RiskLevel(Enum):
    """Risk levels for project evaluation"""
    LOW = "low"           # 61-100: Safe to fund
    MEDIUM = "medium"     # 31-60: Needs review
    HIGH = "high"         # 0-30: High risk


class RiskCategory(Enum):
    """Risk categories for analysis"""
    MARKET = "market_risk"
    EXECUTION = "execution_risk"
    FINANCIAL = "financial_risk"
    TEAM = "team_risk"


@dataclass
class RiskScore:
    """
    Risk assessment result data structure
    
    Attributes:
        overall_score: Overall risk score (0-100)
        risk_level: Risk level classification
        category_scores: Individual category scores
        warnings: List of risk warnings
        recommendations: List of improvement recommendations
        timestamp: Assessment timestamp
        confidence: Assessment confidence (0-1)
        user_id: User identifier for attribution
        project_id: Optional project identifier
    """
    overall_score: float
    risk_level: RiskLevel
    category_scores: Dict[str, float]
    warnings: List[str]
    recommendations: List[str]
    timestamp: str
    confidence: float
    user_id: Optional[str] = None
    project_id: Optional[str] = None
    processing_time_ms: Optional[int] = None

    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary for JSON serialization"""
        result = asdict(self)
        result['risk_level'] = self.risk_level.value
        return result


# ──────────────────────────────────────────────────────────────────────────────
# Configuration Constants
# ──────────────────────────────────────────────────────────────────────────────


class RiskConfig:
    """Configuration constants for risk calculations"""
    
    # Category weights (must sum to 1.0)
    WEIGHTS = {
        RiskCategory.MARKET: 0.30,
        RiskCategory.EXECUTION: 0.25,
        RiskCategory.FINANCIAL: 0.25,
        RiskCategory.TEAM: 0.20
    }
    
    # Risk thresholds
    THRESHOLDS = {
        'high_risk': 30,
        'medium_risk': 60,
        'low_risk': 61
    }
    
    # Required fields for confidence calculation
    REQUIRED_FIELDS = [
        'market_size',
        'market_growth_rate',
        'business_plan',
        'timeline_months',
        'funding_requested',
        'estimated_costs',
        'team',
        'founder'
    ]


# ──────────────────────────────────────────────────────────────────────────────
# Supabase Integration
# ──────────────────────────────────────────────────────────────────────────────


class SupabaseClient:
    """
    Supabase client for secure data operations
    
    Uses JWT forwarding for user-specific operations to maintain
    proper RLS (Row Level Security) isolation.
    """
    
    def __init__(self) -> None:
        """Initialize Supabase client with environment variables"""
        self.supabase_url = os.getenv('SUPABASE_URL')
        self.supabase_anon_key = os.getenv('SUPABASE_ANON_KEY')
        self.supabase_service_key = os.getenv('SUPABASE_SERVICE_KEY')
        
        if not self.supabase_url:
            raise ValueError("SUPABASE_URL environment variable is required")
        if not self.supabase_anon_key:
            raise ValueError("SUPABASE_ANON_KEY environment variable is required")
            
        logger.info("Supabase client initialized")
    
    async def _get_headers(self, user_jwt: Optional[str] = None) -> Dict[str, str]:
        """
        Get appropriate headers for Supabase requests
        
        Args:
            user_jwt: User JWT token for authenticated requests
            
        Returns:
            Dictionary of HTTP headers
        """
        headers = {
            'apikey': self.supabase_anon_key,
            'Content-Type': 'application/json'
        }
        
        if user_jwt:
            headers['Authorization'] = f'Bearer {user_jwt}'
            logger.debug("Using user JWT for request")
        elif self.supabase_service_key:
            headers['Authorization'] = f'Bearer {self.supabase_service_key}'
            logger.warning("Using service key (bypasses RLS)")
        else:
            raise ValueError("Either user_jwt or service key must be provided")
            
        return headers
    
    async def insert_risk_assessment(
        self, 
        assessment_data: Dict[str, Any], 
        user_jwt: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Insert risk assessment with proper user attribution
        
        Args:
            assessment_data: Assessment data to insert
            user_jwt: User JWT token
            
        Returns:
            Insert response data
            
        Raises:
            httpx.HTTPError: On HTTP request failure
        """
        if not user_jwt and self.supabase_service_key:
            raise ValueError(
                "User JWT required for user-specific operations. "
                "Service Key should not be used for user-attributed data."
            )
        
        headers = await self._get_headers(user_jwt)
        url = f"{self.supabase_url}/rest/v1/risk_assessments"
        
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(url, json=assessment_data, headers=headers)
                response.raise_for_status()
                logger.info("Risk assessment inserted successfully")
                return response.json()
        except httpx.HTTPError as e:
            logger.error(f"Failed to insert risk assessment: {e}")
            raise
    
    async def get_user_assessments(
        self, 
        user_id: str, 
        user_jwt: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        Get risk assessments for a specific user
        
        Args:
            user_id: User identifier
            user_jwt: User JWT token
            
        Returns:
            List of user assessments
            
        Raises:
            httpx.HTTPError: On HTTP request failure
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
    
    async def get_statistics(self, user_jwt: Optional[str] = None) -> Dict[str, Any]:
        """
        Get system statistics
        
        Args:
            user_jwt: User JWT token
            
        Returns:
            Statistics data
        """
        headers = await self._get_headers(
            user_jwt if not self.supabase_service_key else None
        )
        
        # Try to get statistics via RPC function
        url = f"{self.supabase_url}/rest/v1/rpc/get_risk_statistics"
        
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                response = await client.post(url, json={}, headers=headers)
                response.raise_for_status()
                return response.json()
        except httpx.HTTPError as e:
            logger.warning(f"RPC function not available: {e}")
            # Return default statistics
            return {
                'total_assessments': 0,
                'approval_rate': 0.0,
                'average_score': 0.0,
                'processing_time_avg_seconds': 0,
                'by_risk_level': {'low': 0, 'medium': 0, 'high': 0},
                'by_category_avg': {
                    'market': 0.0,
                    'execution': 0.0,
                    'financial': 0.0,
                    'team': 0.0
                }
            }


# ──────────────────────────────────────────────────────────────────────────────
# Core Risk Score Agent
# ──────────────────────────────────────────────────────────────────────────────


class RiskScoreAgent:
    """
    AgentCore_13: Comprehensive Risk Score Agent
    
    Provides comprehensive project risk evaluation across 4 weighted categories.
    Integrates with Supabase for secure data operations and persistent storage.
    """
    
    def __init__(self) -> None:
        """Initialize the Risk Score Agent"""
        self.version = "2.0.0"
        self.agent_id = "AgentCore_13"
        self.config = RiskConfig()
        self.supabase_client = SupabaseClient()
        
        logger.info(f"RiskScoreAgent v{self.version} initialized")
    
    # ────────────────────────────────────────────────────────────────────────
    # Risk Calculation Methods
    # ────────────────────────────────────────────────────────────────────────
    
    def _calculate_market_risk(self, project: Dict[str, Any]) -> Dict[str, Any]:
        """
        Calculate market risk score (30% weight)
        
        Analyzes:
        - Total Addressable Market (TAM) size
        - Market growth rate
        - Competition level
        - Market timing
        
        Args:
            project: Project data dictionary
            
        Returns:
            Dictionary containing score, warnings, and details
        """
        score = 100.0
        warnings = []
        details = {}
        
        # Market Size Analysis (40 points)
        tam_data = project.get('market_size', {})
        if isinstance(tam_data, dict):
            tam_value = tam_data.get('value', 0)
        else:
            tam_value = tam_data or 0
        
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
        
        # Market Growth Rate Analysis (25 points)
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
        
        # Competition Level Analysis (20 points)
        competitors = project.get('competitors', [])
        num_competitors = len(competitors) if isinstance(competitors, list) else 0
        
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
        
        # Market Timing Analysis (15 points)
        market_stage = project.get('market_stage', 'unknown')
        
        if market_stage == 'declining':
            score -= 15
            warnings.append("❌ Market in declining stage")
        elif market_stage == 'mature':
            score -= 8
            warnings.append("⚠️ Mature market (growth challenges)")
        elif market_stage in ['early', 'emerging']:
            details['stage'] = market_stage
        else:
            details['stage'] = market_stage
        
        return {
            'score': max(0, min(100, score)),
            'warnings': warnings,
            'details': details
        }
    
    def _calculate_execution_risk(self, project: Dict[str, Any]) -> Dict[str, Any]:
        """
        Calculate execution risk score (25% weight)
        
        Analyzes:
        - Business plan clarity
        - Timeline realism
        - Milestone definition
        - Technical complexity
        
        Args:
            project: Project data dictionary
            
        Returns:
            Dictionary containing score, warnings, and details
        """
        score = 100.0
        warnings = []
        details = {}
        
        # Business Plan Clarity (30 points)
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
        
        # Timeline Realism (25 points)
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
        
        # Milestones Definition (25 points)
        milestones = project.get('milestones', [])
        if isinstance(milestones, list):
            if len(milestones) < 3:
                score -= 25
                warnings.append("❌ Insufficient milestones (<3)")
                details['milestones'] = 'insufficient'
            elif len(milestones) < 5:
                score -= 15
                warnings.append("⚠️ Too few milestones")
                details['milestones'] = 'few'
            else:
                measurable = sum(
                    1 for m in milestones 
                    if isinstance(m, dict) and m.get('measurable', False)
                )
                if measurable < len(milestones) * 0.7:
                    score -= 10
                    warnings.append("⚠️ Some milestones not measurable")
                    details['milestones'] = 'not_measurable'
                else:
                    details['milestones'] = 'good'
        else:
            score -= 25
            warnings.append("❌ No milestones defined")
            details['milestones'] = 'missing'
        
        # Technical Complexity (20 points)
        tech_stack = project.get('tech_stack', [])
        uses_new_tech = project.get('uses_bleeding_edge_tech', False)
        
        if uses_new_tech:
            score -= 15
            warnings.append("⚠️ Using bleeding edge tech (technical risk)")
            details['tech_risk'] = 'high'
        elif isinstance(tech_stack, list) and len(tech_stack) > 10:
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
    
    def _calculate_financial_risk(self, project: Dict[str, Any]) -> Dict[str, Any]:
        """
        Calculate financial risk score (25% weight)
        
        Analyzes:
        - Funding adequacy
        - Revenue projections realism
        - Burn rate and runway
        
        Args:
            project: Project data dictionary
            
        Returns:
            Dictionary containing score, warnings, and details
        """
        score = 100.0
        warnings = []
        details = {}
        
        funding_requested = project.get('funding_requested', 0)
        estimated_costs = project.get('estimated_costs', {})
        revenue_projections = project.get('revenue_projections', {})
        
        # Calculate total costs
        if isinstance(estimated_costs, dict):
            total_costs = sum(estimated_costs.values())
        else:
            total_costs = 0
        
        # Funding Adequacy Analysis (35 points)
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
        
        # Revenue Projections Realism (30 points)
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
        
        # Burn Rate & Runway Analysis (35 points)
        monthly_burn = project.get('monthly_burn_rate', 0)
        
        if monthly_burn > 0 and funding_requested > 0:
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
    
    def _calculate_team_risk(self, project: Dict[str, Any]) -> Dict[str, Any]:
        """
        Calculate team risk score (20% weight)
        
        Analyzes:
        - Founder experience
        - Team completeness
        - Team commitment level
        
        Args:
            project: Project data dictionary
            
        Returns:
            Dictionary containing score, warnings, and details
        """
        score = 100.0
        warnings = []
        details = {}
        
        team = project.get('team', [])
        founder = project.get('founder', {})
        
        # Founder Experience Analysis (40 points)
        years_experience = founder.get('years_experience', 0) if isinstance(founder, dict) else 0
        previous_exits = founder.get('previous_exits', 0) if isinstance(founder, dict) else 0
        industry_experience = founder.get('industry_experience', False) if isinstance(founder, dict) else False
        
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
            # Bonus for previous success
            score = min(100, score + 10)
            details['previous_success'] = True
        
        # Team Completeness Analysis (30 points)
        required_roles = ['tech', 'business', 'marketing']
        covered_roles = []
        
        if isinstance(team, list):
            for role in required_roles:
                if any(
                    role.lower() in str(member.get('role', '')).lower()
                    for member in team
                ):
                    covered_roles.append(role)
        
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
        
        # Team Commitment Analysis (30 points)
        if isinstance(team, list):
            full_time_count = sum(
                1 for member in team
                if isinstance(member, dict) and member.get('commitment') == 'full_time'
            )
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
        else:
            score -= 30
            warnings.append("❌ No team defined")
            details['commitment'] = 'no_team'
        
        return {
            'score': max(0, min(100, score)),
            'warnings': warnings,
            'details': details
        }
    
    # ────────────────────────────────────────────────────────────────────────
    # Main Calculation Method
    # ────────────────────────────────────────────────────────────────────────
    
    def calculate_risk_score(self, project: Dict[str, Any]) -> RiskScore:
        """
        Calculate comprehensive risk score for project
        
        Args:
            project: Project data dictionary
            
        Returns:
            RiskScore object with comprehensive assessment
        """
        start_time = datetime.now()
        
        # Calculate each risk category
        market = self._calculate_market_risk(project)
        execution = self._calculate_execution_risk(project)
        financial = self._calculate_financial_risk(project)
        team = self._calculate_team_risk(project)
        
        # Calculate weighted overall score
        overall = (
            market['score'] * self.config.WEIGHTS[RiskCategory.MARKET] +
            execution['score'] * self.config.WEIGHTS[RiskCategory.EXECUTION] +
            financial['score'] * self.config.WEIGHTS[RiskCategory.FINANCIAL] +
            team['score'] * self.config.WEIGHTS[RiskCategory.TEAM]
        )
        
        # Determine risk level
        if overall >= self.config.THRESHOLDS['low_risk']:
            risk_level = RiskLevel.LOW
        elif overall >= self.config.THRESHOLDS['medium_risk']:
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
        processing_time = int((datetime.now() - start_time).total_seconds() * 1000)
        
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
            user_id=project.get('user_id'),
            project_id=project.get('id'),
            processing_time_ms=processing_time
        )
    
    # ────────────────────────────────────────────────────────────────────────
    # Data Persistence Methods
    # ────────────────────────────────────────────────────────────────────────
    
    async def save_assessment(
        self, 
        risk_result: RiskScore, 
        user_jwt: Optional[str] = None,
        project_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Securely save risk assessment using JWT forwarding
        
        Args:
            risk_result: The calculated risk assessment result
            user_jwt: User's JWT token (REQUIRED for user-specific operations)
            project_id: Optional project identifier
            
        Returns:
            Dictionary with saved assessment data
            
        Raises:
            ValueError: If user_jwt is required but not provided
            httpx.HTTPError: On HTTP request failure
        """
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
            'user_id': risk_result.user_id,
            'project_id': project_id or risk_result.project_id,
            'processing_time_ms': risk_result.processing_time_ms
        }
        
        try:
            result = await self.supabase_client.insert_risk_assessment(
                assessment_data, 
                user_jwt=user_jwt
            )
            
            logger.info(
                f"Risk assessment saved for user {risk_result.user_id} "
                f"with JWT forwarding"
            )
            
            return result
            
        except Exception as e:
            logger.error(f"Failed to save risk assessment: {e}")
            raise
    
    # ────────────────────────────────────────────────────────────────────────
    # Helper Methods
    # ────────────────────────────────────────────────────────────────────────
    
    def _generate_recommendations(
        self,
        risk_level: RiskLevel,
        market: Dict[str, Any],
        execution: Dict[str, Any],
        financial: Dict[str, Any],
        team: Dict[str, Any]
    ) -> List[str]:
        """
        Generate recommendations based on risk analysis
        
        Args:
            risk_level: Overall risk level
            market: Market risk analysis results
            execution: Execution risk analysis results
            financial: Financial risk analysis results
            team: Team risk analysis results
            
        Returns:
            List of recommendations
        """
        recommendations = []
        
        # Market recommendations
        if market['score'] < 70:
            if market['details'].get('market_size') in ['very_small', 'small']:
                recommendations.append(
                    "💡 Consider expanding target market or focus on profitable niche"
                )
            if market['details'].get('competition') in ['very_high', 'high']:
                recommendations.append(
                    "💡 Define competitive advantage clearly and focus on differentiation"
                )
        
        # Execution recommendations
        if execution['score'] < 70:
            if execution['details'].get('plan') in ['missing', 'basic']:
                recommendations.append(
                    "💡 Develop detailed business plan with measurable milestones"
                )
            if execution['details'].get('timeline') == 'unrealistic':
                recommendations.append(
                    "💡 Revise timeline to be more realistic"
                )
            if execution['details'].get('tech_risk') == 'high':
                recommendations.append(
                    "💡 Consider using proven technologies to reduce technical risk"
                )
        
        # Financial recommendations
        if financial['score'] < 70:
            if financial['details'].get('funding') in ['insufficient', 'tight']:
                recommendations.append(
                    "💡 Calculate costs accurately and add 20-30% buffer"
                )
            if financial['details'].get('runway') in ['critical', 'short']:
                recommendations.append(
                    "💡 Reduce burn rate or seek more funding to ensure 12+ month runway"
                )
        
        # Team recommendations
        if team['score'] < 70:
            if team['details'].get('team_completeness') != 'complete':
                recommendations.append(
                    "💡 Strengthen team with missing key roles"
                )
            if team['details'].get('commitment') in ['part_time', 'mixed']:
                recommendations.append(
                    "💡 Secure full-time commitment from key members"
                )
            if team['details'].get('founder_exp') == 'junior':
                recommendations.append(
                    "💡 Consider bringing in experienced advisors or co-founders"
                )
        
        # Overall recommendation
        if risk_level == RiskLevel.HIGH:
            recommendations.insert(
                0,
                "⚠️ Recommend restructuring project before funding application"
            )
        elif risk_level == RiskLevel.MEDIUM:
            recommendations.insert(
                0,
                "💼 Project fundable but needs improvements"
            )
        else:
            recommendations.insert(
                0,
                "✅ Project ready for funding with low risk"
            )
        
        return recommendations
    
    def _calculate_confidence(self, project: Dict[str, Any]) -> float:
        """
        Calculate assessment confidence based on data completeness
        
        Args:
            project: Project data dictionary
            
        Returns:
            Confidence score between 0 and 1
        """
        provided = sum(
            1 for field in self.config.REQUIRED_FIELDS 
            if project.get(field) is not None and project.get(field) != ""
        )
        
        confidence = provided / len(self.config.REQUIRED_FIELDS)
        return confidence


# ──────────────────────────────────────────────────────────────────────────────
# Integration Layer
# ──────────────────────────────────────────────────────────────────────────────


class ProjectEvaluator:
    """
    Final decision engine that integrates multiple agents
    
    Combines AI validation with risk assessment to make final funding decisions.
    """
    
    def __init__(self) -> None:
        """Initialize the project evaluator"""
        self.risk_agent = RiskScoreAgent()
        logger.info("ProjectEvaluator initialized")
    
    async def evaluate_project_with_security(
        self, 
        project: Dict[str, Any], 
        user_jwt: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Comprehensive project evaluation with secure JWT handling
        
        Args:
            project: Project data
            user_jwt: User's JWT for secure operations
            
        Returns:
            Dictionary with evaluation results
        """
        # 1. AI Validation (mock implementation)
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
            'project_id': risk_result.project_id,
            'saved_assessment_id': save_result.get('id') if save_result else None,
            'security_notes': {
                'jwt_used': user_jwt is not None,
                'rls_enforced': user_jwt is not None
            }
        }
    
    def _get_ai_validation_score(self, project: Dict[str, Any]) -> int:
        """
        Get AI validation score (mock implementation)
        
        Args:
            project: Project data
            
        Returns:
            AI validation score (0-100)
        """
        # TODO: Integrate with actual AgentCore_01
        return project.get('mock_ai_score', 75)
    
    def _make_final_decision(
        self,
        ai_score: int,
        risk_score: float,
        risk_level: RiskLevel
    ) -> Dict[str, Any]:
        """
        Make final decision based on AI and risk scores
        
        Args:
            ai_score: AI validation score
            risk_score: Risk assessment score
            risk_level: Risk level
            
        Returns:
            Decision dictionary
        """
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


# ──────────────────────────────────────────────────────────────────────────────
# Utility Functions
# ──────────────────────────────────────────────────────────────────────────────


def validate_project_data(project: Dict[str, Any]) -> List[str]:
    """
    Validate project data for required fields
    
    Args:
        project: Project data dictionary
        
    Returns:
        List of validation errors
    """
    errors = []
    
    # Required string fields
    required_strings = ['name', 'description']
    for field in required_strings:
        if not project.get(field) or len(str(project[field]).strip()) < 3:
            errors.append(f"{field} must be at least 3 characters long")
    
    # Required numeric fields
    if not isinstance(project.get('funding_requested'), (int, float)) or project.get('funding_requested', 0) <= 0:
        errors.append("funding_requested must be a positive number")
    
    # Required dict fields
    required_dicts = ['market_size', 'estimated_costs']
    for field in required_dicts:
        if not isinstance(project.get(field), dict):
            errors.append(f"{field} must be a dictionary")
    
    # Required list fields
    required_lists = ['team', 'milestones']
    for field in required_lists:
        if not isinstance(project.get(field), list) or len(project.get(field, [])) == 0:
            errors.append(f"{field} must be a non-empty list")
    
    return errors


# ──────────────────────────────────────────────────────────────────────────────
# Main Entry Point
# ──────────────────────────────────────────────────────────────────────────────


if __name__ == "__main__":
    import asyncio
    
    async def main():
        """Example usage of the Risk Score Agent"""
        
        # Sample project data
        sample_project = {
            'id': 'project-123',
            'user_id': 'user-456',
            'name': 'AI Chatbot SaaS Platform',
            'description': 'A comprehensive AI-powered customer service chatbot platform',
            'market_size': {'value': 50_000_000},
            'market_growth_rate': 25,
            'market_stage': 'emerging',
            'competitors': ['Intercom', 'Drift', 'Zendesk Chat'],
            'business_plan': 'comprehensive_business_plan.pdf',
            'plan_detail_level': 8,
            'timeline_months': 8,
            'complexity': 'medium',
            'milestones': [
                {'name': 'MVP Development', 'measurable': True},
                {'name': 'Beta Launch', 'measurable': True},
                {'name': '100 Active Users', 'measurable': True},
                {'name': '$5K MRR', 'measurable': True}
            ],
            'tech_stack': ['React', 'Node.js', 'OpenAI API', 'PostgreSQL'],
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
                {'role': 'marketing_director', 'commitment': 'full_time'},
                {'role': 'sales_manager', 'commitment': 'part_time'}
            ]
        }
        
        # Mock JWT token
        user_jwt = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.example.jwt.token"
        
        # Create evaluator and run evaluation
        evaluator = ProjectEvaluator()
        result = await evaluator.evaluate_project_with_security(
            sample_project, 
            user_jwt=user_jwt
        )
        
        # Print results
        print("=" * 80)
        print(f"🎯 Risk Assessment for: {sample_project['name']}")
        print("=" * 80)
        print(f"\n📊 Overall Risk Score: {result['risk_score']}/100")
        print(f"🎚️  Risk Level: {result['risk_level'].upper()}")
        print(f"🎯 AI Score: {result['ai_score']}/100")
        print(f"✅ Final Decision: {result['approved']}")
        print(f"🔐 Security: JWT Used={result['security_notes']['jwt_used']}")
        print(f"🎯 Confidence: {result['confidence'] * 100}%")
        
        print("\n📈 Category Breakdown:")
        for category, score in result['category_scores'].items():
            bar = "█" * int(score / 5) + "░" * (20 - int(score / 5))
            print(f"  • {category.capitalize():12}: {score:6.1f}/100 {bar}")
        
        if result['warnings']:
            print(f"\n⚠️  Warnings ({len(result['warnings'])}):")
            for warning in result['warnings']:
                print(f"    {warning}")
        
        if result['recommendations']:
            print(f"\n💡 Recommendations ({len(result['recommendations'])}):")
            for rec in result['recommendations']:
                print(f"    {rec}")
        
        print(f"\n💾 Assessment ID: {result.get('saved_assessment_id', 'Not saved')}")
        print("\n" + "=" * 80)
        
        # Additional statistics
        print(f"📊 Processing Details:")
        print(f"   • User ID: {result['user_id']}")
        print(f"   • Project ID: {result['project_id']}")
        print(f"   • Timestamp: {datetime.now().isoformat()}")
        print(f"   • Agent Version: {evaluator.risk_agent.version}")
    
    # Run the example
    asyncio.run(main())