"""
Tests for app.api.dashboard.shop

Coverage:
- GET  /api/dashboard/shop → returns all shop fields and product_count
- PATCH /api/dashboard/shop:
    - non-address fields only → geocoding not triggered
    - address field included, geocoding succeeds → lat/lon updated on shop
    - address field included, geocoding fails (None) → lat/lon unchanged, warning logged
- _to_response: every field mapped correctly
"""
import logging
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.auth.security import get_current_shop
from app.database import get_db
from app.main import app
from app.models.shop import Shop

# ---------------------------------------------------------------------------
# PostgreSQL (mesmo banco do Docker usado em desenvolvimento)
# ---------------------------------------------------------------------------

_TEST_DB_URL = "postgresql://florexpress:florexpress@localhost:5432/florexpress"
_engine = create_engine(_TEST_DB_URL)
_TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=_engine)

_GEOCODE = "app.api.dashboard.shop.geocoding_service.get_coordinates_from_address"


# ---------------------------------------------------------------------------
# Fixtures
# ---------------------------------------------------------------------------


@pytest.fixture()
def db():
    session = _TestingSession()
    yield session
    session.close()


@pytest.fixture()
def shop(db):
    s = Shop(
        id="shop-test-1",
        name="Floricultura Teste",
        slug="floricultura-teste",
        email="teste@floricultura.com",
        phone="48999990000",
        city="Florianópolis",
        state="SC",
        hashed_password="hashed",
    )
    db.add(s)
    db.commit()
    db.refresh(s)
    yield s
    # Teardown: remove o registro de teste sem tocar no schema
    record = db.get(Shop, "shop-test-1")
    if record:
        db.delete(record)
        db.commit()


@pytest.fixture()
def client(db, shop):
    def _override_db():
        yield db

    def _override_shop():
        return shop

    app.dependency_overrides[get_db] = _override_db
    app.dependency_overrides[get_current_shop] = _override_shop

    with TestClient(app) as c:
        yield c

    app.dependency_overrides.clear()


# ---------------------------------------------------------------------------
# GET /api/dashboard/shop
# ---------------------------------------------------------------------------


class TestGetShopSettings:
    def test_returns_200(self, client):
        response = client.get("/api/dashboard/shop")
        assert response.status_code == 200

    def test_returns_all_fields(self, client, shop):
        data = client.get("/api/dashboard/shop").json()
        assert data["id"] == shop.id
        assert data["name"] == shop.name
        assert data["slug"] == shop.slug
        assert data["phone"] == shop.phone
        assert data["city"] == shop.city
        assert data["state"] == shop.state
        assert data["pix_key"] is None
        assert data["zip_code"] is None
        assert data["street"] is None
        assert data["number"] is None
        assert data["neighborhood"] is None
        assert data["complement"] is None
        assert data["pickup_notes"] is None

    def test_product_count_is_zero_with_no_products(self, client):
        data = client.get("/api/dashboard/shop").json()
        assert data["product_count"] == 0


# ---------------------------------------------------------------------------
# PATCH /api/dashboard/shop
# ---------------------------------------------------------------------------


class TestUpdateShopSettings:
    # --- non-address field: geocoding must NOT be called ---

    def test_update_non_address_field_returns_200(self, client):
        response = client.patch("/api/dashboard/shop", json={"pix_key": "chave@pix"})
        assert response.status_code == 200

    def test_update_non_address_field_persists(self, client):
        client.patch("/api/dashboard/shop", json={"pix_key": "chave@pix"})
        data = client.get("/api/dashboard/shop").json()
        assert data["pix_key"] == "chave@pix"

    def test_update_non_address_field_does_not_call_geocoding(self, client):
        with patch(_GEOCODE) as mock_geo:
            client.patch("/api/dashboard/shop", json={"pix_key": "chave@pix", "pickup_notes": "Ligar antes"})
        mock_geo.assert_not_called()

    # --- address field: geocoding MUST be called ---

    def test_update_address_field_calls_geocoding(self, client):
        with patch(_GEOCODE, return_value=(-27.59, -48.54)) as mock_geo:
            client.patch("/api/dashboard/shop", json={"street": "Rua das Flores", "number": "10"})
        mock_geo.assert_called_once()

    def test_update_address_field_saves_coordinates_on_success(self, client, db, shop):
        with patch(_GEOCODE, return_value=(-27.5954, -48.5480)):
            client.patch("/api/dashboard/shop", json={"street": "Rua das Flores"})
        db.refresh(shop)
        assert shop.latitude == pytest.approx(-27.5954)
        assert shop.longitude == pytest.approx(-48.5480)

    def test_update_address_field_persists_other_data_on_success(self, client):
        with patch(_GEOCODE, return_value=(-27.0, -48.0)):
            response = client.patch("/api/dashboard/shop", json={"street": "Rua das Flores"})
        assert response.json()["street"] == "Rua das Flores"

    # --- geocoding failure: coordinates unchanged, shop still saved ---

    def test_update_address_field_geocoding_failure_returns_200(self, client):
        with patch(_GEOCODE, return_value=None):
            response = client.patch("/api/dashboard/shop", json={"city": "Joinville"})
        assert response.status_code == 200

    def test_update_address_field_geocoding_failure_does_not_overwrite_coordinates(self, client, db, shop):
        shop.latitude = -27.0
        shop.longitude = -48.0
        db.commit()

        with patch(_GEOCODE, return_value=None):
            client.patch("/api/dashboard/shop", json={"city": "Joinville"})

        db.refresh(shop)
        assert shop.latitude == pytest.approx(-27.0)
        assert shop.longitude == pytest.approx(-48.0)

    def test_update_address_field_geocoding_failure_persists_field(self, client):
        with patch(_GEOCODE, return_value=None):
            client.patch("/api/dashboard/shop", json={"city": "Joinville"})
        data = client.get("/api/dashboard/shop").json()
        assert data["city"] == "Joinville"

    def test_update_address_field_geocoding_failure_logs_warning(self, client, caplog):
        with patch(_GEOCODE, return_value=None):
            with caplog.at_level(logging.WARNING, logger="app.api.dashboard.shop"):
                client.patch("/api/dashboard/shop", json={"city": "Joinville"})
        assert "coordinates not updated" in caplog.text.lower()

    # --- each address field individually triggers geocoding ---

    @pytest.mark.parametrize("field,value", [
        ("street", "Rua das Flores"),
        ("number", "42"),
        ("neighborhood", "Centro"),
        ("city", "Joinville"),
        ("state", "SC"),
        ("zip_code", "88010-001"),
    ])
    def test_each_address_field_triggers_geocoding(self, client, field, value):
        with patch(_GEOCODE, return_value=None) as mock_geo:
            client.patch("/api/dashboard/shop", json={field: value})
        mock_geo.assert_called_once()

    # --- empty payload ---

    def test_empty_payload_returns_200(self, client):
        response = client.patch("/api/dashboard/shop", json={})
        assert response.status_code == 200

    def test_empty_payload_does_not_call_geocoding(self, client):
        with patch(_GEOCODE) as mock_geo:
            client.patch("/api/dashboard/shop", json={})
        mock_geo.assert_not_called()

    # --- geocoding receives correct address built from shop state ---

    def test_geocoding_receives_address_built_from_shop(self, client, shop, db):
        shop.street = "Av. Beira Mar"
        shop.number = "100"
        shop.neighborhood = "Centro"
        shop.zip_code = "88010-000"
        db.commit()

        with patch(_GEOCODE, return_value=(-27.0, -48.0)) as mock_geo:
            client.patch("/api/dashboard/shop", json={"city": "Florianópolis"})

        call_address = mock_geo.call_args[0][0]
        assert call_address["street"] == "Av. Beira Mar"
        assert call_address["number"] == "100"
        assert call_address["city"] == "Florianópolis"  # updated value
        assert call_address["zip_code"] == "88010-000"
