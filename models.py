from sqlalchemy import Column, Integer, String, Text
from database import Base

class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    email = Column(String, index=True, nullable=True)
    phone = Column(String, index=True)
    company = Column(String, index=True)
    status = Column(String, index=True, default="Lead")
    notes = Column(Text, nullable=True)
