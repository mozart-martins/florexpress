from pydantic import BaseModel


class ShopPublicResponse(BaseModel):
    id: str
    name: str
    slug: str

    model_config = {"from_attributes": True}
