from __future__ import annotations

import logging
import subprocess
import tempfile
import urllib.error
import urllib.request
from pathlib import Path
from uuid import UUID

from django.conf import settings

from apps.catalog.parser import PayloadError, parse_products_payload

logger = logging.getLogger(__name__)


class OneCError(Exception):
    pass


class OneCClientError(OneCError):
    def __init__(self, status: int, message: str):
        super().__init__(message)
        self.status = status


class OneCTransientError(OneCError):
    pass


class OneCClient:
    def __init__(
        self,
        base_url: str | None = None,
        user: str | None = None,
        password: str | None = None,
        timeout: int | None = None,
        retries: int | None = None,
        backoff: float = 1.5,
        opener=None,
    ):
        self.base_url = (base_url or settings.ONEC_BASE_URL).rstrip("/")
        if not self.base_url:
            raise OneCError("Не задан ONEC_BASE_URL")
        self.user = user if user is not None else settings.ONEC_USER
        self.password = password if password is not None else settings.ONEC_PASSWORD
        self.timeout = timeout if timeout is not None else getattr(settings, "ONEC_TIMEOUT", 180)
        self.retries = retries if retries is not None else getattr(settings, "ONEC_RETRIES", 3)
        self.backoff = backoff
        self._opener = opener

    def fetch_raw(self, guid: UUID | str) -> bytes:
        url = f"{self.base_url}/products/{guid}"
        last_error: Exception | None = None
        for attempt in range(1, self.retries + 1):
            try:
                return self._get(url)
            except OneCTransientError as exc:
                last_error = exc
                logger.warning("1C transient error %s (attempt %s/%s)", exc, attempt, self.retries)
                if attempt < self.retries:
                    import time

                    time.sleep(self.backoff * attempt)
        raise OneCTransientError(str(last_error) if last_error else "1C unavailable")

    def fetch_products(self, guid: UUID | str) -> list[dict]:
        try:
            return parse_products_payload(self.fetch_raw(guid))
        except PayloadError as exc:
            raise OneCError(str(exc)) from exc

    def _open(self, request: urllib.request.Request):
        if self._opener is not None:
            return self._opener(request, timeout=self.timeout)
        password_mgr = urllib.request.HTTPPasswordMgrWithDefaultRealm()
        password_mgr.add_password(None, self.base_url, self.user or "", self.password or "")
        opener = urllib.request.build_opener(urllib.request.HTTPBasicAuthHandler(password_mgr))
        return opener.open(request, timeout=self.timeout)

    def _get(self, url: str) -> bytes:
        if self._opener is not None:
            return self._get_urllib(url)
        return self._get_curl(url)

    def _get_urllib(self, url: str) -> bytes:
        request = urllib.request.Request(
            url,
            headers={"Accept": "application/json", "User-Agent": "RiskShop/1.0"},
            method="GET",
        )
        try:
            with self._open(request) as response:
                status = getattr(response, "status", 200)
                if status >= 500:
                    raise OneCTransientError(f"HTTP {status}")
                if status >= 400:
                    raise OneCClientError(status, f"HTTP {status}")
                return response.read()
        except OneCError:
            raise
        except urllib.error.HTTPError as exc:
            if exc.code >= 500:
                raise OneCTransientError(f"HTTP {exc.code}") from exc
            raise OneCClientError(exc.code, f"HTTP {exc.code}") from exc
        except TimeoutError as exc:
            raise OneCTransientError("timeout") from exc
        except urllib.error.URLError as exc:
            reason = getattr(exc, "reason", None)
            raise OneCTransientError(str(reason) if reason else str(exc)) from exc

    def _get_curl(self, url: str) -> bytes:
        with tempfile.NamedTemporaryFile(prefix="onec-", suffix=".json", delete=False) as tmp:
            tmp_path = Path(tmp.name)
        try:
            result = subprocess.run(
                [
                    "curl",
                    "-sS",
                    "--http1.1",
                    "--max-time",
                    str(self.timeout),
                    "-u",
                    f"{self.user}:{self.password}",
                    "-H",
                    "Accept: application/json",
                    "-H",
                    "User-Agent: RiskShop/1.0",
                    "-o",
                    str(tmp_path),
                    "-w",
                    "%{http_code}",
                    url,
                ],
                capture_output=True,
                text=True,
                timeout=self.timeout + 15,
                check=False,
            )
            status_text = (result.stdout or "").strip()
            try:
                status = int(status_text)
            except ValueError:
                status = 0
            if result.returncode == 28:
                raise OneCTransientError("timeout")
            if result.returncode != 0 and status == 0:
                err = (result.stderr or result.stdout or f"curl {result.returncode}").strip()
                raise OneCTransientError(err)
            if status >= 500:
                raise OneCTransientError(f"HTTP {status}")
            if status >= 400:
                raise OneCClientError(status, f"HTTP {status}")
            return tmp_path.read_bytes()
        except subprocess.TimeoutExpired as exc:
            raise OneCTransientError("timeout") from exc
        finally:
            tmp_path.unlink(missing_ok=True)
