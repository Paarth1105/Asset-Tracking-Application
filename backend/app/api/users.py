from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from backend.app.database import get_db
from backend.app import models, schemas
from backend.app.api.auth import RoleChecker, get_password_hash

router = APIRouter(prefix="/api/users", tags=["User Management"])

# Restrict user management to Admin and IT Executive
admin_or_it = RoleChecker(["ADMIN", "IT_EXECUTIVE"])

@router.get("", response_model=List[schemas.UserDetail])
def list_users(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_or_it)
):
    """Retrieve all users in the system (restricted to Admin and IT Executive)."""
    return db.query(models.User).all()

@router.put("/{user_id}/password", response_model=schemas.UserDetail)
def update_user_password(
    user_id: int,
    password_in: schemas.UserPasswordUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_or_it)
):
    """Update a user's password (restricted to Admin and IT Executive)."""
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Do not allow modifying password of higher/equal role unless admin
    if current_user.role == "IT_EXECUTIVE" and user.role == "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="IT Executives cannot change the password of an Admin."
        )

    # Update passwords
    user.password_plain = password_in.password
    user.password_hash = get_password_hash(password_in.password)
    
    db.commit()
    db.refresh(user)
    return user

@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(admin_or_it)
):
    """Delete a user entry (restricted to Admin and IT Executive)."""
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    # Prevent deleting self
    if user.id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot delete your own logged-in user account."
        )
        
    # Prevent IT Executive from deleting Admin
    if current_user.role == "IT_EXECUTIVE" and user.role == "ADMIN":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="IT Executives cannot delete Admin accounts."
        )
        
    db.delete(user)
    db.commit()
    return None
