"""
Collaboration Service
Handles team collaboration features and workflow management
"""

from typing import Dict, List, Optional, Any
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

class CollaborationService:
    """Service for team collaboration and workflow management"""
    
    def __init__(self):
        self.teams = {}
        self.projects = {}
        self.tasks = {}
        self.collaborations = []
        
    def create_team(self, name: str, members: List[str]) -> Dict:
        """Create a new team"""
        team_id = f"team_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}"
        
        team = {
            "team_id": team_id,
            "name": name,
            "members": members,
            "created_at": datetime.utcnow().isoformat(),
            "status": "active"
        }
        
        self.teams[team_id] = team
        return team
        
    def create_project(self, team_id: str, name: str, description: str) -> Dict:
        """Create a new project"""
        project_id = f"project_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}"
        
        project = {
            "project_id": project_id,
            "team_id": team_id,
            "name": name,
            "description": description,
            "status": "planning",
            "created_at": datetime.utcnow().isoformat(),
            "tasks": []
        }
        
        self.projects[project_id] = project
        return project
        
    def add_task(self, project_id: str, title: str, assigned_to: str, priority: str = "medium") -> Dict:
        """Add a task to a project"""
        task_id = f"task_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}"
        
        task = {
            "task_id": task_id,
            "project_id": project_id,
            "title": title,
            "assigned_to": assigned_to,
            "priority": priority,
            "status": "pending",
            "created_at": datetime.utcnow().isoformat()
        }
        
        self.tasks[task_id] = task
        
        # Add to project
        if project_id in self.projects:
            self.projects[project_id]["tasks"].append(task_id)
            
        return task
        
    def update_task_status(self, task_id: str, status: str) -> Dict:
        """Update task status"""
        if task_id not in self.tasks:
            raise ValueError("Task not found")
            
        self.tasks[task_id]["status"] = status
        self.tasks[task_id]["updated_at"] = datetime.utcnow().isoformat()
        
        return self.tasks[task_id]
        
    def get_team_projects(self, team_id: str) -> List[Dict]:
        """Get all projects for a team"""
        team_projects = [
            project for project in self.projects.values()
            if project["team_id"] == team_id
        ]
        
        return team_projects
        
    def get_project_tasks(self, project_id: str) -> List[Dict]:
        """Get all tasks for a project"""
        if project_id not in self.projects:
            return []
            
        project = self.projects[project_id]
        return [self.tasks[task_id] for task_id in project["tasks"] if task_id in self.tasks]

# Export main service
collaboration_service = CollaborationService()