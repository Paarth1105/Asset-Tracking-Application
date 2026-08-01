from pydantic import BaseModel, EmailStr
from typing import Optional, Dict, Any, List
from datetime import datetime

# --- Token Schemas ---
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None
    user_id: Optional[int] = None

# --- User Schemas ---
class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserBase(BaseModel):
    email: EmailStr
    name: str
    role: str
    hospital_id: Optional[int] = None

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int

    class Config:
        from_attributes = True

class UserProfileUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None

# --- Hospital Schemas ---
class HospitalBase(BaseModel):
    name: str
    code: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    operator_name: Optional[str] = None
    coordinator_name: Optional[str] = None
    coordinator_number: Optional[str] = None

class HospitalCreate(HospitalBase):
    email: EmailStr
    password: str

class HospitalUpdate(BaseModel):
    name: Optional[str] = None
    code: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    operator_name: Optional[str] = None
    coordinator_name: Optional[str] = None
    coordinator_number: Optional[str] = None

class Hospital(HospitalBase):
    id: int

    class Config:
        from_attributes = True

# --- Wifi Schemas ---
class WifiBase(BaseModel):
    vendor_name: str
    plan: str
    vendor_number: str
    account_number: str
    recharge_start_date: str
    recharge_end_date: str

class WifiCreate(WifiBase):
    hospital_id: int

class WifiUpdate(BaseModel):
    vendor_name: Optional[str] = None
    plan: Optional[str] = None
    vendor_number: Optional[str] = None
    account_number: Optional[str] = None
    recharge_start_date: Optional[str] = None
    recharge_end_date: Optional[str] = None
    hospital_id: Optional[int] = None

class Wifi(WifiBase):
    id: int
    hospital_id: int

    class Config:
        from_attributes = True

# --- Asset Schemas ---
class AssetBase(BaseModel):
    name: str
    type: str
    model: str
    serial_number: str
    ip_address: Optional[str] = None
    wifi_name: Optional[str] = None
    mac_address: Optional[str] = None
    status: str = "Working"
    is_inventory: bool = False
    details: Optional[Dict[str, Any]] = None

class AssetCreate(AssetBase):
    hospital_id: int

class AssetUpdate(BaseModel):
    name: Optional[str] = None
    status: Optional[str] = None
    ip_address: Optional[str] = None
    wifi_name: Optional[str] = None
    mac_address: Optional[str] = None
    is_inventory: Optional[bool] = None
    details: Optional[Dict[str, Any]] = None


class Asset(AssetBase):
    id: int
    hospital_id: int
    updated_at: datetime

    class Config:
        from_attributes = True

# --- Faulty Notification Schemas ---
class FaultyNotificationBase(BaseModel):
    description: str
    severity: str = "Medium" # Low, Medium, High, Critical

class FaultyNotificationCreate(FaultyNotificationBase):
    asset_id: int

class FaultyNotificationUpdate(BaseModel):
    status: Optional[str] = None # Pending, Investigating, Resolved
    description: Optional[str] = None
    severity: Optional[str] = None

class FaultyNotification(FaultyNotificationBase):
    id: int
    asset_id: int
    reported_by_user_id: int
    status: str
    created_at: datetime
    resolved_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# --- Detailed Schemas with Nested Objects ---
class AssetDetail(Asset):
    hospital: Hospital
    class Config:
        from_attributes = True

class FaultyNotificationDetail(FaultyNotification):
    asset: Asset
    reporter: User
    class Config:
        from_attributes = True

class HospitalDetail(Hospital):
    assets: List[Asset] = []
    class Config:
        from_attributes = True

class UserDetail(User):
    password_plain: Optional[str] = None
    hospital: Optional[Hospital] = None
    class Config:
        from_attributes = True

class UserPasswordUpdate(BaseModel):
    password: str
