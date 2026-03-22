from pydantic import BaseModel, ConfigDict


class ShopPublicResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    slug: str
    phone: str | None
    pix_key: str | None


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
    product_count: int


class DeliveryFeeResponse(BaseModel):
    fee: int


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
