from ninja import Router, Schema
from ninja.errors import HttpError

from apps.cms.models import Page, SiteSettings

router = Router(tags=["cms"])


class PageOut(Schema):
    slug: str
    title: str
    body: str
    seo_title: str
    seo_description: str


class SettingsOut(Schema):
    phone: str
    email: str
    whatsapp_url: str
    telegram_url: str
    metrika_id: str
    metrika_enabled: bool


@router.get("/settings", response=SettingsOut)
def site_settings(request):
    return SiteSettings.load().public()


@router.get("/pages/{slug}", response=PageOut)
def page_detail(request, slug: str):
    page = Page.objects.filter(slug=slug).first()
    if page is None:
        raise HttpError(404, "Страница не найдена")
    return page.public()
