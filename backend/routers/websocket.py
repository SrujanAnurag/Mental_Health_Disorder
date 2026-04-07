from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query, Depends
import json
import base64
import cv2
import numpy as np
import os
import time
from datetime import datetime
from ml_models.video_model import VideoModel
from .. import deps, security
from jose import jwt, JWTError

router = APIRouter(
    tags=["Live Analysis"]  # distinct tag
)

# Initialize Video Model (Mock/Real)
video_model = VideoModel()

@router.websocket("/ws/live-analysis")
async def websocket_endpoint(websocket: WebSocket, token: str = Query(None)):
    """
    WebSocket Endpoint for Live Video Analysis.
    Client sends: { "frame": "base64_string", "save": boolean }
    Server responds: { "depression": 0.5, "emotions": {...} }
    """
    await websocket.accept()
    
    # 1. Authenticate (Optional for now, but good practice)
    user_email = "anonymous"
    if token:
        try:
            payload = jwt.decode(token, security.SECRET_KEY, algorithms=[security.ALGORITHM])
            user_email = payload.get("sub")
        except:
            await websocket.close(code=1008) # Policy Violation
            return

    try:
        while True:
            # Receive message
            data = await websocket.receive_text()
            message = json.loads(data)
            
            frame_data = message.get("frame")
            save_frame = message.get("save", False)
            
            if not frame_data:
                continue

            # Decode Base64
            # Remove header if present (e.g., "data:image/jpeg;base64,")
            if "," in frame_data:
                frame_data = frame_data.split(",")[1]
            
            image_bytes = base64.b64decode(frame_data)
            nparr = np.frombuffer(image_bytes, np.uint8)
            frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

            # Analyze Frame
            # (In a real app, you might want to save to a temp file or modify predict to accept numpy array)
            # For this mock/prototype, we'll save to a temp file because our VideoModel expects a path.
            # Optimization: Modify VideoModel to accept numpy array directly.
            
            temp_filename = f"temp_{user_email}_{int(time.time()*1000)}.jpg"
            cv2.imwrite(temp_filename, frame)
            
            try:
                result = video_model.predict(temp_filename)
                
                # Dataset Collection Logic
                if save_frame:
                    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
                    save_dir = f"data/dataset_collection/{user_email}"
                    os.makedirs(save_dir, exist_ok=True)
                    perm_filename = f"{save_dir}/{timestamp}.jpg"
                    # Move/Rename temp file to permanent location
                    os.rename(temp_filename, perm_filename)
                    result["saved_at"] = perm_filename
                else:
                    # Clean up temp file
                    if os.path.exists(temp_filename):
                        os.remove(temp_filename)
                        
                # Send Response
                await websocket.send_json(result)
                
            except Exception as e:
                print(f"Error processing frame: {e}")
                if os.path.exists(temp_filename):
                    os.remove(temp_filename)
                await websocket.send_json({"error": str(e)})

    except WebSocketDisconnect:
        print(f"Client {user_email} disconnected")
    except Exception as e:
        print(f"WebSocket Error: {e}")
        await websocket.close()
