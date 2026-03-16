from fastapi import APIRouter
from app.utils.session_manager import delete

router = APIRouter()


@router.delete("/api/session/{session_id}")
async def delete_session(session_id: str):
    delete(session_id)
    return {"status": "deleted", "session_id": session_id}
