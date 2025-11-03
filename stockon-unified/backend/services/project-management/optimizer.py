# backend/portfolio/optimizer.py

import numpy as np
import pandas as pd
from scipy.optimize import minimize
from typing import Dict, List, Tuple
import os
from supabase import create_client
from datetime import datetime, timedelta

class PortfolioOptimizer:
    """Portfolio optimization using Modern Portfolio Theory"""
    
    def __init__(self):
        self.db = create_client(
            os.getenv("SUPABASE_URL"),
            os.getenv("SUPABASE_KEY")
        )
        self.risk_free_rate = 0.02  # 2% annual risk-free rate
        self.optimization_window = 90  # Days of data for optimization
        
    def optimize_new_portfolio(self, total_budget: float = 10000, 
                              min_agents: int = 20) -> Dict:
        """Optimize allocation for new portfolio of agents"""
        
        print(f"\n📊 Optimizing portfolio allocation: ${total_budget:,.2f}")
        
        # Get historical data for optimization
        historical_data = self._get_historical_performance()
        
        if len(historical_data) < min_agents:
            print(f"⚠️  Using naive allocation (need {min_agents}+ agents for optimization)")
            return self._naive_allocation(total_budget, min_agents)
        
        # Calculate expected returns and covariance matrix
        returns_data = self._calculate_returns(historical_data)
        expected_returns = returns_data['expected_returns']
        covariance_matrix = returns_data['covariance_matrix']
        
        # Find optimal allocation
        optimal_weights = self._find_optimal_weights(expected_returns, covariance_matrix)
        
        # Create allocation plan
        allocation = self._create_allocation_plan(
            optimal_weights, 
            expected_returns, 
            total_budget
        )
        
        # Calculate portfolio metrics
        portfolio_metrics = self._calculate_portfolio_metrics(
            allocation, 
            expected_returns, 
            covariance_matrix
        )
        
        print(f"✅ Optimized allocation:")
        print(f"   Expected Annual Return: {portfolio_metrics['expected_return']*100:.1f}%")
        print(f"   Portfolio Risk (σ): {portfolio_metrics['portfolio_risk']*100:.1f}%")
        print(f"   Sharpe Ratio: {portfolio_metrics['sharpe_ratio']:.2f}")
        print(f"   Max Allocation: {allocation['max_allocation']*100:.1f}%")
        
        return {
            'allocation_plan': allocation,
            'portfolio_metrics': portfolio_metrics,
            'improvement_vs_naive': self._compare_to_naive(allocation, expected_returns, covariance_matrix)
        }
    
    def rebalance_existing_portfolio(self, additional_budget: float = 0) -> Dict:
        """Rebalance existing portfolio"""
        
        print(f"\n⚖️  Rebalancing portfolio (${additional_budget:,.2f} additional)")
        
        # Get current portfolio
        current_agents = self.db.table('portfolio_agents').select('*').eq('status', 'active').execute()
        
        if not current_agents.data:
            return {'error': 'No active agents to rebalance'}
        
        # Calculate current allocation and performance
        current_allocation = self._get_current_allocation(current_agents.data)
        
        # Get historical performance data
        historical_data = self._get_historical_performance()
        returns_data = self._calculate_returns(historical_data)
        
        # Find new optimal weights
        expected_returns = returns_data['expected_returns']
        covariance_matrix = returns_data['covariance_matrix']
        optimal_weights = self._find_optimal_weights(expected_returns, covariance_matrix)
        
        # Calculate rebalancing trades
        total_value = current_allocation['total_value'] + additional_budget
        rebalancing_plan = self._calculate_rebalancing_trades(
            current_allocation,
            optimal_weights,
            total_value
        )
        
        # Execute rebalancing (update investment amounts)
        self._execute_rebalancing(rebalancing_plan)
        
        print(f"✅ Rebalancing complete:")
        print(f"   Trades executed: {len(rebalancing_plan['trades'])}")
        print(f"   Portfolio value: ${total_value:,.2f}")
        
        return {
            'rebalancing_plan': rebalancing_plan,
            'new_portfolio_value': total_value,
            'sharpe_ratio': self._calculate_sharpe_ratio(optimal_weights, expected_returns, covariance_matrix)
        }
    
    def _get_historical_performance(self) -> pd.DataFrame:
        """Get historical performance data for all agents"""
        
        end_date = datetime.now()
        start_date = end_date - timedelta(days=self.optimization_window)
        
        # Get revenue data for optimization period
        revenue_data = self.db.table('agent_revenue').select('*').gte(
            'date', start_date.isoformat()
        ).lte(
            'date', end_date.isoformat()
        ).execute()
        
        if not revenue_data.data:
            return pd.DataFrame()
        
        df = pd.DataFrame(revenue_data.data)
        df['date'] = pd.to_datetime(df['date'])
        df = df.sort_values(['portfolio_agent_id', 'date'])
        
        return df
    
    def _calculate_returns(self, historical_data: pd.DataFrame) -> Dict:
        """Calculate expected returns and covariance matrix"""
        
        if historical_data.empty:
            return {
                'expected_returns': np.array([]),
                'covariance_matrix': np.array([])
            }
        
        # Pivot data to get returns by agent
        pivot_data = historical_data.pivot(
            index='date', 
            columns='portfolio_agent_id', 
            values='profit'
        ).fillna(0)
        
        # Calculate daily returns
        daily_returns = pivot_data.pct_change().dropna()
        
        # Annualize returns (assume 252 trading days)
        expected_returns = daily_returns.mean() * 252
        
        # Calculate covariance matrix
        covariance_matrix = daily_returns.cov() * 252
        
        return {
            'expected_returns': expected_returns.values,
            'covariance_matrix': covariance_matrix.values,
            'agent_ids': list(pivot_data.columns)
        }
    
    def _find_optimal_weights(self, expected_returns: np.array, 
                             covariance_matrix: np.array) -> np.array:
        """Find optimal portfolio weights using mean-variance optimization"""
        
        n_assets = len(expected_returns)
        
        if n_assets == 0:
            return np.array([])
        
        # Objective function: maximize Sharpe ratio
        def objective(weights):
            portfolio_return = np.sum(weights * expected_returns)
            portfolio_risk = np.sqrt(np.dot(weights.T, np.dot(covariance_matrix, weights)))
            
            if portfolio_risk == 0:
                return -portfolio_return  # If no risk, maximize return
            
            sharpe_ratio = (portfolio_return - self.risk_free_rate) / portfolio_risk
            return -sharpe_ratio  # Minimize negative Sharpe ratio
        
        # Constraints
        constraints = [
            {'type': 'eq', 'fun': lambda w: np.sum(w) - 1}  # Weights sum to 1
        ]
        
        # Bounds: between 1% and 20% allocation per agent
        bounds = [(0.01, 0.20) for _ in range(n_assets)]
        
        # Initial guess: equal weights
        initial_guess = np.array([1.0 / n_assets] * n_assets)
        
        # Optimize
        result = minimize(
            objective,
            initial_guess,
            method='SLSQP',
            bounds=bounds,
            constraints=constraints,
            options={'maxiter': 1000}
        )
        
        if result.success:
            return result.x
        else:
            print("⚠️  Optimization failed, using equal weights")
            return initial_guess
    
    def _create_allocation_plan(self, weights: np.array, expected_returns: np.array, 
                               total_budget: float) -> Dict:
        """Create detailed allocation plan"""
        
        if len(weights) == 0:
            return self._naive_allocation(total_budget, 20)
        
        allocations = []
        
        for i, weight in enumerate(weights):
            allocation_amount = total_budget * weight
            expected_annual_return = expected_returns[i] if i < len(expected_returns) else 0.15
            
            allocations.append({
                'agent_index': i,
                'weight': weight,
                'allocation_amount': allocation_amount,
                'expected_annual_return': expected_annual_return,
                'expected_annual_profit': allocation_amount * expected_annual_return
            })
        
        # Sort by allocation amount
        allocations.sort(key=lambda x: x['allocation_amount'], reverse=True)
        
        return {
            'allocations': allocations,
            'total_budget': total_budget,
            'max_allocation': max(weights) if len(weights) > 0 else 0,
            'min_allocation': min(weights) if len(weights) > 0 else 0,
            'n_agents': len(weights)
        }
    
    def _calculate_portfolio_metrics(self, allocation: Dict, expected_returns: np.array, 
                                   covariance_matrix: np.array) -> Dict:
        """Calculate portfolio risk and return metrics"""
        
        if len(expected_returns) == 0:
            return {
                'expected_return': 0.15,  # Default 15% expected return
                'portfolio_risk': 0.25,   # Default 25% risk
                'sharpe_ratio': 0.5       # Default Sharpe ratio
            }
        
        weights = np.array([a['weight'] for a in allocation['allocations']])
        
        # Portfolio expected return
        portfolio_return = np.sum(weights * expected_returns)
        
        # Portfolio risk (standard deviation)
        portfolio_risk = np.sqrt(np.dot(weights.T, np.dot(covariance_matrix, weights)))
        
        # Sharpe ratio
        sharpe_ratio = self._calculate_sharpe_ratio(weights, expected_returns, covariance_matrix)
        
        # Value at Risk (95% confidence, 1 year)
        var_95 = portfolio_return - 1.645 * portfolio_risk
        
        return {
            'expected_return': portfolio_return,
            'portfolio_risk': portfolio_risk,
            'sharpe_ratio': sharpe_ratio,
            'value_at_risk_95': var_95,
            'expected_profit': allocation['total_budget'] * portfolio_return
        }
    
    def _calculate_sharpe_ratio(self, weights: np.array, expected_returns: np.array, 
                               covariance_matrix: np.array) -> float:
        """Calculate Sharpe ratio"""
        
        portfolio_return = np.sum(weights * expected_returns)
        portfolio_risk = np.sqrt(np.dot(weights.T, np.dot(covariance_matrix, weights)))
        
        if portfolio_risk == 0:
            return 0
        
        return (portfolio_return - self.risk_free_rate) / portfolio_risk
    
    def _naive_allocation(self, total_budget: float, n_agents: int) -> Dict:
        """Equal weight allocation (naive strategy)"""
        
        weight_per_agent = 1.0 / n_agents
        allocation_per_agent = total_budget / n_agents
        
        allocations = []
        for i in range(n_agents):
            allocations.append({
                'agent_index': i,
                'weight': weight_per_agent,
                'allocation_amount': allocation_per_agent,
                'expected_annual_return': 0.15,  # Assume 15% return
                'expected_annual_profit': allocation_per_agent * 0.15
            })
        
        return {
            'allocations': allocations,
            'total_budget': total_budget,
            'max_allocation': weight_per_agent,
            'min_allocation': weight_per_agent,
            'n_agents': n_agents,
            'strategy': 'naive_equal_weight'
        }
    
    def _compare_to_naive(self, optimized_allocation: Dict, expected_returns: np.array, 
                         covariance_matrix: np.array) -> float:
        """Compare optimized allocation to naive equal-weight strategy"""
        
        if len(expected_returns) == 0:
            return 0
        
        # Optimized portfolio metrics
        optimized_weights = np.array([a['weight'] for a in optimized_allocation['allocations']])
        optimized_sharpe = self._calculate_sharpe_ratio(optimized_weights, expected_returns, covariance_matrix)
        
        # Naive portfolio metrics
        n_assets = len(expected_returns)
        naive_weights = np.array([1.0 / n_assets] * n_assets)
        naive_sharpe = self._calculate_sharpe_ratio(naive_weights, expected_returns, covariance_matrix)
        
        # Improvement percentage
        if naive_sharpe == 0:
            return 0
        
        improvement = ((optimized_sharpe - naive_sharpe) / naive_sharpe) * 100
        
        return improvement
    
    def _get_current_allocation(self, agents: List[Dict]) -> Dict:
        """Get current portfolio allocation"""
        
        total_value = 0
        allocations = []
        
        for agent in agents:
            investment = agent.get('investment_amount', 100)
            
            # Get current valuation
            revenue = self.db.table('agent_revenue').select('*').eq(
                'portfolio_agent_id', agent['id']
            ).order('date', desc=True).limit(1).execute()
            
            current_value = investment
            if revenue.data:
                mrr = revenue.data[0]['mrr']
                current_value = mrr * 12 * 3  # ARR * 3x multiple
            
            total_value += current_value
            
            allocations.append({
                'agent_id': agent['id'],
                'agent_name': agent['name'],
                'investment': investment,
                'current_value': current_value
            })
        
        # Calculate weights
        for allocation in allocations:
            allocation['weight'] = allocation['current_value'] / total_value if total_value > 0 else 0
        
        return {
            'allocations': allocations,
            'total_value': total_value,
            'n_agents': len(agents)
        }
    
    def _calculate_rebalancing_trades(self, current_allocation: Dict, 
                                    target_weights: np.array, 
                                    total_value: float) -> Dict:
        """Calculate trades needed for rebalancing"""
        
        trades = []
        
        for i, allocation in enumerate(current_allocation['allocations']):
            if i >= len(target_weights):
                continue
            
            current_weight = allocation['weight']
            target_weight = target_weights[i]
            
            current_value = allocation['current_value']
            target_value = total_value * target_weight
            
            trade_amount = target_value - current_value
            
            if abs(trade_amount) > 50:  # Only rebalance if difference > $50
                trades.append({
                    'agent_id': allocation['agent_id'],
                    'agent_name': allocation['agent_name'],
                    'current_weight': current_weight,
                    'target_weight': target_weight,
                    'trade_amount': trade_amount,
                    'trade_type': 'BUY' if trade_amount > 0 else 'SELL'
                })
        
        return {
            'trades': trades,
            'total_value': total_value,
            'rebalancing_cost': sum(abs(t['trade_amount']) for t in trades) * 0.01  # 1% transaction cost
        }
    
    def _execute_rebalancing(self, rebalancing_plan: Dict):
        """Execute rebalancing trades"""
        
        for trade in rebalancing_plan['trades']:
            agent_id = trade['agent_id']
            trade_amount = trade['trade_amount']
            
            # Get current investment
            agent = self.db.table('portfolio_agents').select('*').eq('id', agent_id).execute()
            
            if agent.data:
                current_investment = agent.data[0].get('investment_amount', 100)
                new_investment = current_investment + trade_amount
                
                # Update investment amount
                self.db.table('portfolio_agents').update({
                    'investment_amount': max(0, new_investment)  # Can't go negative
                }).eq('id', agent_id).execute()
                
                # Log the trade
                self.db.table('portfolio_actions').insert({
                    'agent_id': agent_id,
                    'action_type': 'rebalance',
                    'amount': trade_amount,
                    'details': f"Rebalanced from ${current_investment:.2f} to ${new_investment:.2f}",
                    'executed_at': datetime.now().isoformat()
                }).execute()