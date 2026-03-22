import logging
from urllib.parse import quote

import httpx

from app.config import settings

logger = logging.getLogger(__name__)

_ADDRESS_FIELDS = ("street", "number", "neighborhood", "city", "state", "zip_code")

TOMTOM_GEOCODE_URL = "https://api.tomtom.com/search/2/geocode/{query}.json"
REQUEST_TIMEOUT = 5.0


class GeocodingService:
    def get_coordinates_from_address(self, address: dict) -> tuple[float, float] | None:
        if not _has_enough_data(address):
            return None

        # Tentativa 1: query completo (street + number + city + state + zip)
        full_query = _build_query(address)
        logger.warning("Attempting geocoding (tentativa 1): %s", full_query)
        result = self._request(full_query)
        if result:
            return result

        # Tentativa 2: sem street/number/neighborhood (endereços não convencionais)
        reduced = {k: v for k, v in address.items() if k not in ("street", "number", "neighborhood", "state", "city")}
        reduced_query = _build_query(reduced)
        if reduced_query != full_query:
            logger.warning("Tentativa 1 sem resultado, tentativa 2: %s", reduced_query)
            return self._request(reduced_query)

        return None

    def _request(self, query: str) -> tuple[float, float] | None:
        url = TOMTOM_GEOCODE_URL.format(query=quote(query))
        params = {
            "key": settings.tomtom_api_key,
            "limit": 1,
            "countrySet": "BR",
            "language": "pt-BR",
        }
        try:
            response = httpx.get(url, params=params, timeout=REQUEST_TIMEOUT)
            response.raise_for_status()
            results = response.json().get("results", [])
            logger.warning("Geocoding response: %s", results)
        except httpx.TimeoutException:
            logger.warning("Geocoding request timed out for query: %s", query)
            return None
        except httpx.HTTPStatusError as exc:
            logger.warning("Geocoding HTTP error %s for query: %s", exc.response.status_code, query)
            return None
        except Exception:
            logger.exception("Unexpected error during geocoding for query: %s", query)
            return None

        if not results:
            logger.info("Geocoding returned no results for query: %s", query)
            return None

        position = results[0]["position"]
        return float(position["lat"]), float(position["lon"])


def _has_enough_data(address: dict) -> bool:
    """Requires at least zip_code to attempt geocoding."""
    return bool(address.get("zip_code"))


def _build_query(address: dict) -> str:
    """
    Builds a free-form query string from address fields.
    TomTom handles fuzzy matching, so a concatenated string works well.
    """
    fields = ("number", "street", "neighborhood", "city", "state", "zip_code")
    return ", ".join(address[f] for f in fields if address.get(f))


def address_fields_changed(updated_fields: set[str]) -> bool:
    return bool(updated_fields & set(_ADDRESS_FIELDS))


geocoding_service = GeocodingService()
