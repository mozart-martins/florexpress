from fastapi import HTTPException, UploadFile, status
from sqlalchemy.orm import Session, joinedload

from app.models.product import Product
from app.schemas.product import ProductCreateRequest, ProductUpdateRequest, StockAdjustmentRequest
from app.services.file_storage import save_upload


def list_shop_products(shop_id: str, db: Session) -> list[Product]:
    return (
        db.query(Product)
        .options(joinedload(Product.category))
        .filter(Product.shop_id == shop_id, Product.is_deleted == False)
        .order_by(Product.created_at.desc())
        .all()
    )


def list_active_products_for_storefront(shop_id: str, db: Session) -> list[Product]:
    return (
        db.query(Product)
        .options(joinedload(Product.category))
        .filter(
            Product.shop_id == shop_id,
            Product.is_active == True,
            Product.is_deleted == False,
            Product.stock > 0,
        )
        .order_by(Product.name)
        .all()
    )


def create_product(shop_id: str, data: ProductCreateRequest, db: Session) -> Product:
    product = Product(shop_id=shop_id, **data.model_dump())
    db.add(product)
    db.commit()
    db.refresh(product)
    return product


def update_product(shop_id: str, product_id: str, data: ProductUpdateRequest, db: Session) -> Product:
    product = _get_owned_product(shop_id, product_id, db)
    updated_fields = data.model_dump(exclude_unset=True)
    for field, value in updated_fields.items():
        setattr(product, field, value)
    db.commit()
    db.refresh(product)
    return product


def update_product_image(shop_id: str, product_id: str, upload: UploadFile, db: Session) -> Product:
    product = _get_owned_product(shop_id, product_id, db)
    product.image_path = save_upload("products", upload)
    db.commit()
    db.refresh(product)
    return product


def toggle_product_active_status(shop_id: str, product_id: str, db: Session) -> Product:
    product = _get_owned_product(shop_id, product_id, db)
    product.is_active = not product.is_active
    db.commit()
    db.refresh(product)
    return product


def adjust_product_stock(shop_id: str, product_id: str, data: StockAdjustmentRequest, db: Session) -> Product:
    product = _get_owned_product(shop_id, product_id, db)
    new_stock = product.stock + data.quantity
    if new_stock < 0:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Estoque não pode ser negativo.",
        )
    product.stock = new_stock
    db.commit()
    db.refresh(product)
    return product


def _get_owned_product(shop_id: str, product_id: str, db: Session) -> Product:
    product = (
        db.query(Product)
        .filter(Product.id == product_id, Product.shop_id == shop_id, Product.is_deleted == False)
        .first()
    )
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Produto não encontrado.")
    return product
