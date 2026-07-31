from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from backend.app.database import get_db
from backend.app import models, schemas
from backend.app.api.auth import get_current_user, RoleChecker

router = APIRouter(prefix="/api/wifi", tags=["Wifi Details"])

# Who can read: ADMIN, IT_EXECUTIVE, FOSS_EXECUTIVE
read_roles = RoleChecker(["ADMIN", "IT_EXECUTIVE", "FOSS_EXECUTIVE"])

# Who can write (create/delete): ADMIN, IT_EXECUTIVE
write_roles = RoleChecker(["ADMIN", "IT_EXECUTIVE"])

# Who can edit: ADMIN, IT_EXECUTIVE, FOSS_EXECUTIVE
edit_roles = RoleChecker(["ADMIN", "IT_EXECUTIVE", "FOSS_EXECUTIVE"])

@router.get("/{hospital_id}", response_model=List[schemas.Wifi])
def list_wifi_details(
    hospital_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(read_roles)
):
    """Retrieve wifi details for a specific hospital."""
    return db.query(models.Wifi).filter(models.Wifi.hospital_id == hospital_id).all()

@router.post("", response_model=schemas.Wifi)
def create_wifi_detail(
    wifi_in: schemas.WifiCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(write_roles)
):
    """Register wifi details for a hospital (restricted to Admin/IT Executive)."""
    # Check if hospital exists
    hospital = db.query(models.Hospital).filter(models.Hospital.id == wifi_in.hospital_id).first()
    if not hospital:
        raise HTTPException(status_code=404, detail="Hospital not found")
        
    wifi = models.Wifi(**wifi_in.dict())
    db.add(wifi)
    db.commit()
    db.refresh(wifi)
    return wifi

@router.put("/{wifi_id}", response_model=schemas.Wifi)
def update_wifi_detail(
    wifi_id: int,
    wifi_in: schemas.WifiUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(edit_roles)
):
    """Update wifi details (restricted to FOSS Executive)."""
    wifi = db.query(models.Wifi).filter(models.Wifi.id == wifi_id).first()
    if not wifi:
        raise HTTPException(status_code=404, detail="Wifi record not found")
        
    update_data = wifi_in.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(wifi, field, value)
        
    db.commit()
    db.refresh(wifi)
    return wifi

@router.delete("/{wifi_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_wifi_detail(
    wifi_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(write_roles)
):
    """Delete wifi details (restricted to Admin/IT Executive)."""
    wifi = db.query(models.Wifi).filter(models.Wifi.id == wifi_id).first()
    if not wifi:
        raise HTTPException(status_code=404, detail="Wifi record not found")
        
    db.delete(wifi)
    db.commit()
    return None
