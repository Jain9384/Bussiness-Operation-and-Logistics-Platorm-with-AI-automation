from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime, JSON, ARRAY, Text, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
import uuid
from datetime import datetime
import os
from config import get_settings

settings = get_settings()

DATABASE_URL = settings.DATABASE_URL
if "postgresql+asyncpg://postgres:admin@localhost" in DATABASE_URL:
    # Use SQLite for local testing without PostgreSQL server
    DATABASE_URL = "sqlite+aiosqlite:///./abolip.db"
    
engine = create_async_engine(DATABASE_URL, echo=False)
AsyncSessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


async def create_tables():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def get_db():
    async with AsyncSessionLocal() as session:
        yield session


# ─── ORM Models ───────────────────────────────────────────────────────────────

class Route(Base):
    __tablename__ = "routes"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(100), nullable=False)
    description = Column(Text)
    waypoints = Column(JSON)
    total_distance_km = Column(Float)
    base_cost = Column(Float)
    estimated_time_min = Column(Integer)
    risk_score = Column(Float, default=0.0)
    historical_delay_rate = Column(Float, default=0.0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class Customer(Base):
    __tablename__ = "customers"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(200), nullable=False)
    email = Column(String(200))
    phone = Column(String(20))
    sla_hours = Column(Integer, default=48)
    tier = Column(String(20), default="standard")  # standard, premium, enterprise
    created_at = Column(DateTime, default=datetime.utcnow)


class Shipment(Base):
    __tablename__ = "shipments"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tracking_number = Column(String(50), unique=True, nullable=False)
    origin = Column(String(100))
    destination = Column(String(100))
    current_route_id = Column(UUID(as_uuid=True), ForeignKey("routes.id"), nullable=True)
    cargo_type = Column(String(50))
    cargo_value = Column(Float)
    weight_kg = Column(Float)
    status = Column(String(30), default="in_transit")
    sla_deadline = Column(DateTime)
    actual_delivery = Column(DateTime, nullable=True)
    customer_id = Column(UUID(as_uuid=True), ForeignKey("customers.id"))
    driver_id = Column(UUID(as_uuid=True), ForeignKey("drivers.id"), nullable=True)
    packing_score = Column(Float, default=0.5)  # 0 to 1 (0 = perfect packed, 1 = terrible packing)
    pod_image_url = Column(String(512), nullable=True) # Proof of Delivery via Image Service
    created_at = Column(DateTime, default=datetime.utcnow)


class Supplier(Base):
    __tablename__ = "suppliers"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(200), nullable=False)
    contact_email = Column(String(200))
    reliability_score = Column(Float, default=0.8)
    avg_lead_time_days = Column(Float)
    on_time_rate = Column(Float, default=0.9)
    updated_at = Column(DateTime, default=datetime.utcnow)


class Driver(Base):
    __tablename__ = "drivers"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(200), nullable=False)
    phone = Column(String(20))
    status = Column(String(30), default="available")  # available, busy, offline
    current_location = Column(String(100), nullable=True)
    performance_score = Column(Float, default=0.8)  # 0 to 1
    on_time_rate = Column(Float, default=0.85)      # 0 to 1
    fuel_efficiency_score = Column(Float, default=0.7) # 0 to 1
    created_at = Column(DateTime, default=datetime.utcnow)


class Warehouse(Base):
    __tablename__ = "warehouses"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(100))
    location = Column(String(200))
    capacity = Column(Integer)
    current_occupancy = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)


class Inventory(Base):
    __tablename__ = "inventory"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    sku = Column(String(50), unique=True, nullable=False)
    product_name = Column(String(200))
    warehouse_id = Column(UUID(as_uuid=True), ForeignKey("warehouses.id"))
    current_stock = Column(Integer, default=0)
    safety_stock = Column(Integer, default=0)
    reorder_point = Column(Integer, default=0)
    unit_cost = Column(Float)
    supplier_id = Column(UUID(as_uuid=True), ForeignKey("suppliers.id"))
    product_image_url = Column(String(512), nullable=True) # Product Image via Image Service
    last_reorder_date = Column(DateTime, nullable=True)
    updated_at = Column(DateTime, default=datetime.utcnow)


class AGIDecision(Base):
    __tablename__ = "agi_decisions"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    trigger_event = Column(String(100))
    business_objective = Column(Text)
    context = Column(JSON)
    selected_strategy = Column(JSON)
    confidence_score = Column(Float)
    reasoning_trace = Column(Text)
    agents_involved = Column(JSON)
    simulation_results = Column(JSON)
    actual_outcome = Column(JSON, nullable=True)
    outcome_score = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class RiskEvent(Base):
    __tablename__ = "risk_events"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    event_type = Column(String(50))
    severity = Column(Float)
    affected_region = Column(String(100))
    weather_data = Column(JSON)
    traffic_data = Column(JSON)
    delay_prediction = Column(Float)
    actual_delay_rate = Column(Float, nullable=True)
    response_decision_id = Column(UUID(as_uuid=True), nullable=True)
    detected_at = Column(DateTime, default=datetime.utcnow)


class KPISnapshot(Base):
    __tablename__ = "kpi_snapshots"
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    snapshot_date = Column(DateTime)
    on_time_rate = Column(Float)
    avg_cost_per_delivery = Column(Float)
    total_shipments = Column(Integer)
    delayed_shipments = Column(Integer)
    cost_savings = Column(Float)
    customer_satisfaction_score = Column(Float)
    agi_decisions_made = Column(Integer)
    avg_decision_confidence = Column(Float)
