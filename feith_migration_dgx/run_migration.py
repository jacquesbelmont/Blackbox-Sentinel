#!/usr/bin/env python3
import asyncio
import logging
import argparse
from src.pipeline import MigrationPipeline
from src.config import settings

# Setup logging
logging.basicConfig(
    level=settings.LOG_LEVEL,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger("Main")

async def main():
    parser = argparse.ArgumentParser(description="Blackbox Sentinel - Feith Migrator")
    parser.add_argument("--check", action="store_true", help="Run health checks only")
    parser.add_argument("--batch-size", type=int, default=settings.BATCH_SIZE)
    args = parser.parse_args()

    pipeline = MigrationPipeline()

    if args.check:
        await pipeline.preflight_check()
        return

    logger.info(f"Starting Migration. Target: {settings.DB_HOST}")
    logger.info(f"AI Model: {settings.LLM_MODEL}")
    
    await pipeline.preflight_check()
    await pipeline.run_batch()

if __name__ == "__main__":
    asyncio.run(main())
