from fastapi import FastAPI, APIRouter, HTTPException, Query, Depends, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import hashlib
import json
import jwt
import bcrypt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI(title="Barnsley Window Admin API")
api_router = APIRouter(prefix="/api")

JWT_SECRET = os.environ.get('JWT_SECRET', 'barnsley-window-secret-key-2026')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

security = HTTPBearer(auto_error=False)

SUPPORTED_LANGUAGES = {
    'en': 'English', 'pl': 'Polski', 'de': 'Deutsch',
    'es': 'Espanol', 'ru': 'Russkiy', 'uk': 'Ukrainska', 'fr': 'Francais'
}
DEFAULT_LANGUAGE = 'en'

# ================== MODELS ==================

class AuthRegister(BaseModel):
    name: str
    email: str
    password: str
    phone: str = ""

class AuthLogin(BaseModel):
    email: str
    password: str

class ProductCreate(BaseModel):
    name: str
    slug: str = ""
    category: str = "windows"
    subcategory: str = ""
    price: float = 0
    salePrice: Optional[float] = None
    description: str = ""
    features: List[str] = []
    specs: Dict[str, str] = {}
    materials: List[str] = []
    colors: List[str] = []
    sizes: List[str] = []
    images: List[str] = []
    inStock: bool = True
    stockCount: int = 0
    badge: Optional[str] = None
    type: str = ""
    translations: Optional[Dict[str, Dict[str, str]]] = None

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    category: Optional[str] = None
    subcategory: Optional[str] = None
    price: Optional[float] = None
    salePrice: Optional[float] = None
    description: Optional[str] = None
    features: Optional[List[str]] = None
    specs: Optional[Dict[str, str]] = None
    materials: Optional[List[str]] = None
    colors: Optional[List[str]] = None
    sizes: Optional[List[str]] = None
    images: Optional[List[str]] = None
    inStock: Optional[bool] = None
    stockCount: Optional[int] = None
    badge: Optional[str] = None
    type: Optional[str] = None
    translations: Optional[Dict[str, Dict[str, str]]] = None

class CategoryCreate(BaseModel):
    name: str
    slug: str
    parent_id: Optional[str] = None
    description: str = ""
    image: str = ""
    is_active: bool = True

class OrderStatusUpdate(BaseModel):
    status: str
    tracking_number: Optional[str] = None
    notes: Optional[str] = None

class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    role: Optional[str] = None
    status: Optional[str] = None

class PromoCodeCreate(BaseModel):
    code: str
    discount: float
    type: str
    minOrder: float = 0
    maxUses: int = 100
    expiresAt: str
    is_active: bool = True

class BannerCreate(BaseModel):
    title: str
    subtitle: str = ""
    image: str = ""
    link: str = ""
    position: str = "homepage"
    is_active: bool = True
    start_date: Optional[str] = None
    end_date: Optional[str] = None

class PageContentUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None

class SiteSettings(BaseModel):
    store_name: str = "Barnsley Window"
    store_email: str = "info@barnsleywindow.co.uk"
    store_phone: str = "01226 234 567"
    currency: str = "GBP"
    vat_rate: float = 20.0
    free_shipping_threshold: float = 1000
    standard_shipping: float = 49
    express_shipping: float = 99

class TranslationRequest(BaseModel):
    text: str
    target_lang: str
    source_lang: str = 'en'
    context: str = 'general'

class BatchTranslationRequest(BaseModel):
    texts: List[str]
    target_lang: str
    source_lang: str = 'en'
    context: str = 'general'

# ================== AUTH HELPERS ==================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, role: str) -> str:
    payload = {
        "sub": user_id,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS),
        "iat": datetime.now(timezone.utc)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if not credentials:
        raise HTTPException(status_code=401, detail="Not authenticated")
    payload = decode_token(credentials.credentials)
    user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

async def get_admin_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if not credentials:
        raise HTTPException(status_code=401, detail="Not authenticated")
    payload = decode_token(credentials.credentials)
    if payload.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

# ================== HELPER FUNCTIONS ==================

def get_translation_cache_key(text: str, target_lang: str, source_lang: str) -> str:
    content = f"{source_lang}:{target_lang}:{text}"
    return hashlib.md5(content.encode()).hexdigest()

async def get_cached_translation(text: str, target_lang: str, source_lang: str) -> Optional[str]:
    cache_key = get_translation_cache_key(text, target_lang, source_lang)
    cached = await db.translations_cache.find_one({"cache_key": cache_key}, {"_id": 0})
    return cached.get("translated_text") if cached else None

async def cache_translation(text: str, translated: str, target_lang: str, source_lang: str):
    cache_key = get_translation_cache_key(text, target_lang, source_lang)
    await db.translations_cache.update_one(
        {"cache_key": cache_key},
        {"$set": {"cache_key": cache_key, "source_text": text, "translated_text": translated,
                  "source_lang": source_lang, "target_lang": target_lang,
                  "updated_at": datetime.now(timezone.utc).isoformat()}},
        upsert=True
    )

async def translate_with_gpt(text: str, target_lang: str, source_lang: str, context: str) -> str:
    import asyncio
    from emergentintegrations.llm.chat import LlmChat, UserMessage
    api_key = os.environ.get('EMERGENT_LLM_KEY')
    if not api_key:
        logging.warning("EMERGENT_LLM_KEY not configured, returning original text")
        return text
    lang_names = {'en': 'English', 'pl': 'Polish', 'de': 'German', 'es': 'Spanish',
                  'ru': 'Russian', 'uk': 'Ukrainian', 'fr': 'French'}
    try:
        chat = LlmChat(
            api_key=api_key,
            session_id=f"translate-{uuid.uuid4()}",
            system_message=f"""You are a professional translator. Translate from {lang_names.get(source_lang, source_lang)} to {lang_names.get(target_lang, target_lang)}.
Context: {context}. Keep brand names unchanged. Return ONLY the translated text."""
        ).with_model("openai", "gpt-4o-mini")
        response = await asyncio.wait_for(chat.send_message(UserMessage(text=text)), timeout=15.0)
        return response.strip()
    except asyncio.TimeoutError:
        logging.warning(f"Translation timeout for text: {text[:50]}...")
        return text
    except Exception as e:
        logging.error(f"Translation error: {e}")
        return text

async def log_admin_action(admin_id: str, action: str, resource: str, resource_id: str, details: dict = {}):
    await db.admin_logs.insert_one({
        "id": str(uuid.uuid4()),
        "admin_id": admin_id,
        "action": action,
        "resource": resource,
        "resource_id": resource_id,
        "details": details,
        "timestamp": datetime.now(timezone.utc).isoformat()
    })

# ================== SEED DATA ==================

async def seed_database():
    """Seed initial data if database is empty."""
    # Seed admin user
    admin = await db.users.find_one({"email": "admin@barnsleywindow.co.uk"})
    if not admin:
        await db.users.insert_one({
            "id": "admin-001",
            "email": "admin@barnsleywindow.co.uk",
            "password": hash_password("admin123"),
            "name": "Admin",
            "phone": "01226 234567",
            "role": "admin",
            "status": "active",
            "joinDate": "2025-01-01",
            "orderCount": 0,
            "totalSpent": 0,
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        logging.info("Admin user seeded")

    # Seed sample users
    users_count = await db.users.count_documents({"role": "customer"})
    if users_count == 0:
        sample_users = [
            {"id": "u1", "email": "james@example.com", "password": hash_password("password123"), "name": "James Wilson", "phone": "07700 900001", "role": "customer", "status": "active", "joinDate": "2025-03-15", "orderCount": 5, "totalSpent": 4250},
            {"id": "u2", "email": "sarah@example.com", "password": hash_password("password123"), "name": "Sarah Thompson", "phone": "07700 900002", "role": "customer", "status": "active", "joinDate": "2025-05-22", "orderCount": 3, "totalSpent": 2890},
            {"id": "u3", "email": "michael@example.com", "password": hash_password("password123"), "name": "Michael Brown", "phone": "07700 900003", "role": "manager", "status": "active", "joinDate": "2025-01-10", "orderCount": 8, "totalSpent": 7650},
            {"id": "u4", "email": "emma@example.com", "password": hash_password("password123"), "name": "Emma Davis", "phone": "07700 900004", "role": "customer", "status": "active", "joinDate": "2025-08-01", "orderCount": 1, "totalSpent": 450},
            {"id": "u5", "email": "robert@example.com", "password": hash_password("password123"), "name": "Robert Taylor", "phone": "07700 900005", "role": "customer", "status": "blocked", "joinDate": "2025-06-18", "orderCount": 0, "totalSpent": 0},
        ]
        for u in sample_users:
            u["created_at"] = datetime.now(timezone.utc).isoformat()
        await db.users.insert_many(sample_users)
        logging.info("Sample users seeded")

    # Seed products
    products_count = await db.products.count_documents({})
    if products_count == 0:
        products = [
            {"id": "w1", "name": "Premium Casement Window", "slug": "premium-casement-window", "category": "windows", "subcategory": "Casement", "price": 450, "salePrice": 389, "description": "Our premium casement windows combine elegant design with outstanding thermal performance.", "features": ["Triple glazing", "Multi-point locking", "A+ energy rating"], "materials": ["uPVC", "Aluminium", "Timber"], "colors": ["White", "Anthracite Grey", "Black"], "sizes": ["600x900mm", "900x1200mm", "1200x1500mm"], "images": ["https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&h=600&fit=crop"], "inStock": True, "stockCount": 45, "rating": 4.8, "reviewCount": 127, "badge": "Best Seller", "type": "Casement"},
            {"id": "w2", "name": "Sliding Sash Window", "slug": "sliding-sash-window", "category": "windows", "subcategory": "Sash", "price": 580, "description": "Classic sliding sash windows with a modern twist.", "features": ["Tilt-in cleaning", "Smooth sliding", "Period style"], "materials": ["uPVC", "Timber"], "colors": ["White", "Cream", "Oak Effect"], "sizes": ["600x1050mm", "900x1350mm"], "images": ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&h=600&fit=crop"], "inStock": True, "stockCount": 32, "rating": 4.6, "reviewCount": 89, "type": "Sash"},
            {"id": "w3", "name": "Bay Window System", "slug": "bay-window-system", "category": "windows", "subcategory": "Bay", "price": 1250, "salePrice": 1099, "description": "Transform your living space with our stunning bay window systems.", "features": ["3 or 5 panel options", "Maximum light", "Energy efficient"], "materials": ["uPVC", "Aluminium"], "colors": ["White", "Anthracite Grey", "Black"], "sizes": ["2400x1200mm", "3000x1200mm"], "images": ["https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=600&h=600&fit=crop"], "inStock": True, "stockCount": 12, "rating": 4.9, "reviewCount": 56, "badge": "Premium", "type": "Bay"},
            {"id": "w4", "name": "Tilt & Turn Window", "slug": "tilt-turn-window", "category": "windows", "subcategory": "Tilt & Turn", "price": 520, "description": "Versatile tilt and turn windows offering two opening modes.", "features": ["Dual opening modes", "Easy cleaning", "Child safety"], "materials": ["uPVC", "Aluminium"], "colors": ["White", "Anthracite Grey", "Black"], "sizes": ["600x900mm", "900x1200mm"], "images": ["https://images.unsplash.com/photo-1600607687644-c7171b42498f?w=600&h=600&fit=crop"], "inStock": True, "stockCount": 28, "rating": 4.7, "reviewCount": 73, "type": "Tilt & Turn"},
            {"id": "d1", "name": "Contemporary Composite Door", "slug": "contemporary-composite-door", "category": "doors", "subcategory": "Composite", "price": 1200, "salePrice": 999, "description": "Make a statement with our contemporary composite front doors.", "features": ["Solid timber core", "Multi-point locking", "Weatherproof"], "materials": ["Composite", "GRP"], "colors": ["Anthracite Grey", "Black", "Red", "Blue"], "sizes": ["900x2100mm", "1000x2100mm"], "images": ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&h=600&fit=crop"], "inStock": True, "stockCount": 25, "rating": 4.9, "reviewCount": 156, "badge": "Best Seller", "type": "Composite"},
            {"id": "d2", "name": "Aluminium Bi-Fold Door", "slug": "aluminium-bifold-door", "category": "doors", "subcategory": "Bi-Fold", "price": 3500, "salePrice": 2999, "description": "Open up your living space with our stunning aluminium bi-fold doors.", "features": ["Slim sightlines", "Smooth folding", "Multi-point locking"], "materials": ["Aluminium"], "colors": ["Anthracite Grey", "Black", "White"], "sizes": ["1800x2100mm", "2400x2100mm", "3000x2100mm"], "images": ["https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&h=600&fit=crop"], "inStock": True, "stockCount": 8, "rating": 4.8, "reviewCount": 92, "badge": "Premium", "type": "Bi-Fold"},
            {"id": "d3", "name": "Sliding Patio Door", "slug": "sliding-patio-door", "category": "doors", "subcategory": "Patio", "price": 1800, "description": "Classic sliding patio doors with modern performance.", "features": ["Large glass panels", "Smooth sliding", "Low threshold"], "materials": ["uPVC", "Aluminium"], "colors": ["White", "Anthracite Grey", "Black"], "sizes": ["1800x2100mm", "2400x2100mm"], "images": ["https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=600&h=600&fit=crop"], "inStock": True, "stockCount": 15, "rating": 4.6, "reviewCount": 67, "type": "Patio"},
            {"id": "d4", "name": "French Door Set", "slug": "french-door-set", "category": "doors", "subcategory": "French", "price": 1400, "description": "Elegant French doors that bring a touch of continental style.", "features": ["Double opening", "Georgian bar options", "Multi-point locking"], "materials": ["uPVC", "Aluminium", "Timber"], "colors": ["White", "Anthracite Grey", "Black"], "sizes": ["1200x2100mm", "1500x2100mm"], "images": ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&h=600&fit=crop"], "inStock": True, "stockCount": 20, "rating": 4.7, "reviewCount": 83, "type": "French"},
        ]
        for p in products:
            p["created_at"] = datetime.now(timezone.utc).isoformat()
            p["updated_at"] = datetime.now(timezone.utc).isoformat()
        await db.products.insert_many(products)
        logging.info("Products seeded")

    # Seed orders
    orders_count = await db.orders.count_documents({})
    if orders_count == 0:
        orders = [
            {"id": "ORD-2026-001", "userId": "u1", "userName": "James Thompson", "items": [{"product": {"id": "w1", "name": "Premium Casement Window", "price": 450, "salePrice": 389}, "quantity": 3}], "status": "delivered", "total": 1478, "subtotal": 1167, "delivery": 0, "discount": 0, "paymentMethod": "Visa ****4242", "paymentStatus": "paid", "shippingAddress": {"line1": "42 Oak Lane", "city": "Barnsley", "postcode": "S70 2QW"}, "trackingNumber": "BW-TRK-98234", "createdAt": "2026-01-15T10:30:00Z", "updatedAt": "2026-01-22T14:00:00Z"},
            {"id": "ORD-2026-002", "userId": "u2", "userName": "Sarah Mitchell", "items": [{"product": {"id": "d2", "name": "Aluminium Bi-Fold Door", "price": 3500, "salePrice": 2999}, "quantity": 1}], "status": "shipped", "total": 3248, "subtotal": 2999, "delivery": 249, "discount": 0, "paymentMethod": "PayPal", "paymentStatus": "paid", "shippingAddress": {"line1": "15 Maple Street", "city": "Sheffield", "postcode": "S1 4GH"}, "trackingNumber": "BW-TRK-98235", "createdAt": "2026-02-03T09:15:00Z", "updatedAt": "2026-02-10T11:30:00Z"},
            {"id": "ORD-2026-003", "userId": "u3", "userName": "David King", "items": [{"product": {"id": "d1", "name": "Contemporary Composite Door", "price": 1200, "salePrice": 999}, "quantity": 1}], "status": "processing", "total": 999, "subtotal": 999, "delivery": 0, "discount": 0, "paymentMethod": "Stripe", "paymentStatus": "paid", "shippingAddress": {"line1": "8 Church Road", "city": "Doncaster", "postcode": "DN1 3AA"}, "createdAt": "2026-03-01T14:45:00Z", "updatedAt": "2026-03-05T09:00:00Z"},
            {"id": "ORD-2026-004", "userId": "u4", "userName": "Emma Watson", "items": [{"product": {"id": "w3", "name": "Bay Window System", "price": 1250, "salePrice": 1099}, "quantity": 2}], "status": "pending", "total": 2450, "subtotal": 2198, "delivery": 252, "discount": 0, "paymentMethod": "Apple Pay", "paymentStatus": "pending", "shippingAddress": {"line1": "22 Rose Lane", "city": "Rotherham", "postcode": "S60 1AB"}, "createdAt": "2026-03-10T16:20:00Z", "updatedAt": "2026-03-10T16:20:00Z"},
            {"id": "ORD-2026-005", "userId": "u1", "userName": "Robert Harris", "items": [{"product": {"id": "w2", "name": "Sliding Sash Window", "price": 580}, "quantity": 2}], "status": "confirmed", "total": 1209, "subtotal": 1160, "delivery": 49, "discount": 0, "paymentMethod": "Visa ****1234", "paymentStatus": "paid", "shippingAddress": {"line1": "5 High Street", "city": "Barnsley", "postcode": "S70 1AB"}, "createdAt": "2026-03-12T11:00:00Z", "updatedAt": "2026-03-13T09:00:00Z"},
        ]
        await db.orders.insert_many(orders)
        logging.info("Orders seeded")

    # Seed categories
    cat_count = await db.categories.count_documents({})
    if cat_count == 0:
        categories = [
            {"id": "cat-1", "name": "Windows", "slug": "windows", "description": "All window products", "is_active": True, "created_at": datetime.now(timezone.utc).isoformat()},
            {"id": "cat-2", "name": "Doors", "slug": "doors", "description": "All door products", "is_active": True, "created_at": datetime.now(timezone.utc).isoformat()},
            {"id": "cat-3", "name": "Accessories", "slug": "accessories", "description": "Window and door accessories", "is_active": True, "created_at": datetime.now(timezone.utc).isoformat()},
        ]
        await db.categories.insert_many(categories)
        logging.info("Categories seeded")

    # Seed promo codes
    promo_count = await db.promo_codes.count_documents({})
    if promo_count == 0:
        promos = [
            {"id": "p1", "code": "WELCOME10", "discount": 10, "type": "percentage", "minOrder": 200, "maxUses": 1000, "usedCount": 342, "is_active": True, "expiresAt": "2026-06-30", "created_at": datetime.now(timezone.utc).isoformat()},
            {"id": "p2", "code": "SPRING25", "discount": 25, "type": "percentage", "minOrder": 500, "maxUses": 500, "usedCount": 89, "is_active": True, "expiresAt": "2026-04-30", "created_at": datetime.now(timezone.utc).isoformat()},
            {"id": "p3", "code": "SAVE50", "discount": 50, "type": "fixed", "minOrder": 300, "maxUses": 200, "usedCount": 156, "is_active": True, "expiresAt": "2026-05-15", "created_at": datetime.now(timezone.utc).isoformat()},
        ]
        await db.promo_codes.insert_many(promos)
        logging.info("Promo codes seeded")

    # Seed banners
    banner_count = await db.banners.count_documents({})
    if banner_count == 0:
        banners = [
            {"id": "b1", "title": "Spring Sale", "subtitle": "Up to 25% off all windows", "image": "", "link": "/windows", "position": "Homepage Hero", "is_active": True, "created_at": datetime.now(timezone.utc).isoformat()},
            {"id": "b2", "title": "Free Delivery", "subtitle": "On orders over 1000", "image": "", "link": "", "position": "Homepage Bar", "is_active": True, "created_at": datetime.now(timezone.utc).isoformat()},
            {"id": "b3", "title": "New Collection", "subtitle": "Discover our latest doors", "image": "", "link": "/doors", "position": "Category Page", "is_active": False, "created_at": datetime.now(timezone.utc).isoformat()},
        ]
        await db.banners.insert_many(banners)
        logging.info("Banners seeded")

    # Seed reviews
    review_count = await db.reviews.count_documents({})
    if review_count == 0:
        reviews = [
            {"id": "r1", "productId": "w1", "productName": "Premium Casement Window", "userName": "James T.", "rating": 5, "comment": "Excellent quality windows.", "status": "approved", "created_at": "2025-12-15"},
            {"id": "r2", "productId": "d1", "productName": "Contemporary Composite Door", "userName": "Emma W.", "rating": 5, "comment": "Our new composite door is stunning.", "status": "approved", "created_at": "2026-01-10"},
            {"id": "r3", "productId": "w2", "productName": "Sliding Sash Window", "userName": "David K.", "rating": 4, "comment": "Good quality, smooth operation.", "status": "pending", "created_at": "2026-03-05"},
        ]
        await db.reviews.insert_many(reviews)
        logging.info("Reviews seeded")

    # Seed pages
    page_count = await db.pages.count_documents({})
    if page_count == 0:
        pages = [
            {"slug": "home", "title": "Home Page", "content": "", "meta_title": "Barnsley Window - Premium Windows & Doors", "meta_description": "Premium windows and doors for homes across South Yorkshire.", "updated_at": "2026-03-10"},
            {"slug": "about", "title": "About Us", "content": "", "meta_title": "About Barnsley Window", "meta_description": "Learn about our company.", "updated_at": "2026-02-15"},
            {"slug": "contact", "title": "Contact", "content": "", "meta_title": "Contact Us", "meta_description": "Get in touch.", "updated_at": "2026-02-15"},
            {"slug": "privacy", "title": "Privacy Policy", "content": "", "updated_at": "2026-01-01"},
            {"slug": "terms", "title": "Terms & Conditions", "content": "", "updated_at": "2026-01-01"},
        ]
        await db.pages.insert_many(pages)
        logging.info("Pages seeded")

    # Seed admin logs
    logs_count = await db.admin_logs.count_documents({})
    if logs_count == 0:
        logs = [
            {"id": str(uuid.uuid4()), "admin_id": "admin-001", "action": "update", "resource": "product", "resource_id": "w1", "details": {}, "timestamp": "2026-03-17T14:30:00Z"},
            {"id": str(uuid.uuid4()), "admin_id": "admin-001", "action": "create", "resource": "promo_code", "resource_id": "p1", "details": {}, "timestamp": "2026-03-17T12:15:00Z"},
            {"id": str(uuid.uuid4()), "admin_id": "admin-001", "action": "update_status", "resource": "order", "resource_id": "ORD-2026-001", "details": {}, "timestamp": "2026-03-16T16:45:00Z"},
        ]
        await db.admin_logs.insert_many(logs)

# ================== AUTH ROUTES ==================

@api_router.post("/auth/register")
async def register(data: AuthRegister):
    existing = await db.users.find_one({"email": data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    user_id = str(uuid.uuid4())
    user_doc = {
        "id": user_id,
        "email": data.email,
        "password": hash_password(data.password),
        "name": data.name,
        "phone": data.phone,
        "role": "customer",
        "status": "active",
        "joinDate": datetime.now(timezone.utc).strftime("%Y-%m-%d"),
        "orderCount": 0,
        "totalSpent": 0,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user_doc)

    token = create_token(user_id, "customer")
    return {
        "token": token,
        "user": {
            "id": user_id,
            "email": data.email,
            "name": data.name,
            "phone": data.phone,
            "role": "customer",
            "status": "active"
        }
    }

@api_router.post("/auth/login")
async def login(data: AuthLogin):
    user = await db.users.find_one({"email": data.email})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if not verify_password(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    if user.get("status") == "blocked":
        raise HTTPException(status_code=403, detail="Account is blocked")

    token = create_token(user["id"], user["role"])
    return {
        "token": token,
        "user": {
            "id": user["id"],
            "email": user["email"],
            "name": user["name"],
            "phone": user.get("phone", ""),
            "role": user["role"],
            "status": user.get("status", "active"),
            "joinDate": user.get("joinDate", ""),
            "orderCount": user.get("orderCount", 0),
            "totalSpent": user.get("totalSpent", 0)
        }
    }

@api_router.get("/auth/me")
async def get_me(user=Depends(get_current_user)):
    return {"user": user}

# ================== BASIC ROUTES ==================

@api_router.get("/")
async def root():
    return {"message": "Barnsley Window API - Admin Panel Enabled"}

@api_router.get("/languages")
async def get_languages():
    languages = []
    for code, name in SUPPORTED_LANGUAGES.items():
        native_names = {'en': 'English', 'pl': 'Polski', 'de': 'Deutsch',
                        'es': 'Espanol', 'ru': 'Russkiy', 'uk': 'Ukrainska', 'fr': 'Francais'}
        lang_config = await db.language_config.find_one({"code": code}, {"_id": 0})
        is_active = lang_config.get("is_active", True) if lang_config else True
        languages.append({"code": code, "name": name, "native_name": native_names.get(code, name), "is_active": is_active})
    return {"languages": languages, "default": DEFAULT_LANGUAGE}

# Public products endpoint for store
@api_router.get("/products")
async def get_public_products(category: Optional[str] = None, search: Optional[str] = None):
    query = {"inStock": True}
    if category:
        query["category"] = category
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}}
        ]
    products = await db.products.find(query, {"_id": 0}).to_list(100)
    return {"products": products}

@api_router.get("/products/{product_id}")
async def get_single_product(product_id: str):
    """Get a single product by ID or slug"""
    product = await db.products.find_one(
        {"$or": [{"id": product_id}, {"slug": product_id}]}, 
        {"_id": 0}
    )
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"product": product}

# ================== CURRENCY ROUTES ==================

@api_router.get("/exchange-rates")
async def get_exchange_rates():
    """Get exchange rates (base: GBP)"""
    # Default rates - in production, these could be fetched from an external API
    rates = {
        "GBP": 1,
        "EUR": 1.17,
        "USD": 1.27,
        "PLN": 5.05,
        "UAH": 47.5,
        "RUB": 115,
    }
    return {"base": "GBP", "rates": rates}

# ================== TRANSLATION ROUTES ==================

@api_router.post("/translate")
async def translate_text(request: TranslationRequest):
    if request.target_lang not in SUPPORTED_LANGUAGES:
        raise HTTPException(status_code=400, detail=f"Unsupported language: {request.target_lang}")
    if request.target_lang == request.source_lang:
        return {"original": request.text, "translated": request.text, "target_lang": request.target_lang, "cached": True}
    cached = await get_cached_translation(request.text, request.target_lang, request.source_lang)
    if cached:
        return {"original": request.text, "translated": cached, "target_lang": request.target_lang, "cached": True}
    translated = await translate_with_gpt(request.text, request.target_lang, request.source_lang, request.context)
    await cache_translation(request.text, translated, request.target_lang, request.source_lang)
    return {"original": request.text, "translated": translated, "target_lang": request.target_lang, "cached": False}

@api_router.post("/translate/batch")
async def translate_batch(request: BatchTranslationRequest):
    if request.target_lang not in SUPPORTED_LANGUAGES:
        raise HTTPException(status_code=400, detail=f"Unsupported language: {request.target_lang}")
    translations = {}
    cached_count = 0
    texts_to_translate = []
    for text in request.texts:
        if request.target_lang == request.source_lang:
            translations[text] = text
            cached_count += 1
        else:
            cached = await get_cached_translation(text, request.target_lang, request.source_lang)
            if cached:
                translations[text] = cached
                cached_count += 1
            else:
                texts_to_translate.append(text)
    if texts_to_translate:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        if api_key:
            lang_names = {'en': 'English', 'pl': 'Polish', 'de': 'German', 'es': 'Spanish',
                          'ru': 'Russian', 'uk': 'Ukrainian', 'fr': 'French'}
            texts_json = json.dumps(texts_to_translate, ensure_ascii=False)
            chat = LlmChat(
                api_key=api_key,
                session_id=f"batch-translate-{uuid.uuid4()}",
                system_message=f"""Translate from {lang_names.get(request.source_lang)} to {lang_names.get(request.target_lang)}.
Return JSON array with translations in same order. Keep brand names unchanged."""
            ).with_model("openai", "gpt-4o")
            try:
                response = await chat.send_message(UserMessage(text=texts_json))
                translated_list = json.loads(response)
                for i, text in enumerate(texts_to_translate):
                    if i < len(translated_list):
                        translations[text] = translated_list[i]
                        await cache_translation(text, translated_list[i], request.target_lang, request.source_lang)
            except:
                for text in texts_to_translate:
                    translations[text] = text
    return {"translations": translations, "target_lang": request.target_lang, "cached_count": cached_count}

# ================== ADMIN: PRODUCT MANAGEMENT ==================

@api_router.get("/admin/products")
async def get_all_products(
    category: Optional[str] = None,
    search: Optional[str] = None,
    page: int = 1,
    limit: int = 20,
    admin=Depends(get_admin_user)
):
    query = {}
    if category:
        query["category"] = category
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}}
        ]
    total = await db.products.count_documents(query)
    skip = (page - 1) * limit
    products = await db.products.find(query, {"_id": 0}).skip(skip).limit(limit).to_list(limit)
    return {"products": products, "total": total, "page": page, "pages": (total + limit - 1) // limit if total > 0 else 1}

@api_router.post("/admin/products")
async def create_product(product: ProductCreate, admin=Depends(get_admin_user)):
    product_dict = product.model_dump()
    product_dict["id"] = str(uuid.uuid4())
    if not product_dict["slug"]:
        product_dict["slug"] = product_dict["name"].lower().replace(" ", "-")
    product_dict["created_at"] = datetime.now(timezone.utc).isoformat()
    product_dict["updated_at"] = datetime.now(timezone.utc).isoformat()
    product_dict["rating"] = 0
    product_dict["reviewCount"] = 0
    await db.products.insert_one(product_dict)
    await log_admin_action(admin["id"], "create", "product", product_dict["id"], {"name": product.name})
    result = {k: v for k, v in product_dict.items() if k != "_id"}
    return {"success": True, "product": result}

@api_router.put("/admin/products/{product_id}")
async def update_product(product_id: str, product: ProductUpdate, admin=Depends(get_admin_user)):
    update_data = {k: v for k, v in product.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.products.update_one({"id": product_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    await log_admin_action(admin["id"], "update", "product", product_id, update_data)
    return {"success": True}

@api_router.delete("/admin/products/{product_id}")
async def delete_product(product_id: str, admin=Depends(get_admin_user)):
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    await log_admin_action(admin["id"], "delete", "product", product_id, {})
    return {"success": True}

@api_router.post("/admin/products/bulk-delete")
async def bulk_delete_products(product_ids: List[str], admin=Depends(get_admin_user)):
    result = await db.products.delete_many({"id": {"$in": product_ids}})
    await log_admin_action(admin["id"], "bulk_delete", "products", ",".join(product_ids), {})
    return {"success": True, "deleted_count": result.deleted_count}

class ProductTranslateRequest(BaseModel):
    name: str
    target_languages: List[str]

class ProductTranslateAllRequest(BaseModel):
    name: str = ""
    description: str = ""
    badge: str = ""
    type: str = ""
    features: List[str] = []
    target_languages: List[str]

@api_router.post("/admin/products/translate-name")
async def translate_product_name(request: ProductTranslateRequest, admin=Depends(get_admin_user)):
    """Translate product name to selected languages"""
    translations = {}
    
    for lang in request.target_languages:
        if lang not in SUPPORTED_LANGUAGES or lang == 'en':
            continue
        
        # Check cache first
        cached = await get_cached_translation(request.name, lang, 'en')
        if cached:
            translations[lang] = {"name": cached}
        else:
            try:
                translated = await translate_with_gpt(request.name, lang, 'en', 'product name')
                await cache_translation(request.name, translated, lang, 'en')
                translations[lang] = {"name": translated}
            except Exception as e:
                logging.error(f"Translation error for {lang}: {e}")
                translations[lang] = {"name": request.name}
    
    return {"translations": translations}

@api_router.post("/admin/products/translate-all")
async def translate_product_all(request: ProductTranslateAllRequest, admin=Depends(get_admin_user)):
    """Translate all product content to selected languages"""
    translations = {}
    
    for lang in request.target_languages:
        if lang not in SUPPORTED_LANGUAGES or lang == 'en':
            continue
        
        lang_translation = {}
        
        # Translate name
        if request.name:
            cached = await get_cached_translation(request.name, lang, 'en')
            if cached:
                lang_translation["name"] = cached
            else:
                try:
                    translated = await translate_with_gpt(request.name, lang, 'en', 'product name for windows/doors store')
                    await cache_translation(request.name, translated, lang, 'en')
                    lang_translation["name"] = translated
                except Exception as e:
                    logging.error(f"Translation error for name {lang}: {e}")
                    lang_translation["name"] = request.name
        
        # Translate description
        if request.description:
            cached = await get_cached_translation(request.description, lang, 'en')
            if cached:
                lang_translation["description"] = cached
            else:
                try:
                    translated = await translate_with_gpt(request.description, lang, 'en', 'product description for windows/doors store')
                    await cache_translation(request.description, translated, lang, 'en')
                    lang_translation["description"] = translated
                except Exception as e:
                    logging.error(f"Translation error for description {lang}: {e}")
                    lang_translation["description"] = request.description
        
        # Translate badge
        if request.badge:
            cached = await get_cached_translation(request.badge, lang, 'en')
            if cached:
                lang_translation["badge"] = cached
            else:
                try:
                    translated = await translate_with_gpt(request.badge, lang, 'en', 'product badge/label')
                    await cache_translation(request.badge, translated, lang, 'en')
                    lang_translation["badge"] = translated
                except Exception as e:
                    lang_translation["badge"] = request.badge
        
        # Translate type
        if request.type:
            cached = await get_cached_translation(request.type, lang, 'en')
            if cached:
                lang_translation["type"] = cached
            else:
                try:
                    translated = await translate_with_gpt(request.type, lang, 'en', 'window/door type')
                    await cache_translation(request.type, translated, lang, 'en')
                    lang_translation["type"] = translated
                except Exception as e:
                    lang_translation["type"] = request.type
        
        # Translate features
        if request.features:
            translated_features = []
            for feature in request.features:
                cached = await get_cached_translation(feature, lang, 'en')
                if cached:
                    translated_features.append(cached)
                else:
                    try:
                        translated = await translate_with_gpt(feature, lang, 'en', 'product feature')
                        await cache_translation(feature, translated, lang, 'en')
                        translated_features.append(translated)
                    except Exception as e:
                        translated_features.append(feature)
            lang_translation["features"] = translated_features
        
        translations[lang] = lang_translation
    
    return {"translations": translations}

# ================== ADMIN: CATEGORY MANAGEMENT ==================

@api_router.get("/admin/categories")
async def get_categories(admin=Depends(get_admin_user)):
    categories = await db.categories.find({}, {"_id": 0}).to_list(100)
    return {"categories": categories}

@api_router.post("/admin/categories")
async def create_category(category: CategoryCreate, admin=Depends(get_admin_user)):
    category_dict = category.model_dump()
    category_dict["id"] = str(uuid.uuid4())
    category_dict["created_at"] = datetime.now(timezone.utc).isoformat()
    await db.categories.insert_one(category_dict)
    return {"success": True, "category": {k: v for k, v in category_dict.items() if k != "_id"}}

@api_router.put("/admin/categories/{category_id}")
async def update_category(category_id: str, category: CategoryCreate, admin=Depends(get_admin_user)):
    update_data = category.model_dump()
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.categories.update_one({"id": category_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    return {"success": True}

@api_router.delete("/admin/categories/{category_id}")
async def delete_category(category_id: str, admin=Depends(get_admin_user)):
    result = await db.categories.delete_one({"id": category_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    return {"success": True}

# ================== ADMIN: ORDER MANAGEMENT ==================

@api_router.get("/admin/orders")
async def get_all_orders(
    status: Optional[str] = None,
    page: int = 1,
    limit: int = 20,
    admin=Depends(get_admin_user)
):
    query = {}
    if status:
        query["status"] = status
    total = await db.orders.count_documents(query)
    skip = (page - 1) * limit
    orders = await db.orders.find(query, {"_id": 0}).sort("createdAt", -1).skip(skip).limit(limit).to_list(limit)
    return {"orders": orders, "total": total, "page": page, "pages": (total + limit - 1) // limit if total > 0 else 1}

@api_router.get("/admin/orders/{order_id}")
async def get_order(order_id: str, admin=Depends(get_admin_user)):
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"order": order}

@api_router.put("/admin/orders/{order_id}/status")
async def update_order_status(order_id: str, status_update: OrderStatusUpdate, admin=Depends(get_admin_user)):
    update_data = {"status": status_update.status, "updatedAt": datetime.now(timezone.utc).isoformat()}
    if status_update.tracking_number:
        update_data["trackingNumber"] = status_update.tracking_number
    if status_update.notes:
        update_data["notes"] = status_update.notes
    result = await db.orders.update_one({"id": order_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    await log_admin_action(admin["id"], "update_status", "order", order_id, update_data)
    return {"success": True}

@api_router.post("/admin/orders/{order_id}/refund")
async def refund_order(order_id: str, amount: float = Query(...), reason: str = "", admin=Depends(get_admin_user)):
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    refund_data = {
        "id": str(uuid.uuid4()), "order_id": order_id, "amount": amount, "reason": reason,
        "status": "completed", "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.refunds.insert_one(refund_data)
    await db.orders.update_one(
        {"id": order_id},
        {"$set": {"status": "refunded", "paymentStatus": "refunded", "updatedAt": datetime.now(timezone.utc).isoformat()}}
    )
    await log_admin_action(admin["id"], "refund", "order", order_id, {"amount": amount})
    return {"success": True, "refund_id": refund_data["id"]}

# ================== ADMIN: USER MANAGEMENT ==================

@api_router.get("/admin/users")
async def get_all_users(
    role: Optional[str] = None,
    status: Optional[str] = None,
    search: Optional[str] = None,
    page: int = 1,
    limit: int = 20,
    admin=Depends(get_admin_user)
):
    query = {}
    if role:
        query["role"] = role
    if status:
        query["status"] = status
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}}
        ]
    total = await db.users.count_documents(query)
    skip = (page - 1) * limit
    users = await db.users.find(query, {"_id": 0, "password": 0}).skip(skip).limit(limit).to_list(limit)
    return {"users": users, "total": total, "page": page, "pages": (total + limit - 1) // limit if total > 0 else 1}

@api_router.get("/admin/users/{user_id}")
async def get_user(user_id: str, admin=Depends(get_admin_user)):
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    orders = await db.orders.find({"userId": user_id}, {"_id": 0}).to_list(100)
    return {"user": user, "orders": orders}

@api_router.put("/admin/users/{user_id}")
async def update_user(user_id: str, user_update: UserUpdate, admin=Depends(get_admin_user)):
    update_data = {k: v for k, v in user_update.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.users.update_one({"id": user_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    await log_admin_action(admin["id"], "update", "user", user_id, update_data)
    return {"success": True}

@api_router.post("/admin/users/{user_id}/block")
async def block_user(user_id: str, reason: str = "", admin=Depends(get_admin_user)):
    result = await db.users.update_one(
        {"id": user_id},
        {"$set": {"status": "blocked", "block_reason": reason, "blocked_at": datetime.now(timezone.utc).isoformat()}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    await log_admin_action(admin["id"], "block", "user", user_id, {"reason": reason})
    return {"success": True}

@api_router.post("/admin/users/{user_id}/unblock")
async def unblock_user(user_id: str, admin=Depends(get_admin_user)):
    result = await db.users.update_one(
        {"id": user_id},
        {"$set": {"status": "active"}, "$unset": {"block_reason": "", "blocked_at": ""}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    await log_admin_action(admin["id"], "unblock", "user", user_id, {})
    return {"success": True}

# ================== ADMIN: PAYMENTS ==================

@api_router.get("/admin/payments")
async def get_all_payments(status: Optional[str] = None, page: int = 1, limit: int = 20, admin=Depends(get_admin_user)):
    query = {}
    if status:
        query["paymentStatus"] = status
    total = await db.orders.count_documents(query)
    skip = (page - 1) * limit
    payments = await db.orders.find(
        query,
        {"_id": 0, "id": 1, "userId": 1, "userName": 1, "total": 1, "paymentMethod": 1, "paymentStatus": 1, "createdAt": 1}
    ).sort("createdAt", -1).skip(skip).limit(limit).to_list(limit)
    return {"payments": payments, "total": total, "page": page, "pages": (total + limit - 1) // limit if total > 0 else 1}

@api_router.get("/admin/payments/stats")
async def get_payment_stats(admin=Depends(get_admin_user)):
    pipeline = [{"$group": {"_id": "$paymentStatus", "count": {"$sum": 1}, "total": {"$sum": "$total"}}}]
    stats = await db.orders.aggregate(pipeline).to_list(10)
    return {"stats": {item["_id"]: {"count": item["count"], "total": item["total"]} for item in stats if item["_id"]}}

@api_router.get("/admin/refunds")
async def get_all_refunds(page: int = 1, limit: int = 20, admin=Depends(get_admin_user)):
    total = await db.refunds.count_documents({})
    skip = (page - 1) * limit
    refunds = await db.refunds.find({}, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    return {"refunds": refunds, "total": total, "page": page, "pages": (total + limit - 1) // limit if total > 0 else 1}

# ================== ADMIN: MARKETING ==================

@api_router.get("/admin/promo-codes")
async def get_promo_codes(admin=Depends(get_admin_user)):
    codes = await db.promo_codes.find({}, {"_id": 0}).to_list(100)
    return {"promo_codes": codes}

@api_router.post("/admin/promo-codes")
async def create_promo_code(promo: PromoCodeCreate, admin=Depends(get_admin_user)):
    promo_dict = promo.model_dump()
    promo_dict["id"] = str(uuid.uuid4())
    promo_dict["usedCount"] = 0
    promo_dict["created_at"] = datetime.now(timezone.utc).isoformat()
    await db.promo_codes.insert_one(promo_dict)
    return {"success": True, "promo_code": {k: v for k, v in promo_dict.items() if k != "_id"}}

@api_router.put("/admin/promo-codes/{code_id}")
async def update_promo_code(code_id: str, promo: PromoCodeCreate, admin=Depends(get_admin_user)):
    update_data = promo.model_dump()
    result = await db.promo_codes.update_one({"id": code_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Promo code not found")
    return {"success": True}

@api_router.delete("/admin/promo-codes/{code_id}")
async def delete_promo_code(code_id: str, admin=Depends(get_admin_user)):
    result = await db.promo_codes.delete_one({"id": code_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Promo code not found")
    return {"success": True}

@api_router.get("/admin/banners")
async def get_banners(admin=Depends(get_admin_user)):
    banners = await db.banners.find({}, {"_id": 0}).to_list(50)
    return {"banners": banners}

@api_router.post("/admin/banners")
async def create_banner(banner: BannerCreate, admin=Depends(get_admin_user)):
    banner_dict = banner.model_dump()
    banner_dict["id"] = str(uuid.uuid4())
    banner_dict["created_at"] = datetime.now(timezone.utc).isoformat()
    await db.banners.insert_one(banner_dict)
    return {"success": True, "banner": {k: v for k, v in banner_dict.items() if k != "_id"}}

@api_router.put("/admin/banners/{banner_id}")
async def update_banner(banner_id: str, banner: BannerCreate, admin=Depends(get_admin_user)):
    update_data = banner.model_dump()
    result = await db.banners.update_one({"id": banner_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Banner not found")
    return {"success": True}

@api_router.delete("/admin/banners/{banner_id}")
async def delete_banner(banner_id: str, admin=Depends(get_admin_user)):
    result = await db.banners.delete_one({"id": banner_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Banner not found")
    return {"success": True}

# ================== ADMIN: CONTENT ==================

@api_router.get("/admin/pages")
async def get_pages(admin=Depends(get_admin_user)):
    pages = await db.pages.find({}, {"_id": 0}).to_list(50)
    return {"pages": pages}

@api_router.get("/admin/pages/{page_slug}")
async def get_page(page_slug: str, admin=Depends(get_admin_user)):
    page = await db.pages.find_one({"slug": page_slug}, {"_id": 0})
    if not page:
        raise HTTPException(status_code=404, detail="Page not found")
    return {"page": page}

@api_router.put("/admin/pages/{page_slug}")
async def update_page(page_slug: str, content: PageContentUpdate, admin=Depends(get_admin_user)):
    update_data = {k: v for k, v in content.model_dump().items() if v is not None}
    update_data["updated_at"] = datetime.now(timezone.utc).isoformat()
    result = await db.pages.update_one({"slug": page_slug}, {"$set": update_data}, upsert=True)
    await log_admin_action(admin["id"], "update", "page", page_slug, update_data)
    return {"success": True}

@api_router.get("/admin/reviews")
async def get_reviews(status: Optional[str] = None, page: int = 1, limit: int = 20, admin=Depends(get_admin_user)):
    query = {}
    if status:
        query["status"] = status
    total = await db.reviews.count_documents(query)
    skip = (page - 1) * limit
    reviews = await db.reviews.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    return {"reviews": reviews, "total": total, "page": page, "pages": (total + limit - 1) // limit if total > 0 else 1}

@api_router.put("/admin/reviews/{review_id}/approve")
async def approve_review(review_id: str, admin=Depends(get_admin_user)):
    result = await db.reviews.update_one({"id": review_id}, {"$set": {"status": "approved"}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Review not found")
    return {"success": True}

@api_router.delete("/admin/reviews/{review_id}")
async def delete_review(review_id: str, admin=Depends(get_admin_user)):
    result = await db.reviews.delete_one({"id": review_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Review not found")
    return {"success": True}

# ================== ADMIN: ANALYTICS ==================

@api_router.get("/admin/analytics/overview")
async def get_analytics_overview(admin=Depends(get_admin_user)):
    total_orders = await db.orders.count_documents({})
    revenue_pipeline = [{"$group": {"_id": None, "total": {"$sum": "$total"}}}]
    revenue_result = await db.orders.aggregate(revenue_pipeline).to_list(1)
    total_revenue = revenue_result[0]["total"] if revenue_result else 0
    total_users = await db.users.count_documents({})
    total_products = await db.products.count_documents({})
    return {
        "total_orders": total_orders,
        "total_revenue": total_revenue,
        "total_users": total_users,
        "total_products": total_products,
        "avg_order_value": round(total_revenue / total_orders, 2) if total_orders > 0 else 0
    }

@api_router.get("/admin/analytics/sales")
async def get_sales_analytics(days: int = 30, admin=Depends(get_admin_user)):
    now = datetime.now(timezone.utc)
    start_date = now - timedelta(days=days)
    pipeline = [
        {"$match": {"createdAt": {"$gte": start_date.isoformat()}}},
        {"$group": {"_id": {"$substr": ["$createdAt", 0, 10]}, "orders": {"$sum": 1}, "revenue": {"$sum": "$total"}}},
        {"$sort": {"_id": 1}}
    ]
    daily_sales = await db.orders.aggregate(pipeline).to_list(days)
    return {"daily_sales": [{"date": d["_id"], "orders": d["orders"], "revenue": d["revenue"]} for d in daily_sales]}

@api_router.get("/admin/analytics/products")
async def get_product_analytics(admin=Depends(get_admin_user)):
    pipeline = [
        {"$unwind": "$items"},
        {"$group": {"_id": "$items.product.id", "name": {"$first": "$items.product.name"}, "total_sold": {"$sum": "$items.quantity"}, "revenue": {"$sum": {"$multiply": ["$items.quantity", {"$ifNull": ["$items.product.salePrice", "$items.product.price"]}]}}}},
        {"$sort": {"total_sold": -1}}, {"$limit": 10}
    ]
    top_products = await db.orders.aggregate(pipeline).to_list(10)
    return {"top_products": top_products}

# ================== ADMIN: SETTINGS ==================

@api_router.get("/admin/settings")
async def get_settings(admin=Depends(get_admin_user)):
    settings = await db.settings.find_one({"type": "site"}, {"_id": 0})
    if not settings:
        settings = SiteSettings().model_dump()
    return {"settings": settings}

@api_router.put("/admin/settings")
async def update_settings(settings: SiteSettings, admin=Depends(get_admin_user)):
    settings_dict = settings.model_dump()
    settings_dict["type"] = "site"
    settings_dict["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.settings.update_one({"type": "site"}, {"$set": settings_dict}, upsert=True)
    await log_admin_action(admin["id"], "update", "settings", "site", settings_dict)
    return {"success": True}

@api_router.get("/admin/settings/shipping")
async def get_shipping_settings(admin=Depends(get_admin_user)):
    settings = await db.settings.find_one({"type": "shipping"}, {"_id": 0})
    return {"settings": settings or {}}

@api_router.put("/admin/settings/shipping")
async def update_shipping_settings(settings: Dict, admin=Depends(get_admin_user)):
    settings["type"] = "shipping"
    settings["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.settings.update_one({"type": "shipping"}, {"$set": settings}, upsert=True)
    return {"success": True}

@api_router.get("/admin/settings/payment")
async def get_payment_settings(admin=Depends(get_admin_user)):
    settings = await db.settings.find_one({"type": "payment"}, {"_id": 0})
    return {"settings": settings or {}}

@api_router.put("/admin/settings/payment")
async def update_payment_settings(settings: Dict, admin=Depends(get_admin_user)):
    settings["type"] = "payment"
    settings["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.settings.update_one({"type": "payment"}, {"$set": settings}, upsert=True)
    return {"success": True}

# ================== ADMIN: SECURITY & LOGS ==================

@api_router.get("/admin/logs")
async def get_admin_logs(
    admin_id: Optional[str] = None,
    action: Optional[str] = None,
    resource: Optional[str] = None,
    page: int = 1,
    limit: int = 50,
    admin=Depends(get_admin_user)
):
    query = {}
    if admin_id:
        query["admin_id"] = admin_id
    if action:
        query["action"] = action
    if resource:
        query["resource"] = resource
    total = await db.admin_logs.count_documents(query)
    skip = (page - 1) * limit
    logs = await db.admin_logs.find(query, {"_id": 0}).sort("timestamp", -1).skip(skip).limit(limit).to_list(limit)
    return {"logs": logs, "total": total, "page": page, "pages": (total + limit - 1) // limit if total > 0 else 1}

@api_router.post("/admin/backup")
async def create_backup(admin=Depends(get_admin_user)):
    backup_id = str(uuid.uuid4())
    backup_data = {
        "id": backup_id, "created_at": datetime.now(timezone.utc).isoformat(),
        "status": "completed", "collections": ["products", "orders", "users", "settings"], "size": "45 MB"
    }
    await db.backups.insert_one(backup_data)
    await log_admin_action(admin["id"], "create", "backup", backup_id, {})
    return {"success": True, "backup_id": backup_id}

@api_router.get("/admin/backups")
async def get_backups(admin=Depends(get_admin_user)):
    backups = await db.backups.find({}, {"_id": 0}).sort("created_at", -1).to_list(20)
    return {"backups": backups}

# ================== ADMIN: LANGUAGE MANAGEMENT ==================

@api_router.post("/admin/language/toggle")
async def toggle_language(code: str, is_active: bool, admin=Depends(get_admin_user)):
    if code not in SUPPORTED_LANGUAGES:
        raise HTTPException(status_code=400, detail=f"Unknown language: {code}")
    await db.language_config.update_one({"code": code}, {"$set": {"code": code, "is_active": is_active}}, upsert=True)
    return {"success": True, "code": code, "is_active": is_active}

@api_router.get("/admin/translations/stats")
async def get_translation_stats(admin=Depends(get_admin_user)):
    total = await db.translations_cache.count_documents({})
    by_lang = await db.translations_cache.aggregate([{"$group": {"_id": "$target_lang", "count": {"$sum": 1}}}]).to_list(100)
    return {"total_cached": total, "by_language": {item["_id"]: item["count"] for item in by_lang if item["_id"]}}

# ================== USER LANGUAGE ==================

@api_router.post("/user/language")
async def set_user_language(user_id: str, language: str):
    if language not in SUPPORTED_LANGUAGES:
        raise HTTPException(status_code=400, detail=f"Unsupported language: {language}")
    await db.user_language_preferences.update_one(
        {"user_id": user_id},
        {"$set": {"user_id": user_id, "language": language, "updated_at": datetime.now(timezone.utc).isoformat()}},
        upsert=True
    )
    return {"success": True, "language": language}

@api_router.get("/user/language/{user_id}")
async def get_user_language(user_id: str):
    pref = await db.user_language_preferences.find_one({"user_id": user_id}, {"_id": 0})
    return {"language": pref.get("language", DEFAULT_LANGUAGE) if pref else DEFAULT_LANGUAGE}

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup():
    await seed_database()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
