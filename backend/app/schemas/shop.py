from pydantic import BaseModel, ConfigDict


class ShopPublicResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    slug: str
    email: str
    phone: str | None
    pix_key: str | None
    city: str | None
    zip_code: str | None
    street: str | None
    number: str | None
    neighborhood: str | None
    state: str | None


class ShopSettingsResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    slug: str
    phone: str | None
    pix_key: str | None
    city: str | None
    zip_code: str | None
    street: str | None
    number: str | None
    neighborhood: str | None
    state: str | None
    complement: str | None
    pickup_notes: str | None
    latitude: float | None
    longitude: float | None
    base_delivery_fee: float | None
    price_per_km: float | None
    max_delivery_distance_km: float | None
    product_count: int


class DeliveryFeeResponse(BaseModel):
    fee: float


class ShopSettingsUpdateRequest(BaseModel):
    pix_key: str | None = None
    city: str | None = None
    zip_code: str | None = None
    street: str | None = None
    number: str | None = None
    neighborhood: str | None = None
    state: str | None = None
    complement: str | None = None
    pickup_notes: str | None = None
    base_delivery_fee: float | None = None
    price_per_km: float | None = None
    max_delivery_distance_km: float | None = None
