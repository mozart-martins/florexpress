import os

# Must be set before any app module is imported so that Settings() finds them.
os.environ.setdefault("DATABASE_URL", "postgresql://florexpress:florexpress@localhost:5432/florexpress")
os.environ.setdefault("SECRET_KEY", "test-secret-key-for-testing-only-32chars!")
