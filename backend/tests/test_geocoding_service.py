"""
Tests for app.services.geocoding_service (TomTom backend)

Coverage targets:
- _has_enough_data: with/without city
- _build_query: all fields, partial fields, field order
- address_fields_changed: each address field, non-address fields, empty set
- GeocodingService.get_coordinates_from_address:
    - no city → short-circuit before HTTP
    - successful response → returns (lat, lon) as floats
    - tentativa 1 returns [] → tentativa 2 tried without street/number/neighborhood
    - tentativa 2 succeeds → returns coordinates
    - both attempts empty → returns None
    - no fallback when query without street is same as full query (city-only address)
    - TimeoutException → returns None, logs warning
    - HTTPStatusError (429, 500, 503) → returns None, logs warning
    - unexpected Exception → returns None, logs exception
    - correct URL format (query in path), params key/countrySet/language/limit
    - only first result used
    - response lat/lon read from position object
"""
import logging

import httpx
import pytest

from app.services.geocoding_service import (
    GeocodingService,
    TOMTOM_GEOCODE_URL,
    REQUEST_TIMEOUT,
    _build_query,
    _has_enough_data,
    address_fields_changed,
)

# ---------------------------------------------------------------------------
# _has_enough_data
# ---------------------------------------------------------------------------


class TestHasEnoughData:
    def test_returns_true_when_city_present(self):
        assert _has_enough_data({"city": "Florianópolis"}) is True

    def test_returns_false_when_city_absent(self):
        assert _has_enough_data({"street": "Rua das Flores"}) is False

    def test_returns_false_when_city_empty_string(self):
        assert _has_enough_data({"city": ""}) is False

    def test_returns_false_for_empty_dict(self):
        assert _has_enough_data({}) is False


# ---------------------------------------------------------------------------
# _build_query
# ---------------------------------------------------------------------------


class TestBuildQuery:
    def test_all_fields_correct_order(self):
        address = {
            "street": "Rua das Flores",
            "number": "42",
            "neighborhood": "Centro",
            "city": "Florianópolis",
            "state": "SC",
            "zip_code": "88010-001",
        }
        # order: number, street, neighborhood, city, state, zip_code
        assert _build_query(address) == "42, Rua das Flores, Centro, Florianópolis, SC, 88010-001"

    def test_absent_fields_omitted(self):
        assert _build_query({"city": "Palmas", "state": "TO"}) == "Palmas, TO"

    def test_empty_strings_omitted(self):
        address = {"street": "Av. Brasil", "number": "", "city": "Rio de Janeiro"}
        assert _build_query(address) == "Av. Brasil, Rio de Janeiro"

    def test_empty_dict_returns_empty_string(self):
        assert _build_query({}) == ""


# ---------------------------------------------------------------------------
# address_fields_changed
# ---------------------------------------------------------------------------


class TestAddressFieldsChanged:
    def test_returns_true_for_known_address_field(self):
        assert address_fields_changed({"street"}) is True

    def test_returns_true_when_mixed_with_other_fields(self):
        assert address_fields_changed({"pix_key", "city"}) is True

    def test_returns_false_for_non_address_fields(self):
        assert address_fields_changed({"pix_key", "pickup_notes"}) is False

    def test_returns_false_for_empty_set(self):
        assert address_fields_changed(set()) is False

    @pytest.mark.parametrize("field", ["street", "number", "neighborhood", "city", "state", "zip_code"])
    def test_each_address_field_triggers_true(self, field):
        assert address_fields_changed({field}) is True


# ---------------------------------------------------------------------------
# GeocodingService
# ---------------------------------------------------------------------------

_FULL_ADDRESS = {
    "street": "Quadra ACSU NO 10 Rua NS A",
    "number": "37",
    "neighborhood": "Plano Diretor Norte",
    "city": "Palmas",
    "state": "TO",
    "zip_code": "77001-006",
}

_TOMTOM_RESULT = [{"position": {"lat": -10.18, "lon": -48.33}}]


class TestGeocodingServiceGetCoordinates:
    def setup_method(self):
        self.service = GeocodingService()

    # --- short-circuit when no city ---

    def test_empty_address_returns_none_without_http_call(self, httpx_mock):
        result = self.service.get_coordinates_from_address({})
        assert result is None
        assert httpx_mock.get_requests() == []

    def test_address_without_city_returns_none_without_http_call(self, httpx_mock):
        result = self.service.get_coordinates_from_address({"street": "Rua X"})
        assert result is None
        assert httpx_mock.get_requests() == []

    # --- successful geocoding on first attempt ---

    def test_returns_lat_lon_on_success(self, httpx_mock):
        httpx_mock.add_response(json={"results": _TOMTOM_RESULT})
        result = self.service.get_coordinates_from_address(_FULL_ADDRESS)
        assert result == pytest.approx((-10.18, -48.33))

    def test_returns_floats(self, httpx_mock):
        httpx_mock.add_response(json={"results": _TOMTOM_RESULT})
        result = self.service.get_coordinates_from_address(_FULL_ADDRESS)
        assert isinstance(result[0], float)
        assert isinstance(result[1], float)

    def test_only_one_request_on_success(self, httpx_mock):
        httpx_mock.add_response(json={"results": _TOMTOM_RESULT})
        self.service.get_coordinates_from_address(_FULL_ADDRESS)
        assert len(httpx_mock.get_requests()) == 1

    # --- correct HTTP request ---

    def test_query_encoded_in_url_path(self, httpx_mock):
        httpx_mock.add_response(json={"results": _TOMTOM_RESULT})
        self.service.get_coordinates_from_address(_FULL_ADDRESS)
        request = httpx_mock.get_requests()[0]
        base = TOMTOM_GEOCODE_URL.split("{query}")[0]
        assert str(request.url).startswith(base)
        assert "Palmas" in str(request.url)

    def test_required_params_sent(self, httpx_mock):
        httpx_mock.add_response(json={"results": _TOMTOM_RESULT})
        self.service.get_coordinates_from_address(_FULL_ADDRESS)
        request = httpx_mock.get_requests()[0]
        assert request.url.params["countrySet"] == "BR"
        assert request.url.params["language"] == "pt-BR"
        assert request.url.params["limit"] == "1"
        assert "key" in request.url.params

    # --- lat/lon from position object ---

    def test_reads_position_lat_lon(self, httpx_mock):
        httpx_mock.add_response(json={"results": [{"position": {"lat": "-5.0", "lon": "-35.0"}}]})
        result = self.service.get_coordinates_from_address(_FULL_ADDRESS)
        assert result == pytest.approx((-5.0, -35.0))

    # --- fallback (tentativa 2) ---

    def test_fallback_tried_when_first_returns_empty(self, httpx_mock):
        httpx_mock.add_response(json={"results": []})               # tentativa 1
        httpx_mock.add_response(json={"results": _TOMTOM_RESULT})   # tentativa 2
        result = self.service.get_coordinates_from_address(_FULL_ADDRESS)
        assert result == pytest.approx((-10.18, -48.33))
        assert len(httpx_mock.get_requests()) == 2

    def test_fallback_query_excludes_street_number_neighborhood(self, httpx_mock):
        httpx_mock.add_response(json={"results": []})
        httpx_mock.add_response(json={"results": _TOMTOM_RESULT})
        self.service.get_coordinates_from_address(_FULL_ADDRESS)
        fallback_url = str(httpx_mock.get_requests()[1].url)
        assert "Palmas" in fallback_url
        assert "TO" in fallback_url
        assert "Quadra" not in fallback_url
        assert "37" not in fallback_url
        assert "Plano" not in fallback_url

    def test_both_attempts_empty_returns_none(self, httpx_mock):
        httpx_mock.add_response(json={"results": []})
        httpx_mock.add_response(json={"results": []})
        result = self.service.get_coordinates_from_address(_FULL_ADDRESS)
        assert result is None

    def test_no_fallback_when_address_has_only_city(self, httpx_mock):
        # sem street/number/neighborhood, full_query == reduced_query → sem 2ª tentativa
        httpx_mock.add_response(json={"results": []})
        result = self.service.get_coordinates_from_address({"city": "Palmas", "state": "TO"})
        assert result is None
        assert len(httpx_mock.get_requests()) == 1

    # --- TimeoutException ---

    def test_timeout_returns_none(self, httpx_mock, caplog):
        httpx_mock.add_exception(httpx.TimeoutException("timed out"))
        httpx_mock.add_exception(httpx.TimeoutException("timed out"))
        with caplog.at_level(logging.WARNING, logger="app.services.geocoding_service"):
            result = self.service.get_coordinates_from_address(_FULL_ADDRESS)
        assert result is None
        assert "timed out" in caplog.text.lower()

    # --- HTTPStatusError ---

    def test_http_status_429_returns_none(self, httpx_mock, caplog):
        httpx_mock.add_response(status_code=429)
        httpx_mock.add_response(status_code=429)
        with caplog.at_level(logging.WARNING, logger="app.services.geocoding_service"):
            result = self.service.get_coordinates_from_address(_FULL_ADDRESS)
        assert result is None
        assert "429" in caplog.text

    def test_http_status_500_returns_none(self, httpx_mock, caplog):
        httpx_mock.add_response(status_code=500)
        httpx_mock.add_response(status_code=500)
        with caplog.at_level(logging.WARNING, logger="app.services.geocoding_service"):
            result = self.service.get_coordinates_from_address(_FULL_ADDRESS)
        assert result is None

    def test_http_status_403_returns_none(self, httpx_mock, caplog):
        # 403 = chave inválida
        httpx_mock.add_response(status_code=403)
        httpx_mock.add_response(status_code=403)
        with caplog.at_level(logging.WARNING, logger="app.services.geocoding_service"):
            result = self.service.get_coordinates_from_address(_FULL_ADDRESS)
        assert result is None

    # --- unexpected exception ---

    def test_unexpected_exception_returns_none(self, httpx_mock, caplog):
        httpx_mock.add_exception(RuntimeError("boom"))
        httpx_mock.add_exception(RuntimeError("boom"))
        with caplog.at_level(logging.ERROR, logger="app.services.geocoding_service"):
            result = self.service.get_coordinates_from_address(_FULL_ADDRESS)
        assert result is None
        assert "unexpected error" in caplog.text.lower()

    # --- only first result used ---

    def test_uses_only_first_result(self, httpx_mock):
        httpx_mock.add_response(json={"results": [
            {"position": {"lat": "-10.18", "lon": "-48.33"}},
            {"position": {"lat": "-5.00", "lon": "-35.00"}},
        ]})
        result = self.service.get_coordinates_from_address(_FULL_ADDRESS)
        assert result == pytest.approx((-10.18, -48.33))
