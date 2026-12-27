import requests
from urllib.parse import quote
from django.conf import settings


SEARCH_URL = "https://api.brandfetch.io/v2/search/"
LOGO_URL = "https://cdn.brandfetch.io/"


def search_brands(query):
    query = query.strip()

    if len(query) < 2:
        return []

    response = requests.get(
        f"{SEARCH_URL}{quote(query, safe='')}",
        params={
            "c": settings.BRANDFETCH_CLIENT_ID,
        },
        timeout=5,
    )

    response.raise_for_status()

    return response.json()


def get_brand_logo(domain):
    if not domain:
        return None

    return (
        f"{LOGO_URL}{quote(domain, safe='')}"
        f"?c={settings.BRANDFETCH_CLIENT_ID}"
    )
