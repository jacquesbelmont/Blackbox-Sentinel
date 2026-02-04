import os
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

# Load based on environment
env_file = os.getenv("ENV_FILE", "feith_migration_dgx/config/.env.dgx_prod")
load_dotenv(env_file)

class Settings(BaseSettings):
    # DB Source
    DB_TYPE: str
    DB_HOST: str
    DB_PORT: int
    DB_NAME: str
    DB_USER: str
    DB_PASSWORD: str
    
    # DB Target
    TARGET_DB_URL: str
    
    # AI Engine
    LLM_ENDPOINT: str
    LLM_MODEL: str
    LLM_MAX_TOKENS: int = 1024
    LLM_TEMP: float = 0.1
    LLM_TIMEOUT: int = 60
    
    # App
    BATCH_SIZE: int = 20
    MAX_WORKERS: int = 4
    LOG_LEVEL: str = "INFO"

    @property
    def source_db_url(self) -> str:
        if self.DB_TYPE == "mssql":
            # ODBC Driver 17 for SQL Server required
            return f"mssql+pyodbc://{self.DB_USER}:{self.DB_PASSWORD}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}?driver=ODBC+Driver+17+for+SQL+Server"
        elif self.DB_TYPE == "oracle":
            return f"oracle+cx_oracle://{self.DB_USER}:{self.DB_PASSWORD}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"
        return ""

settings = Settings()
