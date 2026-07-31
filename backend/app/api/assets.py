from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.database import get_db
from backend.app import models, schemas
from backend.app.api.auth import get_current_user, RoleChecker

router = APIRouter(prefix="/api/assets", tags=["Assets"])

admin_or_it = RoleChecker(["ADMIN", "IT_EXECUTIVE", "FOSS_EXECUTIVE"])
admin_only = RoleChecker(["ADMIN"])

@router.get("/{asset_id}", response_model=schemas.AssetDetail)
def get_asset(
    asset_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Retrieve detailed asset details. Hospital Managers are restricted to their own hospital's assets."""
    asset = db.query(models.Asset).filter(models.Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
        
    if current_user.role == "HOSPITAL_MANAGER" and current_user.hospital_id != asset.hospital_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. This asset belongs to another hospital."
        )
    return asset

@router.post("", response_model=schemas.Asset)
def create_asset(
    asset_in: schemas.AssetCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Create a new asset (restricted to Admin, IT, or Hospital Manager for their own hospital)."""
    # Authorization checks
    if current_user.role == "HOSPITAL_MANAGER":
        if current_user.hospital_id != asset_in.hospital_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. You can only add assets to your own hospital."
            )
    elif current_user.role not in ["ADMIN", "IT_EXECUTIVE", "FOSS_EXECUTIVE"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Operation restricted."
        )

    # Check if hospital exists
    hospital = db.query(models.Hospital).filter(models.Hospital.id == asset_in.hospital_id).first()
    if not hospital:
        raise HTTPException(status_code=404, detail="Hospital not found")
        
    # Check duplicate serial number
    existing = db.query(models.Asset).filter(models.Asset.serial_number == asset_in.serial_number).first()
    if existing:
        raise HTTPException(status_code=400, detail="Asset with this serial number already exists")
        
    asset = models.Asset(**asset_in.dict())
    db.add(asset)
    db.commit()
    db.refresh(asset)
    return asset

@router.put("/{asset_id}", response_model=schemas.Asset)
def update_asset(
    asset_id: int,
    asset_in: schemas.AssetUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """
    Update asset properties.
    - Admin and IT can update any asset.
    - Hospital Managers can update assets belonging to their hospital.
    """
    asset = db.query(models.Asset).filter(models.Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
        
    if current_user.role == "HOSPITAL_MANAGER":
        if current_user.hospital_id != asset.hospital_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN, 
                detail="Access denied. You can only edit your own hospital's assets."
            )
    elif current_user.role not in ["ADMIN", "IT_EXECUTIVE", "FOSS_EXECUTIVE"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, 
            detail="Access denied."
        )
        
    update_data = asset_in.dict(exclude_unset=True)

    # Perform updates
    for field, value in update_data.items():
        setattr(asset, field, value)
        
    db.commit()
    db.refresh(asset)
    return asset

@router.delete("/{asset_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_asset(
    asset_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Delete an asset (restricted to Admins globally, and Hospital Managers locally)."""
    asset = db.query(models.Asset).filter(models.Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
        
    if current_user.role == "HOSPITAL_MANAGER":
        if current_user.hospital_id != asset.hospital_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. You can only delete assets from your own hospital."
            )
    elif current_user.role != "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Only Admin can delete assets globally."
        )
        
    db.delete(asset)
    db.commit()
    return None

