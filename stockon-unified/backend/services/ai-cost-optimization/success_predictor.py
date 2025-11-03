# backend/ml/success_predictor.py

import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier, GradientBoostingRegressor
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
import joblib
import os
from typing import Dict, List, Optional
from datetime import datetime
from supabase import create_client

class AgentSuccessPredictor:
    """ML model to predict agent success before building"""
    
    def __init__(self):
        self.db = create_client(
            os.getenv("SUPABASE_URL"),
            os.getenv("SUPABASE_KEY")
        )
        self.success_classifier = None
        self.revenue_predictor = None
        self.scaler = StandardScaler()
        self.feature_names = []
        self.model_path = 'models/agent_predictor.pkl'
        self.min_training_samples = 20
        
    def train_from_historical_data(self) -> Dict:
        """Train ML models on historical agent data"""
        
        print("\n🤖 Training ML Success Predictor...")
        
        # Build training dataset
        training_data = self._build_training_dataset()
        
        if len(training_data) < self.min_training_samples:
            print(f"⚠️  Need {self.min_training_samples}+ agents for training. Found: {len(training_data)}")
            return {
                'success': False,
                'reason': 'insufficient_data',
                'samples': len(training_data)
            }
        
        print(f"📊 Training on {len(training_data)} historical agents")
        
        # Prepare features and labels
        X = training_data.drop(['success', 'final_mrr', 'agent_id'], axis=1)
        y_success = training_data['success']
        y_revenue = training_data['final_mrr']
        
        self.feature_names = X.columns.tolist()
        
        # Scale features
        X_scaled = self.scaler.fit_transform(X)
        X_scaled = pd.DataFrame(X_scaled, columns=X.columns)
        
        # Train success classifier
        print("🎯 Training success classifier...")
        X_train, X_test, y_train, y_test = train_test_split(
            X_scaled, y_success, test_size=0.2, random_state=42
        )
        
        self.success_classifier = RandomForestClassifier(
            n_estimators=200,
            max_depth=15,
            min_samples_split=5,
            min_samples_leaf=2,
            random_state=42,
            n_jobs=-1
        )
        
        self.success_classifier.fit(X_train, y_train)
        
        # Evaluate
        train_accuracy = self.success_classifier.score(X_train, y_train)
        test_accuracy = self.success_classifier.score(X_test, y_test)
        cv_scores = cross_val_score(self.success_classifier, X_scaled, y_success, cv=5)
        
        print(f"   Train Accuracy: {train_accuracy*100:.1f}%")
        print(f"   Test Accuracy: {test_accuracy*100:.1f}%")
        print(f"   CV Accuracy: {cv_scores.mean()*100:.1f}% (+/- {cv_scores.std()*100:.1f}%)")
        
        # Train revenue predictor
        print("💰 Training revenue predictor...")
        X_train, X_test, y_train, y_test = train_test_split(
            X_scaled, y_revenue, test_size=0.2, random_state=42
        )
        
        self.revenue_predictor = GradientBoostingRegressor(
            n_estimators=200,
            max_depth=5,
            learning_rate=0.1,
            random_state=42
        )
        
        self.revenue_predictor.fit(X_train, y_train)
        
        # Evaluate
        train_r2 = self.revenue_predictor.score(X_train, y_train)
        test_r2 = self.revenue_predictor.score(X_test, y_test)
        
        print(f"   Train R²: {train_r2:.3f}")
        print(f"   Test R²: {test_r2:.3f}")
        
        # Feature importance
        feature_importance = pd.DataFrame({
            'feature': self.feature_names,
            'importance': self.success_classifier.feature_importances_
        }).sort_values('importance', ascending=False)
        
        print("\n📈 Top 10 Success Factors:")
        for idx, row in feature_importance.head(10).iterrows():
            print(f"   {row['feature']}: {row['importance']:.3f}")
        
        # Save models
        self._save_models()
        
        # Log training to database
        self._log_training(train_accuracy, test_accuracy, cv_scores.mean())
        
        return {
            'success': True,
            'samples': len(training_data),
            'accuracy': test_accuracy,
            'r2_score': test_r2,
            'cv_accuracy': cv_scores.mean(),
            'top_features': feature_importance.head(10).to_dict('records')
        }
    
    def _build_training_dataset(self) -> pd.DataFrame:
        """Build training dataset from historical agents"""
        
        # Get all agents with outcomes
        agents = self.db.table('portfolio_agents').select('*, agent_ideas(*)').execute()
        
        training_rows = []
        
        for agent in agents.data:
            idea = agent.get('agent_ideas', {})
            
            if not idea:
                continue
            
            # Get final metrics (last 7 days average)
            revenue = self.db.table('agent_revenue').select('*').eq(
                'portfolio_agent_id', agent['id']
            ).order('date', desc=True).limit(7).execute()
            
            if not revenue.data:
                continue
            
            # Average last 7 days
            avg_metrics = {
                'mrr': np.mean([r['mrr'] for r in revenue.data]),
                'customers': np.mean([r['customers'] for r in revenue.data]),
                'profit': np.mean([r['profit'] for r in revenue.data])
            }
            
            # Get validation metrics
            validations = self.db.table('validations').select('*').eq(
                'agent_idea_id', idea['id']
            ).execute()
            
            validation_metrics = self._extract_validation_metrics(validations.data)
            
            # Extract features
            features = {
                # Core idea features
                'ai_score': idea.get('score', 0),
                'price_point': self._safe_get_price(idea.get('pricing_model', {})),
                
                # Validation features
                'waitlist_signups': validation_metrics.get('waitlist_signups', 0),
                'waitlist_conversion': validation_metrics.get('waitlist_conversion', 0),
                'presale_conversions': validation_metrics.get('presale_conversions', 0),
                'presale_conversion_rate': validation_metrics.get('presale_conversion_rate', 0),
                'market_search_volume': validation_metrics.get('market_search_volume', 0),
                'competitors_count': validation_metrics.get('competitors_count', 0),
                'ad_cpa': validation_metrics.get('ad_cpa', 0),
                
                # Timing features
                'cohort': agent.get('cohort', 1),
                'month_deployed': pd.to_datetime(agent['deployed_at']).month,
                'day_of_week_deployed': pd.to_datetime(agent['deployed_at']).dayofweek,
                
                # Category (will be one-hot encoded)
                'category': idea.get('category', 'unknown'),
                
                # Investment features
                'investment_amount': agent.get('investment_amount', 100),
                
                # Outcome variables
                'success': 1 if avg_metrics['profit'] > 0 and avg_metrics['customers'] >= 10 else 0,
                'final_mrr': avg_metrics['mrr'],
                'agent_id': agent['id']
            }
            
            training_rows.append(features)
        
        df = pd.DataFrame(training_rows)
        
        if len(df) == 0:
            return df
        
        # One-hot encode category
        df = pd.get_dummies(df, columns=['category'], prefix='cat')
        
        # Handle missing values
        df = df.fillna(0)
        
        return df
    
    def _extract_validation_metrics(self, validations: List[Dict]) -> Dict:
        """Extract metrics from validation data"""
        
        metrics = {
            'waitlist_signups': 0,
            'waitlist_conversion': 0,
            'presale_conversions': 0,
            'presale_conversion_rate': 0,
            'market_search_volume': 0,
            'competitors_count': 0,
            'ad_cpa': 0
        }
        
        for v in validations:
            stage = v.get('stage', '')
            data = v.get('metrics', {})
            
            if stage == 'landing_page':
                metrics['waitlist_signups'] = data.get('signups', 0)
                clicks = data.get('clicks', 1)
                metrics['waitlist_conversion'] = (data.get('signups', 0) / clicks * 100) if clicks > 0 else 0
                metrics['ad_cpa'] = data.get('cpa', 0)
                
            elif stage == 'presale':
                metrics['presale_conversions'] = data.get('conversions', 0)
                sent = data.get('emails_sent', 1)
                metrics['presale_conversion_rate'] = (data.get('conversions', 0) / sent * 100) if sent > 0 else 0
                
            elif stage == 'market_demand':
                metrics['market_search_volume'] = data.get('search_volume', 0)
                metrics['competitors_count'] = data.get('competitors', 0)
        
        return metrics
    
    def _safe_get_price(self, pricing_model: Dict) -> float:
        """Safely extract price from pricing model"""
        if isinstance(pricing_model, dict):
            return pricing_model.get('price', 0)
        return 0
    
    def predict_success(self, idea_features: Dict) -> Dict:
        """Predict if idea will succeed BEFORE building"""
        
        if not self.success_classifier or not self.revenue_predictor:
            self._load_models()
        
        if not self.success_classifier:
            return {
                'error': 'Model not trained yet',
                'recommendation': 'BUILD',
                'confidence': 'LOW',
                'reason': 'No ML model available - using default rules'
            }
        
        # Prepare features
        X = self._prepare_features(idea_features)
        
        # Scale features
        X_scaled = self.scaler.transform(X)
        
        # Predict success probability
        success_prob = self.success_classifier.predict_proba(X_scaled)[0][1]
        
        # Predict revenue
        predicted_revenue = max(0, self.revenue_predictor.predict(X_scaled)[0])
        
        # Get feature importance for this prediction
        feature_importance = dict(zip(
            self.feature_names,
            self.success_classifier.feature_importances_
        ))
        
        # Sort and get top factors
        top_factors = sorted(
            [(k, v * X[k].values[0]) for k, v in feature_importance.items()],
            key=lambda x: abs(x[1]),
            reverse=True
        )[:5]
        
        # Calculate expected value
        investment = 100
        months = 12
        multiple = 3  # Valuation multiple
        
        expected_value = success_prob * predicted_revenue * months * multiple
        expected_roi = ((expected_value - investment) / investment) * 100
        
        # Recommendation logic
        if success_prob >= 0.7 and expected_roi >= 100:
            recommendation = 'STRONG BUILD'
            confidence = 'HIGH'
        elif success_prob >= 0.5 and expected_roi >= 50:
            recommendation = 'BUILD'
            confidence = 'MEDIUM'
        elif success_prob >= 0.3:
            recommendation = 'BUILD WITH CAUTION'
            confidence = 'LOW'
        else:
            recommendation = 'SKIP'
            confidence = 'HIGH'
        
        return {
            'success_probability': round(success_prob * 100, 1),
            'predicted_monthly_revenue': round(predicted_revenue, 2),
            'predicted_annual_revenue': round(predicted_revenue * 12, 2),
            'predicted_valuation': round(expected_value, 2),
            'expected_roi': round(expected_roi, 1),
            'recommendation': recommendation,
            'confidence': confidence,
            'top_success_factors': [
                {'factor': f[0], 'contribution': round(f[1], 3)}
                for f in top_factors
            ],
            'risk_assessment': self._assess_risk(success_prob, predicted_revenue)
        }
    
    def _prepare_features(self, features: Dict) -> pd.DataFrame:
        """Prepare features for prediction"""
        
        # Create base feature dict
        feature_dict = {
            'ai_score': features.get('score', 0),
            'price_point': self._safe_get_price(features.get('pricing_model', {})),
            'waitlist_signups': features.get('waitlist_signups', 0),
            'waitlist_conversion': features.get('waitlist_conversion', 0),
            'presale_conversions': features.get('presale_conversions', 0),
            'presale_conversion_rate': features.get('presale_conversion_rate', 0),
            'market_search_volume': features.get('market_search_volume', 0),
            'competitors_count': features.get('competitors_count', 0),
            'ad_cpa': features.get('ad_cpa', 0),
            'cohort': features.get('cohort', 1),
            'month_deployed': datetime.now().month,
            'day_of_week_deployed': datetime.now().weekday(),
            'investment_amount': features.get('investment_amount', 100)
        }
        
        # Add category one-hot encoding
        category = features.get('category', 'unknown')
        categories = ['productivity', 'marketing', 'sales', 'analytics', 'automation', 'content', 'ecommerce', 'tools', 'crm']
        
        for cat in categories:
            feature_dict[f'cat_{cat}'] = 1 if category == cat else 0
        
        # Ensure all training features are present
        for fname in self.feature_names:
            if fname not in feature_dict:
                feature_dict[fname] = 0
        
        # Create DataFrame with features in training order
        df = pd.DataFrame([feature_dict])
        df = df.reindex(columns=self.feature_names, fill_value=0)
        
        return df
    
    def _assess_risk(self, success_prob: float, predicted_revenue: float) -> str:
        """Assess risk level"""
        
        if success_prob >= 0.7:
            return 'LOW_RISK'
        elif success_prob >= 0.5:
            return 'MEDIUM_RISK'
        elif success_prob >= 0.3:
            return 'HIGH_RISK'
        else:
            return 'VERY_HIGH_RISK'
    
    def _save_models(self):
        """Save trained models"""
        
        os.makedirs('models', exist_ok=True)
        
        model_data = {
            'success_classifier': self.success_classifier,
            'revenue_predictor': self.revenue_predictor,
            'scaler': self.scaler,
            'feature_names': self.feature_names
        }
        
        joblib.dump(model_data, self.model_path)
        print(f"✅ Models saved to {self.model_path}")
    
    def _load_models(self):
        """Load trained models"""
        
        if os.path.exists(self.model_path):
            model_data = joblib.load(self.model_path)
            
            self.success_classifier = model_data['success_classifier']
            self.revenue_predictor = model_data['revenue_predictor']
            self.scaler = model_data['scaler']
            self.feature_names = model_data['feature_names']
            
            print(f"✅ Models loaded from {self.model_path}")
    
    def _log_training(self, train_accuracy: float, test_accuracy: float, cv_accuracy: float):
        """Log training results to database"""
        
        self.db.table('ml_training_logs').insert({
            'model_type': 'agent_success_predictor',
            'train_accuracy': train_accuracy,
            'test_accuracy': test_accuracy,
            'cv_accuracy': cv_accuracy,
            'trained_at': datetime.now().isoformat()
        }).execute()