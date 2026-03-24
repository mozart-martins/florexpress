from pydantic import BaseModel, ConfigDict, Field


class ShopCategoryCreateRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=80)


class ShopCategoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
