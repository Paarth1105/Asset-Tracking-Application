from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from backend.app.database import get_db
from backend.app import models, schemas
from backend.app.api.auth import get_current_user, RoleChecker, get_password_hash

router = APIRouter(prefix="/api/hospitals", tags=["Hospitals"])

# Roles allowed to see the list of all hospitals
admin_or_it = RoleChecker(["ADMIN", "IT_EXECUTIVE", "FOSS_EXECUTIVE"])

@router.get("", response_model=List[schemas.Hospital])
def list_hospitals(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Retrieve affiliated hospitals (Admin/IT/FOSS get all, Hospital Managers get only their own)."""
    if current_user.role == "HOSPITAL_MANAGER":
        return db.query(models.Hospital).filter(models.Hospital.id == current_user.hospital_id).all()
    elif current_user.role in ["ADMIN", "IT_EXECUTIVE", "FOSS_EXECUTIVE"]:
        return db.query(models.Hospital).all()
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied."
        )

@router.get("/{hospital_id}", response_model=schemas.HospitalDetail)
def get_hospital_details(
    hospital_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """
    Retrieve specific hospital details including its assets.
    - Admins and IT Executives can view any hospital.
    - Hospital Managers can only view their own assigned hospital.
    """
    # Authorization check for Hospital Manager
    if current_user.role == "HOSPITAL_MANAGER" and current_user.hospital_id != hospital_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. You can only view your own hospital's assets."
        )
    
    hospital = db.query(models.Hospital).filter(models.Hospital.id == hospital_id).first()
    if not hospital:
        raise HTTPException(status_code=404, detail="Hospital not found")
        
    return hospital

@router.get("/{hospital_id}/stats", response_model=Dict[str, Any])
def get_hospital_stats(
    hospital_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """Get aggregated statistics (Working, Faulty, etc.) for a specific hospital."""
    if current_user.role == "HOSPITAL_MANAGER" and current_user.hospital_id != hospital_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied."
        )
        
    hospital = db.query(models.Hospital).filter(models.Hospital.id == hospital_id).first()
    if not hospital:
        raise HTTPException(status_code=404, detail="Hospital not found")
        
    assets = db.query(models.Asset).filter(models.Asset.hospital_id == hospital_id).all()
    
    stats = {
        "total": len(assets),
        "working": sum(1 for a in assets if a.status == "Working"),
        "faulty": sum(1 for a in assets if a.status == "Faulty"),
        "under_repair": sum(1 for a in assets if a.status == "Under_Repair"),
        "replaced": sum(1 for a in assets if a.status == "Replaced"),
    }
    return stats

@router.post("", response_model=schemas.Hospital)
def create_hospital(
    hospital_in: schemas.HospitalCreate,
    db: Session = Depends(get_db)
):
    """Register a new affiliated hospital (Public endpoint)."""
    # Check duplicate name
    existing_name = db.query(models.Hospital).filter(models.Hospital.name == hospital_in.name).first()
    if existing_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Hospital with this name is already registered."
        )
        
    # Autogenerate unique hospital code (CSHSPx)
    hospital_count = db.query(models.Hospital).count()
    suffix = hospital_count + 1
    while True:
        generated_code = f"CSHSP{suffix}"
        existing_code = db.query(models.Hospital).filter(models.Hospital.code == generated_code).first()
        if not existing_code:
            break
        suffix += 1
        
    # Check duplicate user email
    existing_user = db.query(models.User).filter(models.User.email == hospital_in.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email is already registered."
        )

    hospital = models.Hospital(
        name=hospital_in.name,
        code=generated_code,
        address=hospital_in.address,
        phone=hospital_in.phone,
        operator_name=hospital_in.operator_name,
        coordinator_name=hospital_in.coordinator_name,
        coordinator_number=hospital_in.coordinator_number
    )
    db.add(hospital)
    db.commit()
    db.refresh(hospital)

    # Create the manager user with custom email & password
    new_user = models.User(
        email=hospital_in.email,
        name=f"{hospital.name} Manager",
        role="HOSPITAL_MANAGER",
        password_hash=get_password_hash(hospital_in.password),
        password_plain=hospital_in.password,
        hospital_id=hospital.id
    )
    db.add(new_user)
    db.commit()
        
    return hospital

@router.put("/{hospital_id}", response_model=schemas.Hospital)
def update_hospital(
    hospital_id: int,
    hospital_in: schemas.HospitalUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_or_it)
):
    """Update details of an affiliated hospital (restricted to Admin and IT Executives)."""
    hospital = db.query(models.Hospital).filter(models.Hospital.id == hospital_id).first()
    if not hospital:
        raise HTTPException(status_code=404, detail="Hospital not found")
        
    # Check duplicate name if changed
    if hospital_in.name is not None and hospital_in.name != hospital.name:
        existing = db.query(models.Hospital).filter(models.Hospital.name == hospital_in.name).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Hospital with this name is already registered."
            )
            
    # Check duplicate code if changed
    if hospital_in.code is not None and hospital_in.code != hospital.code:
        existing = db.query(models.Hospital).filter(models.Hospital.code == hospital_in.code).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Hospital with this code is already registered."
            )
            
    update_data = hospital_in.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(hospital, field, value)
        
    db.commit()
    db.refresh(hospital)
    return hospital

@router.delete("/{hospital_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_hospital(
    hospital_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(RoleChecker(["ADMIN", "IT_EXECUTIVE"]))
):
    """Delete a hospital and cascade deletes to its assets and users (restricted to Admin and IT Executive)."""
    hospital = db.query(models.Hospital).filter(models.Hospital.id == hospital_id).first()
    if not hospital:
        raise HTTPException(status_code=404, detail="Hospital not found")
        
    db.delete(hospital)
    db.commit()
    return None

