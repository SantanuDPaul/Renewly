from django import template
from subscriptions.services.brandfetch import get_brand_logo

register = template.Library()


@register.simple_tag
def brand_logo(domain):
    return get_brand_logo(domain) or ""