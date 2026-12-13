"""
CONVERA AI — WebSocket connection manager.

Manages active WebSocket connections per project, allowing the agent
workflow to broadcast real-time events to connected frontend clients.
"""

from typing import Dict, List
from fastapi import WebSocket


class ConnectionManager:
    """Tracks WebSocket connections grouped by project ID."""

    def __init__(self):
        self._connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, project_id: str, websocket: WebSocket):
        await websocket.accept()
        self._connections.setdefault(project_id, []).append(websocket)

    def disconnect(self, project_id: str, websocket: WebSocket):
        conns = self._connections.get(project_id, [])
        if websocket in conns:
            conns.remove(websocket)
        if not conns:
            self._connections.pop(project_id, None)

    async def broadcast(self, project_id: str, event: dict):
        """Send an event to all clients watching a specific project."""
        conns = self._connections.get(project_id, [])
        for ws in conns:
            try:
                await ws.send_json(event)
            except Exception:
                # Connection may have been closed
                self.disconnect(project_id, ws)


# Singleton instance
manager = ConnectionManager()
