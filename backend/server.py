from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, File, UploadFile, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
from passlib.context import CryptContext
from jose import JWTError, jwt
import bcrypt
import razorpay
import os
import logging
from pathlib import Path
from dotenv import load_dotenv
import uuid
import cloudinary
import cloudinary.uploader
from enum import Enum
import json

# Load environment variables
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'matrimony_db')]

# JWT Configuration
SECRET_KEY = os.environ.get('SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30 * 24 * 60  # 30 days

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Authentication
security = HTTPBearer()

# Payment Integration (Razorpay)
RAZORPAY_KEY_ID = os.environ.get('RAZORPAY_KEY_ID', 'rzp_test_demo')
RAZORPAY_KEY_SECRET = os.environ.get('RAZORPAY_KEY_SECRET', 'demo_secret')
razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))

# Cloudinary for image uploads
cloudinary.config(
    cloud_name=os.environ.get('CLOUDINARY_CLOUD_NAME', 'demo'),
    api_key=os.environ.get('CLOUDINARY_API_KEY', 'demo'),
    api_secret=os.environ.get('CLOUDINARY_API_SECRET', 'demo')
)

# FastAPI app setup
app = FastAPI(title="BharatMatrimony API", version="1.0.0")
api_router = APIRouter(prefix="/api")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Enums
class Gender(str, Enum):
    MALE = "Male"
    FEMALE = "Female"

class MaritalStatus(str, Enum):
    NEVER_MARRIED = "Never Married"
    DIVORCED = "Divorced"
    WIDOWED = "Widowed"
    SEPARATED = "Separated"

class Religion(str, Enum):
    HINDU = "Hindu"
    MUSLIM = "Muslim"
    CHRISTIAN = "Christian"
    SIKH = "Sikh"
    BUDDHIST = "Buddhist"
    JAIN = "Jain"
    OTHER = "Other"

# Pydantic Models
class UserRegistration(BaseModel):
    # Basic Information
    firstName: str
    lastName: str
    email: EmailStr
    password: str
    mobile: str
    gender: Gender
    dateOfBirth: str
    height: Optional[str] = None
    weight: Optional[str] = None
    maritalStatus: MaritalStatus = MaritalStatus.NEVER_MARRIED
    
    # Religious Information
    religion: Religion
    caste: Optional[str] = None
    subCaste: Optional[str] = None
    gotra: Optional[str] = None
    motherTongue: Optional[str] = None
    
    # Education & Career
    education: str
    occupation: str
    employedIn: Optional[str] = None
    annualIncome: Optional[str] = None
    
    # Lifestyle
    diet: Optional[str] = None
    smoking: str = "No"
    drinking: str = "No"
    
    # Family Information
    familyType: Optional[str] = None
    familyStatus: Optional[str] = None
    fatherOccupation: Optional[str] = None
    motherOccupation: Optional[str] = None
    brothers: str = "0"
    sisters: str = "0"
    
    # Location
    country: str = "India"
    state: str
    city: str
    
    # Personal
    aboutMe: Optional[str] = None
    partnerExpectations: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserProfile(BaseModel):
    id: str
    firstName: str
    lastName: str
    email: str
    mobile: str
    gender: Gender
    age: int
    height: Optional[str]
    religion: Religion
    caste: Optional[str]
    occupation: str
    education: str
    location: str
    profileImage: Optional[str] = None
    images: List[str] = []
    isPremium: bool = False
    isVerified: bool = False
    createdAt: datetime
    lastActive: datetime
    aboutMe: Optional[str] = None
    partnerExpectations: Optional[str] = None

class SearchFilters(BaseModel):
    ageFrom: Optional[int] = None
    ageTo: Optional[int] = None
    heightFrom: Optional[str] = None
    heightTo: Optional[str] = None
    religion: Optional[str] = None
    caste: Optional[str] = None
    occupation: Optional[str] = None
    education: Optional[str] = None
    location: Optional[str] = None
    maritalStatus: Optional[str] = None
    annualIncome: Optional[str] = None
    limit: int = 20
    skip: int = 0

class InterestAction(BaseModel):
    targetUserId: str
    action: str  # "sent", "accepted", "declined"

class PaymentOrder(BaseModel):
    amount: int  # in paise
    currency: str = "INR"
    planType: str  # "premium_monthly", "premium_yearly"

class MessageCreate(BaseModel):
    receiverId: str
    content: str

# Helper Functions
def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = await db.users.find_one({"_id": user_id})
    if user is None:
        raise credentials_exception
    return user

def calculate_age(date_of_birth: str) -> int:
    birth_date = datetime.strptime(date_of_birth, "%Y-%m-%d")
    today = datetime.now()
    return today.year - birth_date.year - ((today.month, today.day) < (birth_date.month, birth_date.day))

# API Routes

@api_router.post("/auth/register")
async def register_user(user_data: UserRegistration):
    # Check if user already exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Hash password
    hashed_password = get_password_hash(user_data.password)
    
    # Calculate age
    age = calculate_age(user_data.dateOfBirth)
    
    # Create user document
    user_doc = {
        "_id": str(uuid.uuid4()),
        **user_data.dict(exclude={"password"}),
        "password": hashed_password,
        "age": age,
        "location": f"{user_data.city}, {user_data.state}",
        "isPremium": False,
        "isVerified": False,
        "profileImage": None,
        "images": [],
        "createdAt": datetime.utcnow(),
        "lastActive": datetime.utcnow(),
        "profileViews": 0,
        "interestsSent": 0,
        "interestsReceived": 0,
    }
    
    # Insert user
    await db.users.insert_one(user_doc)
    
    # Create access token
    access_token = create_access_token(data={"sub": user_doc["_id"]})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user_doc["_id"],
            "firstName": user_doc["firstName"],
            "lastName": user_doc["lastName"],
            "email": user_doc["email"],
            "isPremium": user_doc["isPremium"]
        }
    }

@api_router.post("/auth/login")
async def login_user(login_data: UserLogin):
    user = await db.users.find_one({"email": login_data.email})
    if not user or not verify_password(login_data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Update last active
    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {"lastActive": datetime.utcnow()}}
    )
    
    # Create access token
    access_token = create_access_token(data={"sub": user["_id"]})
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user["_id"],
            "firstName": user["firstName"],
            "lastName": user["lastName"],
            "email": user["email"],
            "isPremium": user["isPremium"],
            "age": user.get("age"),
            "height": user.get("height"),
            "religion": user.get("religion"),
            "occupation": user.get("occupation"),
            "location": user.get("location"),
            "profileImage": user.get("profileImage")
        }
    }

@api_router.get("/profile/me")
async def get_my_profile(current_user: dict = Depends(get_current_user)):
    return {
        "id": current_user["_id"],
        "firstName": current_user["firstName"],
        "lastName": current_user["lastName"],
        "email": current_user["email"],
        "mobile": current_user.get("mobile"),
        "gender": current_user["gender"],
        "age": current_user.get("age"),
        "height": current_user.get("height"),
        "religion": current_user["religion"],
        "caste": current_user.get("caste"),
        "occupation": current_user["occupation"],
        "education": current_user["education"],
        "location": current_user.get("location"),
        "profileImage": current_user.get("profileImage"),
        "images": current_user.get("images", []),
        "isPremium": current_user["isPremium"],
        "isVerified": current_user["isVerified"],
        "aboutMe": current_user.get("aboutMe"),
        "partnerExpectations": current_user.get("partnerExpectations"),
        "profileViews": current_user.get("profileViews", 0),
        "interestsSent": current_user.get("interestsSent", 0),
        "interestsReceived": current_user.get("interestsReceived", 0)
    }

@api_router.put("/profile/me")
async def update_my_profile(profile_data: dict, current_user: dict = Depends(get_current_user)):
    # Update user profile
    update_data = {k: v for k, v in profile_data.items() if v is not None}
    update_data["lastActive"] = datetime.utcnow()
    
    # If date of birth is updated, recalculate age
    if "dateOfBirth" in update_data:
        update_data["age"] = calculate_age(update_data["dateOfBirth"])
    
    # Update location string if city or state changed
    if "city" in update_data or "state" in update_data:
        user = await db.users.find_one({"_id": current_user["_id"]})
        city = update_data.get("city", user.get("city"))
        state = update_data.get("state", user.get("state"))
        update_data["location"] = f"{city}, {state}"
    
    await db.users.update_one(
        {"_id": current_user["_id"]},
        {"$set": update_data}
    )
    
    return {"message": "Profile updated successfully"}

@api_router.post("/profile/upload-image")
async def upload_profile_image(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    try:
        # Upload to Cloudinary (or use local storage for demo)
        # For demo purposes, we'll just return a placeholder URL
        image_url = f"https://via.placeholder.com/400x600?text={current_user['firstName']}"
        
        # Update user's profile image
        await db.users.update_one(
            {"_id": current_user["_id"]},
            {"$set": {"profileImage": image_url}}
        )
        
        return {"imageUrl": image_url}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image upload failed: {str(e)}")

@api_router.post("/profiles/search")
async def search_profiles(
    filters: SearchFilters,
    current_user: dict = Depends(get_current_user)
):
    # Build query
    query = {"_id": {"$ne": current_user["_id"]}}  # Exclude current user
    
    if filters.ageFrom or filters.ageTo:
        age_filter = {}
        if filters.ageFrom:
            age_filter["$gte"] = filters.ageFrom
        if filters.ageTo:
            age_filter["$lte"] = filters.ageTo
        query["age"] = age_filter
    
    if filters.religion:
        query["religion"] = {"$regex": filters.religion, "$options": "i"}
    
    if filters.caste:
        query["caste"] = {"$regex": filters.caste, "$options": "i"}
    
    if filters.occupation:
        query["occupation"] = {"$regex": filters.occupation, "$options": "i"}
    
    if filters.education:
        query["education"] = {"$regex": filters.education, "$options": "i"}
    
    if filters.location:
        query["location"] = {"$regex": filters.location, "$options": "i"}
    
    if filters.maritalStatus:
        query["maritalStatus"] = filters.maritalStatus
    
    if filters.annualIncome:
        query["annualIncome"] = filters.annualIncome
    
    # Execute search
    profiles = await db.users.find(
        query,
        {
            "password": 0,  # Exclude password
            "email": 0 if not current_user["isPremium"] else 1,  # Hide email for non-premium
            "mobile": 0 if not current_user["isPremium"] else 1  # Hide mobile for non-premium
        }
    ).sort("lastActive", -1).skip(filters.skip).limit(filters.limit).to_list(filters.limit)
    
    # Format response
    result = []
    for profile in profiles:
        result.append({
            "id": profile["_id"],
            "firstName": profile["firstName"],
            "lastName": profile["lastName"],
            "age": profile.get("age"),
            "height": profile.get("height"),
            "religion": profile["religion"],
            "caste": profile.get("caste"),
            "occupation": profile["occupation"],
            "education": profile["education"],
            "location": profile.get("location"),
            "profileImage": profile.get("profileImage"),
            "isPremium": profile["isPremium"],
            "isVerified": profile["isVerified"],
            "aboutMe": profile.get("aboutMe"),
            "email": profile.get("email") if current_user["isPremium"] else None,
            "mobile": profile.get("mobile") if current_user["isPremium"] else None,
        })
    
    return {"profiles": result, "total": len(result)}

@api_router.post("/interests/send")
async def send_interest(
    interest: InterestAction,
    current_user: dict = Depends(get_current_user)
):
    # Check if interest already exists
    existing = await db.interests.find_one({
        "senderId": current_user["_id"],
        "receiverId": interest.targetUserId
    })
    
    if existing:
        raise HTTPException(status_code=400, detail="Interest already sent to this user")
    
    # Create interest record
    interest_doc = {
        "_id": str(uuid.uuid4()),
        "senderId": current_user["_id"],
        "receiverId": interest.targetUserId,
        "status": "sent",
        "sentAt": datetime.utcnow(),
        "senderName": f"{current_user['firstName']} {current_user['lastName']}",
        "senderImage": current_user.get("profileImage")
    }
    
    await db.interests.insert_one(interest_doc)
    
    # Update counters
    await db.users.update_one(
        {"_id": current_user["_id"]},
        {"$inc": {"interestsSent": 1}}
    )
    
    await db.users.update_one(
        {"_id": interest.targetUserId},
        {"$inc": {"interestsReceived": 1}}
    )
    
    return {"message": "Interest sent successfully"}

@api_router.get("/interests/received")
async def get_received_interests(current_user: dict = Depends(get_current_user)):
    interests = await db.interests.find(
        {"receiverId": current_user["_id"]}
    ).sort("sentAt", -1).to_list(100)
    
    return {"interests": interests}

@api_router.post("/interests/{interest_id}/respond")
async def respond_to_interest(
    interest_id: str,
    response: dict,
    current_user: dict = Depends(get_current_user)
):
    action = response.get("action")  # "accepted" or "declined"
    
    if action not in ["accepted", "declined"]:
        raise HTTPException(status_code=400, detail="Invalid action")
    
    # Update interest status
    await db.interests.update_one(
        {"_id": interest_id, "receiverId": current_user["_id"]},
        {"$set": {"status": action, "respondedAt": datetime.utcnow()}}
    )
    
    return {"message": f"Interest {action} successfully"}

@api_router.post("/payment/create-order")
async def create_payment_order(
    order_data: PaymentOrder,
    current_user: dict = Depends(get_current_user)
):
    try:
        # Create Razorpay order
        razorpay_order = razorpay_client.order.create({
            "amount": order_data.amount,
            "currency": order_data.currency,
            "payment_capture": 1
        })
        
        # Store order in database
        order_doc = {
            "_id": str(uuid.uuid4()),
            "userId": current_user["_id"],
            "razorpayOrderId": razorpay_order["id"],
            "amount": order_data.amount,
            "currency": order_data.currency,
            "planType": order_data.planType,
            "status": "created",
            "createdAt": datetime.utcnow()
        }
        
        await db.payment_orders.insert_one(order_doc)
        
        return {
            "orderId": razorpay_order["id"],
            "amount": razorpay_order["amount"],
            "currency": razorpay_order["currency"],
            "key": RAZORPAY_KEY_ID
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Payment order creation failed: {str(e)}")

@api_router.post("/payment/verify")
async def verify_payment(
    payment_data: dict,
    current_user: dict = Depends(get_current_user)
):
    try:
        # Verify payment with Razorpay
        razorpay_client.utility.verify_payment_signature({
            'razorpay_order_id': payment_data['razorpay_order_id'],
            'razorpay_payment_id': payment_data['razorpay_payment_id'],
            'razorpay_signature': payment_data['razorpay_signature']
        })
        
        # Update order status
        await db.payment_orders.update_one(
            {"razorpayOrderId": payment_data['razorpay_order_id']},
            {"$set": {
                "status": "completed",
                "razorpayPaymentId": payment_data['razorpay_payment_id'],
                "completedAt": datetime.utcnow()
            }}
        )
        
        # Make user premium
        premium_until = datetime.utcnow() + timedelta(days=30)  # 30 days premium
        await db.users.update_one(
            {"_id": current_user["_id"]},
            {"$set": {
                "isPremium": True,
                "premiumUntil": premium_until,
                "premiumActivatedAt": datetime.utcnow()
            }}
        )
        
        return {"message": "Payment verified and premium activated successfully"}
    
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Payment verification failed: {str(e)}")

@api_router.post("/premium/toggle")
async def toggle_premium(current_user: dict = Depends(get_current_user)):
    # For demo purposes, just toggle the premium status
    new_status = not current_user["isPremium"]
    
    await db.users.update_one(
        {"_id": current_user["_id"]},
        {"$set": {"isPremium": new_status}}
    )
    
    return {"isPremium": new_status, "message": f"Premium {'activated' if new_status else 'deactivated'} successfully"}

@api_router.get("/stats")
async def get_stats():
    total_users = await db.users.count_documents({})
    premium_users = await db.users.count_documents({"isPremium": True})
    total_interests = await db.interests.count_documents({})
    successful_matches = await db.interests.count_documents({"status": "accepted"})
    
    return {
        "totalUsers": total_users,
        "premiumUsers": premium_users,
        "totalInterests": total_interests,
        "successfulMatches": successful_matches
    }

@api_router.post("/messages/send")
async def send_message(
    message_data: MessageCreate,
    current_user: dict = Depends(get_current_user)
):
    if not current_user["isPremium"]:
        raise HTTPException(status_code=403, detail="Premium membership required for messaging")
    
    message_doc = {
        "_id": str(uuid.uuid4()),
        "senderId": current_user["_id"],
        "receiverId": message_data.receiverId,
        "content": message_data.content,
        "sentAt": datetime.utcnow(),
        "isRead": False
    }
    
    await db.messages.insert_one(message_doc)
    
    return {"message": "Message sent successfully"}

@api_router.get("/messages/{user_id}")
async def get_messages(
    user_id: str,
    current_user: dict = Depends(get_current_user)
):
    if not current_user["isPremium"]:
        raise HTTPException(status_code=403, detail="Premium membership required for messaging")
    
    messages = await db.messages.find({
        "$or": [
            {"senderId": current_user["_id"], "receiverId": user_id},
            {"senderId": user_id, "receiverId": current_user["_id"]}
        ]
    }).sort("sentAt", 1).to_list(1000)
    
    return {"messages": messages}

# Success Stories endpoints (for admin/content management)
@api_router.get("/success-stories")
async def get_success_stories():
    stories = await db.success_stories.find({}).to_list(100)
    if not stories:
        # Return default stories if none in database
        default_stories = [
            {
                "_id": "1",
                "names": "Rahul & Priya",
                "location": "Mumbai",
                "story": "We met through BharatMatrimony in 2023 and instantly connected over our shared love for travel and books. Today, we're happily married and grateful to have found our soulmate through this platform.",
                "weddingDate": "February 2024",
                "image": "https://images.unsplash.com/photo-1532224589403-0e70ee166b49"
            },
            {
                "_id": "2",
                "names": "Anjali & Vikram",
                "location": "Delhi",
                "story": "After years of unsuccessful matches, we both had given up hope. But BharatMatrimony brought us together at the perfect time. Our families love each other, and we couldn't be happier!",
                "weddingDate": "March 2024",
                "image": "https://images.unsplash.com/photo-1719857646787-38c9c5f79312"
            }
        ]
        return {"stories": default_stories}
    
    return {"stories": stories}

# Root endpoint
@api_router.get("/")
async def root():
    return {"message": "BharatMatrimony API is running!", "version": "1.0.0"}

# Include router
app.include_router(api_router)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()