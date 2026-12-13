"""
CONVERA AI — API router package.

Each module defines routes for a specific domain:
- auth: registration, login, token refresh, logout
- users: user profile management
- research: research project CRUD, status, activities, sources, reports
"""

from . import auth, research, users

__all__ = ["auth", "research", "users"]
