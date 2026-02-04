import logging
import base64
from sqlalchemy import create_engine, text
from sqlalchemy.exc import OperationalError, InterfaceError
from .config import settings

logger = logging.getLogger("FeithDB")

class DatabaseConnector:
    def __init__(self):
        self.source_engine = None
        self.target_engine = None
        self.is_connected = False

    def get_source_engine(self):
        """Constructs the SQLAlchemy engine based on configuration"""
        if settings.DB_TYPE.lower() == "oracle":
            # Requires cx_Oracle driver installed on DGX
            dsn = f"{settings.DB_HOST}:{settings.DB_PORT}/{settings.DB_NAME}"
            return create_engine(f"oracle+cx_oracle://{settings.DB_USER}:{settings.DB_PASSWORD}@{dsn}")
        elif settings.DB_TYPE.lower() == "mssql":
            # Requires ODBC Driver 17 for SQL Server
            conn_str = f"mssql+pyodbc://{settings.DB_USER}:{settings.DB_PASSWORD}@{settings.DB_HOST}:{settings.DB_PORT}/{settings.DB_NAME}?driver=ODBC+Driver+17+for+SQL+Server"
            return create_engine(conn_str)
        else:
            raise ValueError(f"Unsupported DB_TYPE: {settings.DB_TYPE}")

    def connect(self):
        """Establishes connections to Source and Target DBs with strict error handling"""
        try:
            # 1. Connect to Target (PostgreSQL)
            logger.info(f"Connecting to Target DB: {settings.TARGET_DB_URL}...")
            self.target_engine = create_engine(settings.TARGET_DB_URL)
            with self.target_engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            logger.info("✅ Target Database Connected.")

            # 2. Connect to Source (Legacy Feith)
            logger.info(f"Connecting to Source DB ({settings.DB_TYPE.upper()} @ {settings.DB_HOST})...")
            self.source_engine = self.get_source_engine()
            with self.source_engine.connect() as conn:
                # Run a lightweight query to verify permissions
                conn.execute(text("SELECT 1 FROM DUAL" if settings.DB_TYPE == 'oracle' else "SELECT 1"))
            
            self.is_connected = True
            logger.info("✅ Source Database Connected.")
            return True

        except OperationalError as e:
            logger.error(f"❌ Database Operational Error: {e.orig}")
            # Re-raise to let the Pipeline handle the specific error code
            raise ConnectionError(f"DB_CONNECT_FAIL: {str(e.orig)}")
        except InterfaceError as e:
            logger.error(f"❌ Driver/Interface Error: {e.orig}")
            raise ConnectionError(f"DB_DRIVER_FAIL: Is the Oracle/ODBC driver installed? {str(e.orig)}")
        except Exception as e:
            logger.error(f"❌ Unexpected DB Error: {str(e)}")
            raise ConnectionError(f"UNKNOWN_DB_ERROR: {str(e)}")

    def fetch_pending_records(self, limit=100):
        """Fetches real binary data from Feith"""
        if not self.is_connected:
            raise ConnectionError("Not connected to database.")

        try:
            query = text(f"""
                SELECT doc_id, file_blob, file_extension, creation_date 
                FROM feith_documents 
                WHERE migration_status = 'PENDING' 
                FETCH FIRST {limit} ROWS ONLY
            """)
            
            with self.source_engine.connect() as conn:
                result = conn.execute(query)
                rows = []
                for row in result:
                    # Convert BLOB to Base64 for processing/transport
                    file_b64 = base64.b64encode(row.file_blob).decode('utf-8') if row.file_blob else None
                    rows.append({
                        "doc_id": row.doc_id,
                        "file_b64": file_b64,
                        "ext": row.file_extension,
                        "date": str(row.creation_date)
                    })
                return rows
        except Exception as e:
            logger.error(f"Failed to fetch records: {e}")
            raise RuntimeError(f"FETCH_ERROR: {str(e)}")

    def mark_completed(self, doc_id, status="COMPLETED"):
        """Updates the status in the legacy DB"""
        try:
            with self.source_engine.begin() as conn:
                conn.execute(
                    text("UPDATE feith_documents SET migration_status = :status WHERE doc_id = :did"),
                    {"status": status, "did": doc_id}
                )
        except Exception as e:
            logger.error(f"Failed to update status for {doc_id}: {e}")
