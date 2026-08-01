import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, JSON, Boolean
from sqlalchemy.orm import relationship
from backend.app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    password_hash = Column(String, nullable=False)
    password_plain = Column(String, nullable=True)
    role = Column(String, nullable=False)  # ADMIN, IT_EXECUTIVE, HOSPITAL_MANAGER
    hospital_id = Column(Integer, ForeignKey("hospitals.id"), nullable=True)

    hospital = relationship("Hospital", back_populates="users")
    notifications = relationship("FaultyNotification", back_populates="reporter", cascade="all, delete-orphan")

class Hospital(Base):
    __tablename__ = "hospitals"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    code = Column(String, unique=True, index=True, nullable=False)
    address = Column(String, nullable=True)
    phone = Column(String, nullable=True)

    operator_name = Column(String, nullable=True)
    coordinator_name = Column(String, nullable=True)
    coordinator_number = Column(String, nullable=True)

    users = relationship("User", back_populates="hospital", cascade="all, delete-orphan")
    assets = relationship("Asset", back_populates="hospital", cascade="all, delete-orphan")
    wifis = relationship("Wifi", back_populates="hospital", cascade="all, delete-orphan")

class Asset(Base):
    __tablename__ = "assets"

    id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id"), nullable=False)
    type = Column(String, nullable=False)  # CPU, Screen, Laptop, Computer, Router, etc.
    name = Column(String, nullable=False)
    model = Column(String, nullable=False)
    serial_number = Column(String, unique=True, index=True, nullable=False)
    ip_address = Column(String, nullable=True)
    wifi_name = Column(String, nullable=True)
    mac_address = Column(String, nullable=True)
    status = Column(String, default="Working", nullable=False)  # Working, Faulty, Under_Repair, Replaced
    is_inventory = Column(Boolean, default=False, nullable=False)  # Extra items stored in inventory
    details = Column(JSON, nullable=True)  # Store specific specs (RAM, storage, port count, connection types)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    hospital = relationship("Hospital", back_populates="assets")
    notifications = relationship("FaultyNotification", back_populates="asset", cascade="all, delete-orphan")

class FaultyNotification(Base):
    __tablename__ = "faulty_notifications"

    id = Column(Integer, primary_key=True, index=True)
    asset_id = Column(Integer, ForeignKey("assets.id"), nullable=False)
    reported_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    description = Column(Text, nullable=False)
    severity = Column(String, default="Medium", nullable=False)  # Low, Medium, High, Critical
    status = Column(String, default="Pending", nullable=False)  # Pending, Investigating, Resolved
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    resolved_at = Column(DateTime, nullable=True)

    asset = relationship("Asset", back_populates="notifications")
    reporter = relationship("User", back_populates="notifications")


class Wifi(Base):
    __tablename__ = "wifis"

    id = Column(Integer, primary_key=True, index=True)
    hospital_id = Column(Integer, ForeignKey("hospitals.id"), nullable=False)
    vendor_name = Column(String, nullable=False)
    plan = Column(String, nullable=False)
    vendor_number = Column(String, nullable=False)
    account_number = Column(String, nullable=False)
    recharge_start_date = Column(String, nullable=False)
    recharge_end_date = Column(String, nullable=False)

    hospital = relationship("Hospital", back_populates="wifis")

