from sqlalchemy import (
    JSON,
    Text,
    Column,
    DateTime,
    Integer,
    create_engine,
)
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from api.utils.config import get_config


SQLALCHEMY_DATABASE_URL = get_config().db_connection

engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


class Log(Base):
    __tablename__ = "logs"

    id = Column(Integer, primary_key=True)
    timestamp = Column(DateTime(timezone=True), nullable=False)
    message = Column(Text)
    domain = Column(Text)
    extra = Column(JSON)


def get_db():
    print("Starting database session", SQLALCHEMY_DATABASE_URL)
    db = SessionLocal()
    return db
