from pydantic import BaseModel


class ShopPublicResponse(BaseModel):
    id: str
    name: str
    slug: str
    pix_key: str | None

    model_config = {"from_attributes": True}
