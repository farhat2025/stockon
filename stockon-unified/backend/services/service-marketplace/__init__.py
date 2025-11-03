"""
Service Marketplace Service
Handles service discovery, listing, and marketplace operations
"""

from typing import Dict, List, Optional, Any
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

class ServiceMarketplaceService:
    """Service for managing the service marketplace"""
    
    def __init__(self):
        self.services = {}
        self.categories = {}
        self.reviews = {}
        self.bookings = {}
        
    def register_service(self, name: str, description: str, category: str, 
                        provider_id: str, pricing: Dict) -> Dict:
        """Register a new service in the marketplace"""
        service_id = f"service_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}"
        
        service = {
            "service_id": service_id,
            "name": name,
            "description": description,
            "category": category,
            "provider_id": provider_id,
            "pricing": pricing,
            "status": "active",
            "rating": 0.0,
            "review_count": 0,
            "created_at": datetime.utcnow().isoformat(),
            "tags": [],
            "features": []
        }
        
        self.services[service_id] = service
        
        # Ensure category exists
        if category not in self.categories:
            self.categories[category] = {
                "category_id": category.lower().replace(" ", "_"),
                "name": category,
                "service_count": 0
            }
        
        self.categories[category]["service_count"] += 1
        
        return service
        
    def search_services(self, query: str = "", category: str = "", 
                       min_rating: float = 0.0, limit: int = 20) -> List[Dict]:
        """Search for services in the marketplace"""
        results = []
        
        for service in self.services.values():
            # Filter by category
            if category and service["category"] != category:
                continue
                
            # Filter by rating
            if service["rating"] < min_rating:
                continue
                
            # Filter by query (simple text match)
            if query:
                query_lower = query.lower()
                if not (query_lower in service["name"].lower() or 
                       query_lower in service["description"].lower()):
                    continue
                    
            results.append(service)
            
            if len(results) >= limit:
                break
                
        return results
        
    def add_review(self, service_id: str, user_id: str, rating: float, 
                   comment: str = "") -> Dict:
        """Add a review for a service"""
        if service_id not in self.services:
            raise ValueError("Service not found")
            
        review_id = f"review_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}"
        
        review = {
            "review_id": review_id,
            "service_id": service_id,
            "user_id": user_id,
            "rating": rating,
            "comment": comment,
            "created_at": datetime.utcnow().isoformat()
        }
        
        if service_id not in self.reviews:
            self.reviews[service_id] = []
            
        self.reviews[service_id].append(review)
        
        # Update service rating
        self._update_service_rating(service_id)
        
        return review
        
    def _update_service_rating(self, service_id: str):
        """Update service rating based on reviews"""
        if service_id not in self.reviews:
            return
            
        reviews = self.reviews[service_id]
        total_rating = sum(r["rating"] for r in reviews)
        avg_rating = total_rating / len(reviews)
        
        self.services[service_id]["rating"] = round(avg_rating, 1)
        self.services[service_id]["review_count"] = len(reviews)
        
    def book_service(self, service_id: str, user_id: str, booking_date: str) -> Dict:
        """Book a service"""
        if service_id not in self.services:
            raise ValueError("Service not found")
            
        booking_id = f"booking_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}"
        
        booking = {
            "booking_id": booking_id,
            "service_id": service_id,
            "user_id": user_id,
            "booking_date": booking_date,
            "status": "confirmed",
            "created_at": datetime.utcnow().isoformat()
        }
        
        self.bookings[booking_id] = booking
        return booking
        
    def get_service_details(self, service_id: str) -> Dict:
        """Get detailed service information"""
        if service_id not in self.services:
            raise ValueError("Service not found")
            
        service = self.services[service_id].copy()
        
        # Add reviews
        reviews = self.reviews.get(service_id, [])
        service["reviews"] = reviews[-10:]  # Last 10 reviews
        
        # Calculate additional metrics
        total_bookings = sum(1 for b in self.bookings.values() 
                           if b["service_id"] == service_id)
        
        service["metrics"] = {
            "total_bookings": total_bookings,
            "active_bookings": sum(1 for b in self.bookings.values() 
                                 if b["service_id"] == service_id and b["status"] == "confirmed"),
            "availability": "high"  # Mock availability
        }
        
        return service
        
    def get_marketplace_stats(self) -> Dict:
        """Get marketplace statistics"""
        total_services = len(self.services)
        total_bookings = len(self.bookings)
        total_reviews = sum(len(reviews) for reviews in self.reviews.values())
        
        # Calculate average rating
        all_ratings = []
        for service in self.services.values():
            if service["rating"] > 0:
                all_ratings.append(service["rating"])
                
        avg_rating = sum(all_ratings) / len(all_ratings) if all_ratings else 0
        
        return {
            "total_services": total_services,
            "total_categories": len(self.categories),
            "total_bookings": total_bookings,
            "total_reviews": total_reviews,
            "average_rating": round(avg_rating, 1),
            "categories": [
                {
                    "name": cat["name"],
                    "service_count": cat["service_count"]
                }
                for cat in self.categories.values()
            ],
            "top_rated_services": sorted(
                [s for s in self.services.values() if s["rating"] > 0],
                key=lambda x: x["rating"],
                reverse=True
            )[:5]
        }

# Export main service
marketplace_service = ServiceMarketplaceService()