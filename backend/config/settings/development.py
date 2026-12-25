from .base import *  # noqa: F403

DEBUG = True

EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"
CELERY_TASK_ALWAYS_EAGER = True
CELERY_TASK_EAGER_PROPAGATES = True

STORAGES["staticfiles"]["BACKEND"] = (  # noqa: F405
    "django.contrib.staticfiles.storage.StaticFilesStorage"
)

CORS_ALLOWED_ORIGINS = list(
    {*CORS_ALLOWED_ORIGINS, "http://127.0.0.1:3000", "http://localhost:3000"}  # noqa: F405
)
CSRF_TRUSTED_ORIGINS = list(
    {*CSRF_TRUSTED_ORIGINS, "http://127.0.0.1:3000", "http://localhost:3000"}  # noqa: F405
)
JWT_COOKIE_SECURE = False
FRONTEND_ORIGIN = "http://127.0.0.1:3000"
