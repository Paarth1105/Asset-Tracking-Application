import random
from sqlalchemy.orm import Session
from backend.app.database import engine, Base, SessionLocal
from backend.app import models
from backend.app.api.auth import get_password_hash

def seed_db():
    print("Recreating database tables...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db: Session = SessionLocal()
    try:
        print("Seeding hospitals...")
        hospitals_data = [
            {
                "name": "King Edward Memorial Hospital",
                "code": "KEMH",
                "address": "Acharya Donde Marg, Parel, Mumbai, Maharashtra 400012",
                "phone": "+91-22-2410-7000",
                "operator_name": "Tata Communications",
                "coordinator_name": "Mr. Rajesh Kumar",
                "coordinator_number": "+91-98765-43210"
            }
        ]
        
        hospitals = []
        for h in hospitals_data:
            hospital = models.Hospital(**h)
            db.add(hospital)
            hospitals.append(hospital)
        
        db.commit()
        for h in hospitals:
            db.refresh(h)

        print("Seeding users...")
        # Admins and IT Executives (hospital_id = None)
        users_data = [
            {"email": "admin@cs.com", "name": "System Administrator", "role": "ADMIN", "password": "admin123", "hospital_id": None},
            {"email": "it@cs.com", "name": "IT Lead Executive", "role": "IT_EXECUTIVE", "password": "it123", "hospital_id": None},
            {"email": "foss@cs.com", "name": "FOSS Lead Executive", "role": "FOSS_EXECUTIVE", "password": "foss123", "hospital_id": None},
            # Hospital Manager for KEM
            {"email": "kemh@cs.com", "name": "KEM Hospital Manager", "role": "HOSPITAL_MANAGER", "password": "kemh123", "hospital_id": hospitals[0].id}
        ]

        for u in users_data:
            user = models.User(
                email=u["email"],
                name=u["name"],
                role=u["role"],
                password_hash=get_password_hash(u["password"]),
                password_plain=u["password"],
                hospital_id=u["hospital_id"]
            )
            db.add(user)
        
        print("Seeding assets...")
        asset_types = [
            {"type": "CPU", "name_prefix": "Host-CPU", "models": ["Dell OptiPlex 7090", "HP ProDesk 600", "Lenovo ThinkCentre M70q"]},
            {"type": "Screen", "name_prefix": "LED-Monitor", "models": ["Dell P2419H 24\"", "HP E24 G4 23.8\"", "LG UltraGear 27\""]},
            {"type": "Laptop", "name_prefix": "Staff-Laptop", "models": ["Lenovo ThinkPad L14", "Dell Latitude 5420", "HP EliteBook 840"]},
            {"type": "Computer", "name_prefix": "Workstation", "models": ["Dell Precision 3650", "HP Z2 Mini G9", "iMac 24\" M3"]},
            {"type": "Router", "name_prefix": "Core-Gateway", "models": ["Cisco ISR 1100", "Juniper SRX300", "Ubiquiti Dream Machine Pro"]},
            {"type": "Printer", "name_prefix": "Dept-Printer", "models": ["HP LaserJet Pro M404dn", "Canon imageCLASS LBP226dw", "Epson WorkForce Pro"]},
            {"type": "Switch", "name_prefix": "Rack-Switch", "models": ["Cisco Catalyst 9200L", "Aruba CX 6000", "Netgear ProSAFE 24-Port"]},
            {"type": "UPS", "name_prefix": "Backup-UPS", "models": ["APC Smart-UPS 1500VA", "CyberPower PR1500LCDRT2U", "Eaton 5PX 1500RT"]}
        ]

        mac_chars = "0123456789ABCDEF"
        def random_mac():
            return ":".join("".join(random.choice(mac_chars) for _ in range(2)) for _ in range(6))

        asset_counter = 1
        
        # Populate each hospital with 8 to 12 assets
        for idx, h in enumerate(hospitals):
            num_assets = random.randint(9, 12)
            
            # Make sure we have at least one of each standard type
            for type_idx, atype in enumerate(asset_types):
                # Generate specifications based on the asset type
                model = random.choice(atype["models"])
                name = f"{h.code}-{atype['name_prefix']}-{random.randint(10, 99)}"
                serial = f"CS-{atype['type'][:3].upper()}-{1000 + asset_counter}"
                
                # Network info
                ip = f"10.{10 + idx}.1.{10 + type_idx}"
                wifi = f"{h.code}_Secure_Wi-Fi" if atype["type"] in ["Laptop", "Computer"] else None
                mac = random_mac()
                
                # Extra details
                details = {}
                if atype["type"] in ["CPU", "Laptop", "Computer"]:
                    details = {
                        "RAM": random.choice(["8 GB", "16 GB", "32 GB"]),
                        "Storage": random.choice(["256 GB SSD", "512 GB NVMe", "1 TB NVMe"]),
                        "Processor": random.choice(["Intel Core i5-1145G7", "Intel Core i7-12700", "AMD Ryzen 5 5600G"]),
                        "OS": "Windows 11 Pro" if atype["type"] != "Computer" or random.random() > 0.3 else "macOS Sonoma"
                    }
                elif atype["type"] == "Screen":
                    details = {
                        "Resolution": random.choice(["1920x1080 (FHD)", "2560x1440 (QHD)"]),
                        "Inputs": random.choice([["HDMI", "DP"], ["VGA", "HDMI"], ["USB-C", "DP"]])
                    }
                elif atype["type"] == "Router" or atype["type"] == "Switch":
                    details = {
                        "Ports": random.choice([8, 16, 24, 48]),
                        "Firmware": f"v1.4.{random.randint(0, 9)}",
                        "Admin_URL": f"https://10.{10 + idx}.1.1"
                    }
                elif atype["type"] == "Printer":
                    details = {
                        "Ink_Level": f"{random.randint(30, 95)}%",
                        "Color_Support": random.choice([True, False])
                    }
                elif atype["type"] == "UPS":
                    details = {
                        "Capacity": "1500VA",
                        "Battery_Health": f"{random.randint(80, 100)}%",
                        "Load": f"{random.randint(20, 60)}%"
                    }
                
                status = "Working"
                # Seed some faulty assets and notifications for realism
                if asset_counter in [3, 14, 25]:
                    status = "Faulty"
                elif asset_counter in [8, 19]:
                    status = "Under_Repair"

                # Mark every 4th asset as inventory item (spare)
                is_inv = (asset_counter % 4 == 0)

                asset = models.Asset(
                    hospital_id=h.id,
                    type=atype["type"],
                    name=name,
                    model=model,
                    serial_number=serial,
                    ip_address=ip,
                    wifi_name=wifi,
                    mac_address=mac,
                    status=status,
                    is_inventory=is_inv,
                    details=details
                )
                db.add(asset)
                db.commit()
                db.refresh(asset)
                
                # If seeded as Faulty, add a report entry
                if status == "Faulty":
                    # Associated hospital manager
                    exec_user = db.query(models.User).filter(
                        models.User.hospital_id == h.id, 
                        models.User.role == "HOSPITAL_MANAGER"
                    ).first()
                    
                    # Fallback to Admin if no local manager exists
                    reporter_id = exec_user.id if exec_user else 1 
                    
                    report = models.FaultyNotification(
                        asset_id=asset.id,
                        reported_by_user_id=reporter_id,
                        description=f"Device fails to initialize. Error code 0x{random.randint(100, 999)} on startup. Needs inspection.",
                        severity=random.choice(["Medium", "High", "Critical"]),
                        status="Pending"
                    )
                    db.add(report)
                
                asset_counter += 1

                
        print("Seeding wifis...")
        wifi_data = [
            {
                "hospital_id": hospitals[0].id,
                "vendor_name": "Jio Business",
                "plan": "1 Gbps Enterprise Fiber",
                "vendor_number": "+91-22-3988-1000",
                "account_number": "JIO-KEMH-8902",
                "recharge_start_date": "2026-01-01",
                "recharge_end_date": "2026-12-31"
            }
        ]
        for w in wifi_data:
            wifi = models.Wifi(**w)
            db.add(wifi)

        db.commit()
        print(f"Successfully seeded database! Total Assets Created: {asset_counter - 1}")

    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
