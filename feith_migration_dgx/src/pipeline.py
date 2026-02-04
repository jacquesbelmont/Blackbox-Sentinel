import asyncio
import logging
import traceback
from .db_connector import DatabaseConnector
from .llm_client import LLMClient
from .config import settings

logger = logging.getLogger("Pipeline")

class MigrationPipeline:
    def __init__(self):
        self.db = DatabaseConnector()
        self.llm = LLMClient()
        self.error_log = []

    async def initialize(self):
        """Pre-flight checks with detailed reporting"""
        print("--- INITIALIZING PIPELINE ---")
        try:
            self.db.connect()
        except ConnectionError as e:
            logger.critical(f"STOPPING: {e}")
            self.error_log.append({"stage": "DB_CONNECT", "error": str(e)})
            return False

        dgx_health = await self.llm.check_health()
        if not dgx_health:
            msg = "DGX vLLM Endpoint Unreachable. Please check the Docker container on port 8000."
            logger.critical(f"STOPPING: {msg}")
            self.error_log.append({"stage": "AI_CONNECT", "error": msg})
            return False

        return True

    async def run_batch(self):
        """Orchestrates the extraction and transformation"""
        try:
            records = self.db.fetch_pending_records(settings.BATCH_SIZE)
        except RuntimeError as e:
            logger.error(f"Batch Fetch Failed: {e}")
            return

        if not records:
            logger.info("No PENDING records found. Sleeping...")
            return

        logger.info(f"Processing batch of {len(records)} records...")
        
        # RAG-Lite: We could fetch 'similar' past successful migrations here to provide examples
        # context = self.get_rag_context(records[0]['doc_type']) 
        
        tasks = []
        for rec in records:
            # Pass the Base64 data (or OCR text) to the LLM
            tasks.append(self.llm.generate_structure(rec['doc_id'], rec['file_b64']))
        
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        success_count = 0
        for i, res in enumerate(results):
            doc_id = records[i]['doc_id']
            if isinstance(res, Exception):
                logger.error(f"Failed processing {doc_id}: {res}")
                self.db.mark_completed(doc_id, "ERROR")
            else:
                # Save to Target DB (Implementation skipped for brevity)
                logger.info(f"Successfully transformed {doc_id}")
                self.db.mark_completed(doc_id, "COMPLETED")
                success_count += 1
                
        logger.info(f"Batch Summary: {success_count}/{len(records)} Success")
