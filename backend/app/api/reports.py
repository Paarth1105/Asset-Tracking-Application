import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from backend.app.database import get_db
from backend.app import models, schemas
from backend.app.api.auth import get_current_user, RoleChecker

router = APIRouter(prefix="/api/reports", tags=["Fault Reports"])

admin_or_it = RoleChecker(["ADMIN", "IT_EXECUTIVE", "FOSS_EXECUTIVE"])

@router.get("", response_model=List[schemas.FaultyNotificationDetail])
def list_reports(
    status_filter: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """
    List all faulty notifications.
    - Admins and IT Executives see all notifications.
    - Hospital Executives only see notifications for their hospital.
    """
    query = db.query(models.FaultyNotification).join(models.Asset)
    
    if current_user.role == "HOSPITAL_MANAGER":
        query = query.filter(models.Asset.hospital_id == current_user.hospital_id)
        
    if status_filter:
        query = query.filter(models.FaultyNotification.status == status_filter)
        
    # Order by newest first
    return query.order_by(models.FaultyNotification.created_at.desc()).all()

@router.post("", response_model=schemas.FaultyNotification)
def report_faulty_asset(
    report_in: schemas.FaultyNotificationCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """
    Report an asset as faulty.
    - Automatically updates the asset status to "Faulty".
    - Hospital Executives can only report assets in their hospital.
    """
    asset = db.query(models.Asset).filter(models.Asset.id == report_in.asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
        
    if current_user.role == "HOSPITAL_MANAGER" and current_user.hospital_id != asset.hospital_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. You can only report issues for assets in your own hospital."
        )
        
    # Update asset status
    asset.status = "Faulty"
    
    # Create notification
    notification = models.FaultyNotification(
        asset_id=report_in.asset_id,
        reported_by_user_id=current_user.id,
        description=report_in.description,
        severity=report_in.severity,
        status="Pending"
    )
    
    db.add(notification)
    db.commit()
    db.refresh(notification)
    return notification

@router.put("/{report_id}", response_model=schemas.FaultyNotification)
def update_report(
    report_id: int,
    report_update: schemas.FaultyNotificationUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """
    Update details of a faulty notification.
    - Admin and IT Executives can edit any report's description, severity, and status.
    - Hospital Executives can edit their own reports' description and severity, but cannot change status.
    """
    notification = db.query(models.FaultyNotification).filter(models.FaultyNotification.id == report_id).first()
    if not notification:
        raise HTTPException(status_code=404, detail="Fault report not found")
        
    # Role-based checks
    if current_user.role == "HOSPITAL_MANAGER":
        if notification.reported_by_user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. You can only edit reports that you created."
            )
        if report_update.status is not None:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Hospital Executives cannot update report status."
            )
            
    # Update status if provided
    if report_update.status is not None:
        notification.status = report_update.status
        if report_update.status == "Resolved":
            notification.resolved_at = datetime.datetime.utcnow()
            # Reset asset status back to Working
            asset = db.query(models.Asset).filter(models.Asset.id == notification.asset_id).first()
            if asset:
                asset.status = "Working"
                
    # Update description if provided
    if report_update.description is not None:
        notification.description = report_update.description
        
    # Update severity if provided
    if report_update.severity is not None:
        notification.severity = report_update.severity
        
    db.commit()
    db.refresh(notification)
    return notification
