from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import path
from ninja import NinjaAPI

from apps.accounts.api import router as accounts_router
from apps.catalog.api import router as catalog_router
from apps.cms.api import router as cms_router
from apps.core.api import router as core_router
from apps.orders.api import router as orders_router

api = NinjaAPI(
    title="Risk API",
    version="1.0.0",
    urls_namespace="api",
    docs_url="/docs" if settings.DEBUG else None,
    openapi_url="/openapi.json" if settings.DEBUG else None,
)

api.add_router("", core_router)
api.add_router("", catalog_router)
api.add_router("", accounts_router)
api.add_router("", orders_router)
api.add_router("", cms_router)

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/", api.urls),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
