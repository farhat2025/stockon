"""
Project Management Service
Handles project planning, tracking, and resource allocation
"""

from typing import Dict, List, Optional, Any
from datetime import datetime, timedelta
import logging

logger = logging.getLogger(__name__)

class ProjectManagementService:
    """Service for project management and resource allocation"""
    
    def __init__(self):
        self.projects = {}
        self.milestones = {}
        self.resources = {}
        self.assignments = {}
        
    def create_project(self, name: str, description: str, start_date: str, 
                      end_date: str, budget: float = 0) -> Dict:
        """Create a new project"""
        project_id = f"proj_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}"
        
        project = {
            "project_id": project_id,
            "name": name,
            "description": description,
            "start_date": start_date,
            "end_date": end_date,
            "budget": budget,
            "status": "active",
            "progress": 0.0,
            "created_at": datetime.utcnow().isoformat(),
            "milestones": [],
            "team_members": []
        }
        
        self.projects[project_id] = project
        return project
        
    def add_milestone(self, project_id: str, name: str, due_date: str, 
                     description: str = "") -> Dict:
        """Add a milestone to a project"""
        if project_id not in self.projects:
            raise ValueError("Project not found")
            
        milestone_id = f"mile_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}"
        
        milestone = {
            "milestone_id": milestone_id,
            "project_id": project_id,
            "name": name,
            "description": description,
            "due_date": due_date,
            "status": "pending",
            "created_at": datetime.utcnow().isoformat(),
            "completed_at": None
        }
        
        self.milestones[milestone_id] = milestone
        
        # Add to project
        self.projects[project_id]["milestones"].append(milestone_id)
        
        return milestone
        
    def assign_resource(self, project_id: str, resource_type: str, 
                       quantity: int, start_date: str, end_date: str) -> Dict:
        """Assign resources to a project"""
        assignment_id = f"assign_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}"
        
        assignment = {
            "assignment_id": assignment_id,
            "project_id": project_id,
            "resource_type": resource_type,
            "quantity": quantity,
            "start_date": start_date,
            "end_date": end_date,
            "status": "active",
            "created_at": datetime.utcnow().isoformat()
        }
        
        self.assignments[assignment_id] = assignment
        return assignment
        
    def update_project_progress(self, project_id: str, progress: float) -> Dict:
        """Update project progress"""
        if project_id not in self.projects:
            raise ValueError("Project not found")
            
        self.projects[project_id]["progress"] = min(100.0, max(0.0, progress))
        self.projects[project_id]["updated_at"] = datetime.utcnow().isoformat()
        
        return self.projects[project_id]
        
    def complete_milestone(self, milestone_id: str) -> Dict:
        """Mark a milestone as completed"""
        if milestone_id not in self.milestones:
            raise ValueError("Milestone not found")
            
        self.milestones[milestone_id]["status"] = "completed"
        self.milestones[milestone_id]["completed_at"] = datetime.utcnow().isoformat()
        
        return self.milestones[milestone_id]
        
    def get_project_status(self, project_id: str) -> Dict:
        """Get detailed project status"""
        if project_id not in self.projects:
            raise ValueError("Project not found")
            
        project = self.projects[project_id]
        
        # Calculate milestone completion
        milestone_ids = project["milestones"]
        completed_milestones = sum(
            1 for mid in milestone_ids
            if self.milestones[mid]["status"] == "completed"
        )
        
        milestone_completion = (
            (completed_milestones / len(milestone_ids)) * 100
            if milestone_ids else 0
        )
        
        # Calculate time progress
        start = datetime.fromisoformat(project["start_date"])
        end = datetime.fromisoformat(project["end_date"])
        now = datetime.utcnow()
        
        total_duration = (end - start).days
        elapsed_duration = (now - start).days
        time_progress = min(100, (elapsed_duration / total_duration) * 100) if total_duration > 0 else 0
        
        return {
            "project": project,
            "milestone_completion": milestone_completion,
            "time_progress": time_progress,
            "completed_milestones": completed_milestones,
            "total_milestones": len(milestone_ids),
            "status_summary": self._get_status_summary(project)
        }
        
    def _get_status_summary(self, project: Dict) -> str:
        """Get project status summary"""
        progress = project["progress"]
        
        if progress >= 100:
            return "Completed"
        elif progress >= 75:
            return "Nearly Complete"
        elif progress >= 50:
            return "In Progress"
        elif progress >= 25:
            return "Getting Started"
        else:
            return "Just Started"
            
    def get_resource_utilization(self, start_date: str, end_date: str) -> Dict:
        """Get resource utilization report"""
        # Mock resource utilization
        return {
            "period": {
                "start": start_date,
                "end": end_date
            },
            "utilization": {
                "developers": 0.85,
                "designers": 0.72,
                "qa_testers": 0.68,
                "devops": 0.91
            },
            "overallocated_resources": [],
            "underutilized_resources": ["qa_testers"],
            "recommendations": [
                "Consider redistributing QA workload",
                "Add one more designer to improve allocation"
            ]
        }

# Export main service
project_service = ProjectManagementService()