from decimal import Decimal
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class ProductCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    description: str | None = None
    price: Decimal = Field(..., ge=0, decimal_places=2)
    stock: int = Field(0, ge=0)


class ProductUpdateRequest(BaseModel):
    name: str | None = Field(None, min_length=1, max_length=120)
    description: str | None = None
    price: Decimal | None = Field(None, ge=0, decimal_places=2)


class StockAdjustmentRequest(BaseModel):
    quantity: int = Field(..., description="Positive to add, negative to remove")


class ProductResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    shop_id: str
    name: str
    description: str | None
    price: Decimal
    image_path: str | None
    stock: int
    is_active: bool
    created_at: datetime
    updated_at: datetime


class PublicProductResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    description: str | None
    price: Decimal
    image_path: str | None
    stock: int
