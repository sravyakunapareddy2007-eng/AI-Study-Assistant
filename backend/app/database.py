import logging
from sqlalchemy import create_engine, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.config import DATABASE_URL, SQLITE_FALLBACK_URL

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

Base = declarative_base()

engine = None
SessionLocal = None

try:
    logger.info("Attempting to connect to MySQL database...")
    # Add connect_timeout to MySQL connection arguments (via connect_args)
    # The default MySQL driver pymysql accepts connect_timeout in seconds
    engine = create_engine(
        DATABASE_URL, 
        connect_args={"connect_timeout": 3} if "sqlite" not in DATABASE_URL else {}
    )
    # Test the connection immediately
    with engine.connect() as conn:
        conn.execute(text("SELECT 1"))
    logger.info("Successfully connected to MySQL database!")
except Exception as e:
    logger.warning(f"MySQL connection failed: {e}. Falling back to SQLite database...")
    # Recreate engine using SQLite
    engine = create_engine(
        SQLITE_FALLBACK_URL, 
        connect_args={"check_same_thread": False}
    )
    logger.info("SQLite database engine initialized.")

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
