from pydantic import BaseModel


class ShopPublicResponse(BaseModel):
    id: str
    name: str
    slug: str
    phone: str | None
    pix_key: str | None

    model_config = {"from_attributes": True}


class ShopSettingsResponse(BaseModel):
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
    product_count: int

    model_config = {"from_attributes": True}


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
