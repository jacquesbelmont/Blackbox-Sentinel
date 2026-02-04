import httpx
import logging
import json
from .config import settings

logger = logging.getLogger("DGX_Client")

class LLMClient:
    def __init__(self):
        self.endpoint = settings.LLM_ENDPOINT
        self.headers = {"Content-Type": "application/json"}
    
    async def check_health(self):
        """Real health check against vLLM"""
        try:
            async with httpx.AsyncClient(timeout=2.0) as client:
                # Standard vLLM health endpoint
                resp = await client.get(self.endpoint.replace("/completions", "/health"))
                return resp.status_code == 200
        except httpx.ConnectError:
            logger.error(f"Connection Refused at {self.endpoint}. Is vLLM running?")
            return False
        except Exception as e:
            logger.error(f"Health Check Error: {e}")
            return False

    async def generate_structure(self, doc_id: str, content: str):
        """
        Sends content to LLM.
        Note: In production, 'content' might be OCR text. 
        If sending images directly to Llama 3.1 Vision, payload format changes.
        """
        
        # Prompt Engineering for Structured Extraction
        prompt = f"""
        Extract metadata from the following document content into strict JSON.
        Document ID: {doc_id}
        
        CONTENT:
        {content[:4000]}... (truncated)
        
        REQUIRED JSON FIELDS:
        - doc_type (String)
        - date (YYYY-MM-DD)
        - entities (List[String])
        - confidence (Float 0-1)
        """
        
        payload = {
            "model": settings.LLM_MODEL,
            "prompt": prompt,
            "max_tokens": settings.LLM_MAX_TOKENS,
            "temperature": 0.1
        }
        
        async with httpx.AsyncClient(timeout=settings.LLM_TIMEOUT) as client:
            resp = await client.post(self.endpoint, json=payload, headers=self.headers)
            resp.raise_for_status()
            result = resp.json()
            # Parse the text output into a Dict
            return json.loads(result['choices'][0]['text'])
