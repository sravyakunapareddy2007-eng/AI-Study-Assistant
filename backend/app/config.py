import os
from dotenv import load_dotenv

# Load .env file from root of backend directory
load_dotenv()

# JWT Config
JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "7b0365737d995c6b65342a123bc6538965a3dcfcf9199d7db9b39869502cf001")
JWT_ALGORITHM = os.environ.get("JWT_ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.environ.get("ACCESS_TOKEN_EXPIRE_MINUTES", 60 * 24)) # Default 24 hours

# Database Config
# Recommended default: mysql+pymysql://username:password@localhost:3306/ai_study_assistant
MYSQL_USER = os.environ.get("MYSQL_USER", "root")
MYSQL_PASSWORD = os.environ.get("MYSQL_PASSWORD", "")
MYSQL_HOST = os.environ.get("MYSQL_HOST", "localhost")
MYSQL_PORT = os.environ.get("MYSQL_PORT", "3306")
MYSQL_DATABASE = os.environ.get("MYSQL_DATABASE", "ai_study_assistant")

# Formulate MySQL URL if settings are set
DATABASE_URL = os.environ.get("DATABASE_URL")
if not DATABASE_URL:
    # Build MySQL connection string
    DATABASE_URL = f"mysql+pymysql://{MYSQL_USER}:{MYSQL_PASSWORD}@{MYSQL_HOST}:{MYSQL_PORT}/{MYSQL_DATABASE}"

# Local SQLite DB URL for fallback mode
SQLITE_FALLBACK_URL = "sqlite:///./study_assistant.db"

# Gemini API Config
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")

# Directory where uploaded PDFs are stored
UPLOAD_DIR = os.environ.get("UPLOAD_DIR", "./uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)
