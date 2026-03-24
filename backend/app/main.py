import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.api.auth import router as auth_router
from app.api.public.storefront import router as storefront_router
from app.api.public.orders import router as public_orders_router
from app.api.dashboard.products import router as dashboard_products_router
from app.api.dashboard.orders import router as dashboard_orders_router
from app.api.dashboard.shop import router as dashboard_shop_router
from app.api.dashboard.categories import router as dashboard_categories_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    os.makedirs(os.path.join(settings.upload_dir, "products"), exist_ok=True)
    os.makedirs(os.path.join(settings.upload_dir, "payment_proofs"), exist_ok=True)
    yield


app = FastAPI(title="FlorExpress API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs(settings.upload_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")

app.include_router(auth_router)
app.include_router(storefront_router)
app.include_router(public_orders_router)
app.include_router(dashboard_products_router)
app.include_router(dashboard_orders_router)
app.include_router(dashboard_shop_router)
app.include_router(dashboard_categories_router)
