import logging
import math

logger = logging.getLogger(__name__)

_EARTH_RADIUS_KM = 6371.0


def calculate_distance_in_km(
    lat1: float,
    lng1: float,
    lat2: float,
    lng2: float,
) -> float:
    """Calcula a distância em km entre dois pontos geográficos usando a fórmula de Haversine."""
    lat1_rad, lng1_rad, lat2_rad, lng2_rad = map(math.radians, [lat1, lng1, lat2, lng2])
    dlat = lat2_rad - lat1_rad
    dlng = lng2_rad - lng1_rad
    a = math.sin(dlat / 2) ** 2 + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(dlng / 2) ** 2
    return _EARTH_RADIUS_KM * 2 * math.asin(math.sqrt(a))


def calculate_delivery_fee(
    shop_lat: float,
    shop_lng: float,
    base_fee: float,
    price_per_km: float,
    max_distance_km: float,
    dest_lat: float,
    dest_lng: float,
) -> int:
    distance_in_km = calculate_distance_in_km(
        shop_lat,
        shop_lng,
        dest_lat,
        dest_lng
    )
    if distance_in_km > max_distance_km:
        raise ValueError(f"Endereço fora da área de entrega. Distância calculada: {distance_in_km:.1f} km (máximo: {max_distance_km} km).")
    return float(base_fee + distance_in_km * price_per_km)