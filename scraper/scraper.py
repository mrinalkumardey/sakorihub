#!/usr/bin/env python3
"""
SakoriHub job scraper — assamcareer.com, axomjob.in, jobassam.in.

For every source it reads the newest posts (Blogger JSON feed / WordPress REST,
with a sitemap + HTML fallback), keeps only job notifications, structures them
into the SakoriHub schema (English + Assamese) with the DeepSeek API, and merges
them into data/jobs.json:

  * entries whose `source` is not "auto" are manual and never modified
  * duplicates (same title, same org + last date, similar title) are skipped
  * expired entries are kept permanently (for SEO / applicant reference); the
    opt-in --stale-days N and --max-auto N flags re-enable pruning / a cap
  * apply / notification links are taken from the article's own outbound links
    (any organisation's .gov.in/.nic.in/.org/.co.in/.in/.com portal, direct PDFs,
    Drive/Dropbox copies); aggregator, social and ad hosts are always rejected.
    When neither DeepSeek nor the extractor finds a link, the job is still
    published with https://sakorihub.com as the placeholder — the frontend shows
    "Link will be updated soon." for it instead of dropping the opening.
  * openings with no stated last date are also published: `last_date` becomes
    today + 30 days and `last_date_pending: true` tells the UI to show a neutral
    "date to be announced" label (plus "check official notification for exact
    last date" in the drawer) instead of a countdown.

Usage
    python scraper/scraper.py                    # full run (needs DEEPSEEK_API_KEY)
    python scraper/scraper.py --dry-run          # fetch + structure, write nothing
    python scraper/scraper.py --no-llm           # heuristic extraction only
    python scraper/scraper.py --validate-only    # schema check for CI

Environment (scraper/.env, real env or GitHub secrets)
    DEEPSEEK_API_KEY, DEEPSEEK_MODEL, DEEPSEEK_BASE_URL, DEEPSEEK_MAX_TOKENS,
    SAKORIHUB_OFFICIAL_HOSTS
"""
from __future__ import annotations

import argparse
import json
import logging
import os
import re
import sys
import time
import unicodedata
from dataclasses import dataclass, field
from datetime import date, timedelta
from difflib import SequenceMatcher
from pathlib import Path
from typing import Any, Iterable, Sequence
from urllib.parse import parse_qs, urljoin, urlparse

import requests
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parent.parent
JOBS_PATH = ROOT / "data" / "jobs.json"
ENV_PATH = Path(__file__).resolve().parent / ".env"

USER_AGENT = "SakoriHubBot/1.0 (+https://sakorihub.com; Assam job board aggregator)"
REQUEST_TIMEOUT = 40
POLITE_DELAY_SECONDS = 0.8
MAX_TEXT_CHARS = 7000
DEFAULT_DEEPSEEK_MODEL = "deepseek-chat"
DEFAULT_DEEPSEEK_BASE_URL = "https://api.deepseek.com"
# Assamese is token-hungry (Bengali script plus the English/Assamese twin fields), so a
# long notification needs real headroom for the JSON reply. Too small a budget truncates
# the response, which surfaces as json.JSONDecodeError("Unterminated string").
# 4096 is deepseek-chat's default output cap; 8192 is its hard ceiling.
DEFAULT_DEEPSEEK_MAX_TOKENS = 4096
MAX_DEEPSEEK_MAX_TOKENS = 8192
DEEPSEEK_MAX_TOKENS_STEP = 2048

VALID_CATEGORIES = ("Assam Govt", "Private & Banking", "Walk-in", "Central / PSU")
VALID_LEVELS = ("Graduate", "Post Graduate", "HS (10+2)", "HSLC (10th)", "Diploma", "ITI")

REQUIRED_KEYS = (
    "id", "title_en", "title_as", "organization", "category", "vacancies",
    "location", "qualification_level", "qualification_text_en",
    "qualification_text_as", "remuneration", "age_limit", "application_fee",
    "start_date", "last_date", "selection_process_en", "selection_process_as",
    "summary_en", "summary_as", "how_to_apply_en", "how_to_apply_as",
    "official_apply_url", "official_pdf_url", "posted_at",
)
LIST_KEYS = ("summary_en", "summary_as", "how_to_apply_en", "how_to_apply_as")
STRING_KEYS = tuple(key for key in REQUIRED_KEYS if key not in LIST_KEYS)

# Titles that are clearly not job openings.
SKIP_TITLE_KEYWORDS = (
    "admit card", "answer key", "result", "merit list", "cut off", "cut-off",
    "admission", "scholarship", "syllabus", "exam date", "exam pattern",
    "mock test", "counselling", "counseling", "hall ticket", "score card",
    "scorecard", "previous year", "answer-key", "exam guide",
)
JOB_TITLE_KEYWORDS = (
    "recruitment", "vacancy", "vacancies", "walk-in", "walk in", "hiring",
    "engagement", "apprentice", "trainee", "posts", "post", "apply online",
    "online apply", "notification",
)

log = logging.getLogger("sakorihub")


@dataclass(frozen=True)
class Source:
    name: str
    base_url: str
    kind: str  # "blogger" | "wordpress"
    body_selectors: tuple[str, ...] = ()
    sitemap_url: str | None = None


@dataclass
class RawPost:
    source: str
    title: str
    url: str
    published: str
    text: str
    html: str = field(default="", repr=False)
    links: list[str] = field(default_factory=list)
    labels: list[str] = field(default_factory=list)
    # Anchor text per outbound link, used to rank apply / notification candidates.
    link_labels: dict[str, str] = field(default_factory=dict)


@dataclass
class BuildContext:
    today: date
    official_hosts: set[str]
    allow_source_fallback: bool = False


@dataclass
class MergeStats:
    added: int = 0
    updated: int = 0
    skipped_manual: int = 0
    skipped_duplicate: int = 0
    pruned: int = 0


SOURCES: tuple[Source, ...] = (
    Source(
        name="assamcareer.com",
        base_url="https://www.assamcareer.com",
        kind="blogger",
        body_selectors=(".entry-content", ".post-body"),
        sitemap_url="https://www.assamcareer.com/sitemap.xml?page=1",
    ),
    Source(
        name="axomjob.in",
        base_url="https://www.axomjob.in",
        kind="blogger",
        body_selectors=(".post-body", ".entry-content"),
        sitemap_url="https://www.axomjob.in/sitemap.xml",
    ),
    Source(
        name="jobassam.in",
        base_url="https://jobassam.in",
        kind="wordpress",
        body_selectors=(".entry-content", ".post-content"),
        sitemap_url="https://jobassam.in/post-sitemap.xml",
    ),
)


# --------------------------------------------------------------------------- #
# Text helpers
# --------------------------------------------------------------------------- #

def load_env_file(path: Path = ENV_PATH) -> None:
    """Minimal .env loader (KEY=VALUE lines) so no extra dependency is needed."""
    if not path.exists():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value


def env_int(name: str, default: int) -> int:
    """Read an integer env var, falling back to the default when unset or invalid."""
    raw = os.environ.get(name, "").strip()
    if not raw:
        return default
    try:
        return int(raw)
    except ValueError:
        log.warning("[warn] %s=%r is not an integer, using %s", name, raw, default)
        return default


def clean_text(value: str) -> str:
    if not value:
        return ""
    text = unicodedata.normalize("NFC", str(value))
    text = text.replace("\u00a0", " ").replace("\u200b", "").replace("\ufeff", "")
    return re.sub(r"\s+", " ", text).strip()


def strip_tags(html: str) -> str:
    if not html:
        return ""
    return clean_text(BeautifulSoup(html, "html.parser").get_text(" "))


def html_to_text(html: str, limit: int = MAX_TEXT_CHARS) -> str:
    """Readable text for the LLM: drops scripts/media, keeps tables and lists."""
    if not html:
        return ""
    soup = BeautifulSoup(html, "html.parser")
    for tag in soup(["script", "style", "noscript", "iframe", "ins", "svg",
                     "img", "figure", "form", "button"]):
        tag.decompose()
    for br in soup.find_all("br"):
        br.replace_with("\n")
    lines = [clean_text(chunk) for chunk in soup.get_text("\n").splitlines()]
    return "\n".join(line for line in lines if line)[:limit]


def slugify(value: str, fallback: str = "job-opening", max_len: int = 60) -> str:
    text = unicodedata.normalize("NFKD", value or "")
    text = text.encode("ascii", "ignore").decode("ascii")
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", text).strip("-").lower()
    if len(slug) > max_len:
        slug = slug[:max_len].rstrip("-")
        if "-" in slug:
            slug = slug.rsplit("-", 1)[0]  # never cut a word in half
    return slug.strip("-") or fallback


NOISE_WORDS = re.compile(
    r"\b(?:20\d\d|19\d\d|recruitment|notification|apply online|online apply|"
    r"vacancy|vacancies|posts?|jobs?|offline|contractual|walk ?in|drive)\b",
    re.IGNORECASE,
)


def normalize_title(value: str) -> str:
    """Comparable form of a title: no years, no filler words, ASCII only."""
    text = unicodedata.normalize("NFKD", value or "")
    text = text.encode("ascii", "ignore").decode("ascii").lower()
    text = NOISE_WORDS.sub(" ", text)
    return re.sub(r"[^a-z0-9]+", " ", text).strip()


def similarity(left: str, right: str) -> float:
    if not left or not right:
        return 0.0
    return SequenceMatcher(None, left, right).ratio()


# --------------------------------------------------------------------------- #
# Date helpers
# --------------------------------------------------------------------------- #

MONTHS = {
    "january": 1, "jan": 1, "february": 2, "feb": 2, "march": 3, "mar": 3,
    "april": 4, "apr": 4, "may": 5, "june": 6, "jun": 6, "july": 7, "jul": 7,
    "august": 8, "aug": 8, "september": 9, "sep": 9, "sept": 9,
    "october": 10, "oct": 10, "november": 11, "nov": 11, "december": 12, "dec": 12,
}


def _safe_date(year: int, month: int, day: int) -> date | None:
    try:
        return date(year, month, day)
    except ValueError:
        return None


def parse_date_any(value: str) -> date | None:
    """Best-effort parser for the date formats Indian job posts use."""
    if not value:
        return None
    text = clean_text(value)

    match = re.search(r"\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b", text)
    if match:
        parsed = _safe_date(int(match[1]), int(match[2]), int(match[3]))
        if parsed:
            return parsed

    match = re.search(r"\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})\b", text)
    if match:
        parsed = _safe_date(int(match[3]), int(match[2]), int(match[1]))
        if parsed:
            return parsed

    match = re.search(r"\b(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]{3,9})\s*,?\s*(\d{4})\b", text)
    if match and match[2].lower() in MONTHS:
        parsed = _safe_date(int(match[3]), MONTHS[match[2].lower()], int(match[1]))
        if parsed:
            return parsed

    match = re.search(r"\b([A-Za-z]{3,9})\s+(\d{1,2})(?:st|nd|rd|th)?\s*,?\s*(\d{4})\b", text)
    if match and match[1].lower() in MONTHS:
        parsed = _safe_date(int(match[3]), MONTHS[match[1].lower()], int(match[2]))
        if parsed:
            return parsed

    return None


def parse_iso_date(value: str) -> str:
    """Strict YYYY-MM-DD passthrough; anything else becomes an empty string."""
    text = (value or "").strip()
    if re.fullmatch(r"\d{4}-\d{2}-\d{2}", text):
        year, month, day = (int(part) for part in text.split("-"))
        return text if _safe_date(year, month, day) else ""
    return ""


def find_label_value(text: str, labels: Sequence[str]) -> str:
    """
    Value following any of the given labels, e.g. 'Last Date : 22 Jan 2027'.

    Tolerant of Blogger/WordPress tables, where the label and the value often
    end up on separate lines and the colon may be missing.
    """
    ordered = sorted(labels, key=len, reverse=True)
    pattern = (
        r"(?:" + "|".join(re.escape(label) for label in ordered) + r")"
        r"\s*[:\-–=]?\s*"
        r"([^\n|]{2,120})"
    )
    match = re.search(pattern, text or "", re.IGNORECASE)
    return clean_text(match.group(1)) if match else ""


# --------------------------------------------------------------------------- #
# HTTP
# --------------------------------------------------------------------------- #

def build_session() -> requests.Session:
    session = requests.Session()
    session.headers.update({
        "User-Agent": USER_AGENT,
        "Accept": "application/json, text/html;q=0.9, */*;q=0.5",
        "Accept-Language": "en-IN,en;q=0.9,as;q=0.8",
    })
    return session


def http_get(session: requests.Session, url: str, *, as_json: bool = False, retries: int = 2) -> Any:
    last_error: Exception | None = None
    for attempt in range(retries + 1):
        try:
            response = session.get(url, timeout=REQUEST_TIMEOUT)
            response.raise_for_status()
            if as_json:
                return response.json()
            if not response.encoding or response.encoding.lower() == "iso-8859-1":
                response.encoding = response.apparent_encoding or "utf-8"
            return response.text
        except (requests.RequestException, ValueError) as error:
            last_error = error
            if attempt < retries:
                time.sleep(2 ** attempt)
    raise RuntimeError(f"GET {url} failed: {last_error}")


# --------------------------------------------------------------------------- #
# Link handling
# --------------------------------------------------------------------------- #

# Aggregators, social homepages, ad/tracker hosts and shorteners that must never
# be presented as an "official" application or notification link.
BLOCKED_HOSTS = (
    "assamcareer.com", "axomjob.in", "jobassam.in", "sakorihub.com",
    "blogspot.com", "google.com", "googleusercontent.com", "googlesyndication.com",
    "googletagmanager.com", "adservice.google.com", "doubleclick.net",
    "amazon-adsystem.com", "feedburner.com", "facebook.com", "twitter.com",
    "x.com", "instagram.com", "youtube.com", "youtu.be", "pinterest.com",
    "telegram.me", "t.me", "whatsapp.com", "wa.me", "linkedin.com",
    "play.google.com", "apps.apple.com", "l.facebook.com", "tinyurl.com", "bit.ly",
)
# Document hosts that stay usable even though their parent domain is blocked —
# notification PDFs are often shared as Google Drive / Docs files.
DOCUMENT_HOSTS = ("drive.google.com", "docs.google.com", "sheets.google.com", "sites.google.com")

# Any normal public destination is acceptable: banking, PSU, private and walk-in
# portals live on .com / .in / .co.in / .org.in as often as on .gov.in.
OFFICIAL_SUFFIXES = (
    ".gov.in", ".nic.in", ".ac.in", ".edu.in", ".res.in", ".mil.in",
    ".org.in", ".co.in", ".net.in", ".gen.in", ".firm.in", ".ind.in",
    ".org", ".in", ".com", ".net", ".gov", ".co", ".io", ".edu",
)

# Written when neither DeepSeek nor the extractor can find a real destination
# (offline walk-ins, email-only applications, newspaper ads). The frontend shows
# a "Link will be updated soon." note for this placeholder.
FALLBACK_LINK = "https://sakorihub.com"

# When the article states no last date (or says "Open"), the opening is still
# published: `last_date` is set to today + this window and `last_date_pending`
# tells the UI to show a neutral "date to be announced" label instead of a
# countdown that would be a guess.
PENDING_LAST_DATE_DAYS = 30


def host_of(url: str) -> str:
    host = (urlparse(url).netloc or "").lower()
    return host[4:] if host.startswith("www.") else host


def is_document_host(host: str) -> bool:
    return any(host == allowed or host.endswith("." + allowed) for allowed in DOCUMENT_HOSTS)


def is_blocked_host(host: str) -> bool:
    if is_document_host(host):
        return False
    return any(host == blocked or host.endswith("." + blocked) for blocked in BLOCKED_HOSTS)


def unwrap_redirect(url: str) -> str:
    """Blogger wraps outbound links in google.com/url?q=… or l.facebook.com/l.php?u=…"""
    parsed = urlparse(url)
    host = host_of(url)
    if (host.endswith("google.com") and parsed.path.startswith("/url")) or host == "l.facebook.com":
        query = parse_qs(parsed.query)
        for key in ("q", "u"):
            if query.get(key):
                return query[key][0]
    return url


def collect_links(html: str, base_url: str) -> tuple[list[str], dict[str, str]]:
    """Absolute http(s) links in the article (minus blocked hosts) + anchor text per URL."""
    if not html:
        return [], {}

    soup = BeautifulSoup(html, "html.parser")
    links: list[str] = []
    labels: dict[str, str] = {}

    for anchor in soup.find_all("a", href=True):
        url = unwrap_redirect(urljoin(base_url, str(anchor["href"]))).split("#")[0].strip()
        if not url.startswith(("http://", "https://")):
            continue
        host = host_of(url)
        if not host or is_blocked_host(host):
            continue
        if url not in labels:
            links.append(url)
            labels[url] = clean_text(anchor.get_text(" "))[:80]
        if len(links) >= 40:
            break

    return links, labels


def candidate_links(html: str, base_url: str) -> list[str]:
    """Absolute http(s) links in the article, minus aggregators / social / ads."""
    return collect_links(html, base_url)[0]


def is_official_url(url: str, extra_hosts: set[str] | None = None) -> bool:
    """
    True for any normal public destination that is not an aggregator, ad network,
    shortener or social homepage — including .gov.in/.nic.in/.edu.in, .org/.org.in,
    .co.in/.in/.com career portals and Drive/Dropbox document links.
    """
    host = host_of(url)
    if not host or "." not in host:
        return False
    if is_blocked_host(host):
        return False
    if is_document_host(host) or host.endswith(OFFICIAL_SUFFIXES):
        return True
    for extra in extra_hosts or set():
        if host == extra or host.endswith("." + extra):
            return True
    return False


# --------------------------------------------------------------------------- #
# Source parsers
# --------------------------------------------------------------------------- #

def feed_url_for(source: Source, limit: int) -> str:
    if source.kind == "blogger":
        return (
            f"{source.base_url}/feeds/posts/default"
            f"?alt=json&max-results={limit}&orderby=published"
        )
    return (
        f"{source.base_url}/wp-json/wp/v2/posts"
        f"?per_page={limit}&_fields=id,link,date,title,content,excerpt,categories"
    )


def _post_from_html(
    source: Source,
    title: str,
    url: str,
    published: str,
    html: str,
    labels: Sequence[str] = (),
) -> RawPost:
    links, link_labels = collect_links(html or "", url)
    return RawPost(
        source=source.name,
        title=title,
        url=url,
        published=published,
        text=html_to_text(html),
        html=html or "",
        links=links,
        labels=[clean_text(label) for label in labels if label],
        link_labels=link_labels,
    )


def parse_blogger_feed(payload: Any, source: Source) -> list[RawPost]:
    entries = (((payload or {}).get("feed") or {}).get("entry")) or []
    posts: list[RawPost] = []
    for entry in entries:
        title = clean_text(str(((entry.get("title") or {}).get("$t")) or ""))
        link = ""
        for candidate in entry.get("link") or []:
            if candidate.get("rel") == "alternate" and candidate.get("href"):
                link = str(candidate["href"])
                break
        if not title or not link:
            continue
        published_raw = str(((entry.get("published") or {}).get("$t")) or "")
        published = parse_iso_date(published_raw[:10]) or date.today().isoformat()
        html = str(
            ((entry.get("content") or {}).get("$t"))
            or ((entry.get("summary") or {}).get("$t"))
            or ""
        )
        labels = [str(item.get("term") or "") for item in (entry.get("category") or [])]
        posts.append(_post_from_html(source, title, link, published, html, labels))
    return posts


def parse_wordpress_posts(payload: Any, source: Source) -> list[RawPost]:
    posts: list[RawPost] = []
    for item in payload or []:
        if not isinstance(item, dict):
            continue
        title = strip_tags(str((item.get("title") or {}).get("rendered") or ""))
        link = str(item.get("link") or "")
        if not title or not link:
            continue
        published = parse_iso_date(str(item.get("date") or "")[:10]) or date.today().isoformat()
        html = str((item.get("content") or {}).get("rendered") or "")
        posts.append(_post_from_html(source, title, link, published, html))
    return posts


def fetch_posts_html_fallback(
    session: requests.Session,
    source: Source,
    limit: int,
) -> list[RawPost]:
    """Sitemap → newest article pages, used only when the JSON feed fails."""
    if not source.sitemap_url:
        return []

    log.warning("[%s] JSON feed unavailable, falling back to sitemap scraping", source.name)
    try:
        xml = http_get(session, source.sitemap_url)
    except RuntimeError as error:
        log.error("[%s] sitemap failed: %s", source.name, error)
        return []

    urls = re.findall(r"<loc>(.*?)</loc>", xml or "")
    if urls and all(url.endswith(".xml") for url in urls[:3]):
        nested: list[str] = []
        for child in urls[:3]:
            try:
                nested += re.findall(r"<loc>(.*?)</loc>", http_get(session, child) or "")
            except RuntimeError:
                continue
        urls = nested

    post_urls = [url for url in urls if re.search(r"/20\d\d/\d\d/", url)][:limit]
    posts: list[RawPost] = []

    for url in post_urls:
        try:
            html = http_get(session, url)
        except RuntimeError as error:
            log.warning("[%s] skip %s (%s)", source.name, url, error)
            continue

        soup = BeautifulSoup(html, "html.parser")
        title = ""
        for selector in ("h1.entry-title", "h1.post-title", "h1"):
            node = soup.select_one(selector)
            if node and node.get_text(strip=True):
                title = clean_text(node.get_text(" "))
                break
        if not title:
            continue

        body_html = ""
        for selector in source.body_selectors:
            node = soup.select_one(selector)
            if node:
                body_html = str(node)
                break
        if not body_html:
            body_html = str(soup.body or soup)

        published = ""
        meta = soup.select_one("time[datetime]") or soup.select_one(
            'meta[property="article:published_time"]'
        )
        if meta:
            raw = meta.get("datetime") or meta.get("content") or ""
            published = parse_iso_date(str(raw)[:10])

        posts.append(
            _post_from_html(
                source, title, url, published or date.today().isoformat(), body_html
            )
        )
        time.sleep(POLITE_DELAY_SECONDS)

    return posts


def enrich_post(
    session: requests.Session,
    source: Source,
    post: RawPost,
    min_text: int = 1200,
) -> RawPost:
    """
    Bloggers feeds often carry only an excerpt (no links, < 700 chars), while the
    apply/notification links live on the article page. Fetch the page when the
    feed content is thin and merge in the fuller text + links.
    """
    if post.links and len(post.text) >= min_text:
        return post

    try:
        html = http_get(session, post.url)
    except RuntimeError as error:
        log.warning("[%s] could not fetch %s (%s)", source.name, post.url, error)
        return post

    soup = BeautifulSoup(html, "html.parser")
    body_html = ""
    for selector in source.body_selectors:
        node = soup.select_one(selector)
        if node:
            body_html = str(node)
            break
    if not body_html:
        return post

    text = html_to_text(body_html)
    if len(text) < len(post.text):
        return post  # never replace better feed content with worse page content

    page_links, page_labels = collect_links(body_html, post.url)
    merged_links = list(post.links) + [url for url in page_links if url not in post.links]
    merged_labels = {**page_labels, **post.link_labels}
    time.sleep(0.4)  # be polite to the source site

    return RawPost(
        source=post.source,
        title=post.title,
        url=post.url,
        published=post.published,
        text=text,
        html=body_html,
        links=merged_links[:40],
        labels=post.labels,
        link_labels=merged_labels,
    )


def fetch_posts(session: requests.Session, source: Source, limit: int) -> list[RawPost]:
    url = feed_url_for(source, limit)
    try:
        payload = http_get(session, url, as_json=True)
        posts = (
            parse_blogger_feed(payload, source)
            if source.kind == "blogger"
            else parse_wordpress_posts(payload, source)
        )
        if posts:
            return posts[:limit]
        log.warning("[%s] feed returned no usable posts", source.name)
    except (RuntimeError, ValueError) as error:
        log.warning("[%s] feed failed: %s", source.name, error)
    return fetch_posts_html_fallback(session, source, limit)


def looks_like_job(post: RawPost) -> bool:
    """Cheap pre-filter before spending an LLM call on a post."""
    title = post.title.lower()
    if any(keyword in title for keyword in SKIP_TITLE_KEYWORDS):
        return False
    if any(keyword in title for keyword in JOB_TITLE_KEYWORDS):
        return True
    body = post.text.lower()
    return "last date" in body and bool(re.search(r"\b\d[\d,]*\s*(?:posts?|vacanc)", body))


# --------------------------------------------------------------------------- #
# DeepSeek structuring
# --------------------------------------------------------------------------- #

DEEPSEEK_SYSTEM_PROMPT = """You are the structuring engine for SakoriHub (sakorihub.com), a job board for Assam and Northeast India.
You receive one scraped job-notification article and return a single JSON object that fills SakoriHub's job schema.

Return ONLY JSON, no markdown, with exactly these keys:
{
  "is_job": true,
  "title_en": "post name, e.g. Junior Assistant (Grade III)",
  "title_as": "the same title in natural Assamese (Bengali script)",
  "organization": "hiring organisation, e.g. District Judiciary, Kamrup (Metro)",
  "category": "Assam Govt | Private & Banking | Walk-in | Central / PSU",
  "vacancies": "e.g. 18 Posts",
  "location": "district or city in Assam / Northeast India, e.g. Guwahati",
  "qualification_level": "Graduate | Post Graduate | HS (10+2) | HSLC (10th) | Diploma | ITI",
  "qualification_text_en": "one sentence",
  "qualification_text_as": "the same sentence in Assamese",
  "remuneration": "pay scale, e.g. ₹14,000 – ₹60,500 + GP ₹6,200",
  "age_limit": "e.g. 18 – 40 years (relaxation as per govt norms)",
  "application_fee": "e.g. ₹250 (General) / ₹150 (SC/ST/OBC), or No application fee",
  "start_date": "YYYY-MM-DD application opening date",
  "last_date": "YYYY-MM-DD application closing date",
  "selection_process_en": "e.g. Written Test + Computer Skill Test",
  "selection_process_as": "the same in Assamese",
  "summary_en": ["3 short factual bullets"],
  "summary_as": ["the same 3 bullets in Assamese"],
  "how_to_apply_en": ["3 short steps"],
  "how_to_apply_as": ["the same 3 steps in Assamese"],
  "official_apply_url": "URL copied from the candidate links, or empty string",
  "official_pdf_url": "URL copied from the candidate links, or empty string"
}

Rules:
- If the article is not a job opening (admit card, result, admission, scholarship, exam news, scheme news), return {"is_job": false}.
- category: "Walk-in" for walk-in interviews; "Assam Govt" for Assam state departments, districts, courts and state corporations; "Central / PSU" for central government, Railways, SSC, UPSC, RBI, NABARD, central PSUs; "Private & Banking" for private companies and private banks.
- qualification_level must be exactly one of the six strings above.
- dates must be the real dates from the article; never invent one. If the last date is missing or says "Open", return an empty string for last_date — SakoriHub still publishes the job and shows a "check official notification for exact last date" note.
- vacancies must look like "18 Posts". Use "As per notification" when the count is not given.
- Assamese fields must be natural Assamese in Bengali script, with Assamese numerals (০-৯), matching this style: "গুৱাহাটীত জুনিয়ৰ সহায়ক পদৰ বাবে ১৮টা খালী পদ।"
- summary: at most 3 bullets, each under 180 characters, factual, no marketing language.
- how_to_apply: at most 3 steps, each under 160 characters.
- official_apply_url and official_pdf_url MUST be copied from the candidate links in the user message. Never invent or guess a URL. Any organisation's own portal counts (a bank, company, PSU, university or state department on .com / .in / .co.in / .org.in as well as .gov.in is fine), including direct .pdf links and Google Drive / Dropbox copies of the notification. Aggregator, social-media and ad links are already removed from the list. If no suitable link exists (offline or walk-in interview, email-only application, newspaper ad), return an empty string — SakoriHub shows a "link coming soon" fallback.
- official_apply_url is where the candidate actually applies (online form / registration / careers page); official_pdf_url is the notification or advertisement document. When only one link exists, use it for official_apply_url and leave official_pdf_url empty.
- Respond in English for *_en fields and in Assamese for *_as fields."""


def format_candidate_links(post: RawPost) -> str:
    """Every outbound link of the article, with its anchor text, for the LLM."""
    if not post.links:
        return "- (none)"

    lines = []
    for url in post.links:
        anchor = clean_text(post.link_labels.get(url, ""))
        lines.append(f"- {url}" + (f"   [anchor: {anchor}]" if anchor else ""))
    return "\n".join(lines)


def build_user_prompt(post: RawPost, today: date) -> str:
    labels = ", ".join(post.labels) if post.labels else "(none)"
    return (
        f"Today's date is {today.isoformat()}.\n"
        f"Source site: {post.source}\n"
        f"Article URL: {post.url}\n"
        f"Article title: {post.title}\n"
        f"Published: {post.published}\n"
        f"Source labels: {labels}\n\n"
        f"All outbound links found in the article (aggregator, social and ad links "
        f"are already removed; pick official_apply_url / official_pdf_url from this "
        f"list, or leave them empty when nothing fits):\n"
        f"{format_candidate_links(post)}\n\n"
        f"Article text:\n\"\"\"\n{post.text}\n\"\"\""
    )


def call_deepseek(
    post: RawPost,
    *,
    api_key: str,
    model: str,
    base_url: str,
    today: date,
    max_tokens: int = DEFAULT_DEEPSEEK_MAX_TOKENS,
    attempts: int = 3,
) -> dict[str, Any] | None:
    """One chat-completion call; returns the parsed JSON object or None."""
    token_budget = max(1024, min(max_tokens, MAX_DEEPSEEK_MAX_TOKENS))
    payload = {
        "model": model,
        "messages": [
            {"role": "system", "content": DEEPSEEK_SYSTEM_PROMPT},
            {"role": "user", "content": build_user_prompt(post, today)},
        ],
        "temperature": 0.2,
        "max_tokens": token_budget,
        "response_format": {"type": "json_object"},
        "stream": False,
    }
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }
    endpoint = f"{base_url.rstrip('/')}/chat/completions"

    for attempt in range(attempts):
        payload["max_tokens"] = token_budget
        try:
            response = requests.post(
                endpoint, json=payload, headers=headers, timeout=120
            )
            if response.status_code in (429, 500, 502, 503, 504):
                wait = 2 ** attempt * 2
                log.warning(
                    "[deepseek] %s from API, retrying in %ss (attempt %s/%s)",
                    response.status_code, wait, attempt + 1, attempts,
                )
                time.sleep(wait)
                continue
            response.raise_for_status()
            content = response.json()["choices"][0]["message"]["content"]
            return json.loads(content)
        except json.JSONDecodeError as error:
            # Truncated reply (e.g. "Unterminated string"): give the next attempt
            # a larger output budget instead of repeating the same cut-off request.
            if attempt + 1 >= attempts:
                log.warning(
                    "[deepseek] incomplete JSON at max_tokens=%s (%s); out of attempts",
                    token_budget, error,
                )
                break

            next_budget = min(token_budget + DEEPSEEK_MAX_TOKENS_STEP, MAX_DEEPSEEK_MAX_TOKENS)
            log.warning(
                "[deepseek] incomplete JSON at max_tokens=%s (%s); retrying with max_tokens=%s",
                token_budget, error, next_budget,
            )
            token_budget = next_budget
            time.sleep(2 ** attempt)
        except (requests.RequestException, KeyError, IndexError, TypeError) as error:
            log.warning("[deepseek] attempt %s/%s failed: %s", attempt + 1, attempts, error)
            time.sleep(2 ** attempt)

    return None


# --------------------------------------------------------------------------- #
# Normalisation of the structured payload
# --------------------------------------------------------------------------- #

def normalize_category(value: str) -> str:
    text = clean_text(value).lower()
    for category in VALID_CATEGORIES:
        if text == category.lower():
            return category
    if "walk" in text:
        return "Walk-in"
    if any(key in text for key in ("central", "psu", "railway", "ssc", "upsc", "rbi", "nabard", "insurance", "defence", "defense", "army", "navy")):
        return "Central / PSU"
    if any(key in text for key in ("bank", "private", "pvt", "company", "ltd", "limited")):
        return "Private & Banking"
    if any(key in text for key in ("assam", "state", "district", "panchayat", "court", "judiciary")):
        return "Assam Govt"
    return "Assam Govt"


def normalize_level(value: str) -> str:
    text = clean_text(value).lower()
    for level in VALID_LEVELS:
        if text == level.lower():
            return level
    if any(key in text for key in ("post graduate", "postgraduate", "master", "mba", "pgdm", "m.tech", "m.sc", "m.com", "phd")):
        return "Post Graduate"
    if "diploma" in text:
        return "Diploma"
    if "iti" in text or "trade certificate" in text:
        return "ITI"
    if any(key in text for key in ("10+2", "12th", "higher secondary", "hsslc", "senior secondary")) or text in ("hs", "h.s"):
        return "HS (10+2)"
    if any(key in text for key in ("10th", "hslc", "matric", "class 10", "sslc")):
        return "HSLC (10th)"
    if any(key in text for key in ("graduate", "bachelor", "degree", "b.tech", "b.sc", "b.com", "b.a")):
        return "Graduate"
    return "Graduate"


def to_string_list(value: Any, limit: int = 5) -> list[str]:
    """Accepts a list or a textarea-ish string and returns clean, short strings."""
    if isinstance(value, str):
        parts = re.split(r"\n+|(?:^|\s)[•\-*]\s+", value)
    elif isinstance(value, (list, tuple)):
        parts = [str(item) for item in value if item is not None]
    else:
        parts = []
    items = [clean_text(part) for part in parts]
    return [item for item in items if item][:limit]


def resolve_official_link(
    candidate: str,
    post: RawPost,
    extra_hosts: set[str] | None = None,
) -> str:
    """
    Validate a URL DeepSeek picked: it must be an acceptable destination *and*
    trace back to the article (exact link, or the same host after normalisation
    such as www / trailing slash / tracking params) so the model cannot invent a
    domain that never appeared in the source.
    """
    url = clean_text(candidate)
    if not url.startswith(("http://", "https://")):
        return ""
    if not is_official_url(url, extra_hosts):
        return ""
    if url in post.links:
        return url
    host = host_of(url)
    if any(host == host_of(link) for link in post.links):
        return url
    return ""


APPLY_HINTS = (
    "apply", "application", "registration", "register", "online form",
    "careers", "career", "recruitment portal",
)
NOTICE_HINTS = (
    "notification", "advertisement", "advt", "notice", "download", "pdf",
    "prospectus", "detailed",
)
WEAK_ANCHORS = ("click here", "here", "link", "view", "apply now", "apply online")


def looks_like_document(url: str) -> bool:
    """Direct PDFs plus the Drive / Dropbox links people use for notification copies."""
    parsed = urlparse(url)
    path = (parsed.path or "").lower()
    if path.endswith(".pdf") or ".pdf" in path:
        return True
    host = host_of(url)
    if host in ("drive.google.com", "docs.google.com", "dl.dropboxusercontent.com"):
        return True
    return "dropbox.com" in host and "/s/" in path


def rank_official_links(
    post: RawPost,
    extra_hosts: set[str] | None = None,
) -> list[tuple[int, bool, str]]:
    """
    Score every acceptable link of the article for use as apply / notification
    URL. Returns `(score, is_document, url)` sorted best-first; ties keep the
    order in which the links appear in the article.
    """
    ranked: list[tuple[int, bool, str, int]] = []

    for index, url in enumerate(post.links):
        if not is_official_url(url, extra_hosts):
            continue

        anchor = post.link_labels.get(url, "")
        haystack = f"{url} {anchor}".lower()
        is_doc = looks_like_document(url)

        score = 0
        if is_doc:
            score += 3
        if any(hint in haystack for hint in APPLY_HINTS):
            score += 2
        if any(hint in haystack for hint in NOTICE_HINTS):
            score += 2
        if any(hint in haystack for hint in ("recruit", "vacanc", "job", "post")):
            score += 1
        if anchor.strip().lower() in WEAK_ANCHORS:
            score += 1

        ranked.append((score, is_doc, url, index))

    ranked.sort(key=lambda item: (-item[0], item[3]))
    return [(score, is_doc, url) for score, is_doc, url, _ in ranked]


def build_job(
    structured: dict[str, Any] | None,
    post: RawPost,
    context: BuildContext,
) -> tuple[dict[str, Any] | None, str]:
    """Turn a structured payload into a SakoriHub job, or explain why it was skipped."""
    if not isinstance(structured, dict):
        return None, "no structured payload"
    if structured.get("is_job") is False:
        return None, "not a job opening"

    last_date = parse_date_any(str(structured.get("last_date") or "")) or parse_date_any(
        find_label_value(
            post.text,
            ("last date", "last date of application", "closing date", "last date to apply"),
        )
    )

    last_date_pending = False
    if last_date is None:
        # No usable date in the article: keep the opening and mark it pending so
        # the UI shows "check official notification for exact last date".
        last_date_pending = True
        last_date = context.today + timedelta(days=PENDING_LAST_DATE_DAYS)
    elif last_date < context.today:
        return None, f"already closed ({last_date.isoformat()})"

    start_date = (
        parse_date_any(str(structured.get("start_date") or ""))
        or parse_date_any(find_label_value(post.text, ("start date", "starting date", "application start date", "apply from")))
    )
    if not start_date or start_date > last_date:
        # Fall back to the day the post was published (stable across runs), then today.
        posted = parse_date_any(post.published)
        start_date = min(posted or context.today, last_date)

    ranked = rank_official_links(post, context.official_hosts)

    # Links DeepSeek chose (validated), then the article's own best candidates.
    apply_url = resolve_official_link(
        str(structured.get("official_apply_url") or ""), post, context.official_hosts
    )
    pdf_url = resolve_official_link(
        str(structured.get("official_pdf_url") or ""), post, context.official_hosts
    )

    if not apply_url:
        apply_url = next((url for _, is_doc, url in ranked if not is_doc), "")
    if not apply_url:
        apply_url = next((url for _, _, url in ranked), "")

    if not pdf_url:
        pdf_url = next((url for _, is_doc, url in ranked if is_doc and url != apply_url), "")
    if not pdf_url:
        pdf_url = next((url for _, _, url in ranked if url != apply_url), "")

    if not apply_url:
        # Offline walk-in, email-only application or a newspaper ad: publish the
        # job anyway and let the frontend show the "link coming soon" note.
        apply_url = post.url if context.allow_source_fallback else FALLBACK_LINK
        pdf_url = pdf_url or apply_url
    elif not pdf_url:
        pdf_url = apply_url

    title_en = clean_text(str(structured.get("title_en") or post.title)) or post.title
    title_as = clean_text(str(structured.get("title_as") or ""))
    organization = clean_text(str(structured.get("organization") or "")) or "Not specified"

    vacancies = clean_text(str(structured.get("vacancies") or ""))
    if not vacancies:
        vacancies = "As per notification"
    elif re.fullmatch(r"[\d,]+", vacancies):
        vacancies = f"{vacancies} Posts"

    summary_en = to_string_list(structured.get("summary_en"), limit=3)
    if not summary_en:
        summary_en = [
            f"{vacancies} for {title_en} at {organization}.",
            f"Last date to apply: {last_date.strftime('%d %B %Y')}.",
        ]
    summary_as = to_string_list(structured.get("summary_as"), limit=3) or list(summary_en)

    how_to_en = to_string_list(structured.get("how_to_apply_en"), limit=3)
    if not how_to_en:
        how_to_en = [
            "Read the official notification carefully.",
            "Fill the application form before the last date.",
            "Keep the submitted form or acknowledgement safe.",
        ]
    how_to_as = to_string_list(structured.get("how_to_apply_as"), limit=3) or list(how_to_en)

    qualification_en = (
        clean_text(str(structured.get("qualification_text_en") or ""))
        or "As per the official notification."
    )
    qualification_as = clean_text(str(structured.get("qualification_text_as") or "")) or qualification_en
    selection_en = (
        clean_text(str(structured.get("selection_process_en") or ""))
        or "As per the official notification."
    )
    selection_as = clean_text(str(structured.get("selection_process_as") or "")) or selection_en

    job: dict[str, Any] = {
        "id": slugify(title_en),
        "title_en": title_en,
        "title_as": title_as or title_en,
        "organization": organization,
        "category": normalize_category(str(structured.get("category") or "")),
        "vacancies": vacancies,
        "location": clean_text(str(structured.get("location") or "")) or "Assam",
        "qualification_level": normalize_level(str(structured.get("qualification_level") or "")),
        "qualification_text_en": qualification_en,
        "qualification_text_as": qualification_as,
        "remuneration": clean_text(str(structured.get("remuneration") or "")) or "As per notification",
        "age_limit": clean_text(str(structured.get("age_limit") or "")) or "As per notification",
        "application_fee": clean_text(str(structured.get("application_fee") or "")) or "As per notification",
        "start_date": start_date.isoformat(),
        "last_date": last_date.isoformat(),
        **({"last_date_pending": True} if last_date_pending else {}),
        "selection_process_en": selection_en,
        "selection_process_as": selection_as,
        "summary_en": summary_en,
        "summary_as": summary_as,
        "how_to_apply_en": how_to_en,
        "how_to_apply_as": how_to_as,
        "official_apply_url": apply_url,
        "official_pdf_url": pdf_url,
        "posted_at": parse_iso_date(post.published) or context.today.isoformat(),
        "source": "auto",
    }
    return job, "ok"


# --------------------------------------------------------------------------- #
# Heuristic structuring (--no-llm / dry-run without an API key)
# --------------------------------------------------------------------------- #

DISTRICT_NAMES = (
    "Guwahati", "Dispur", "Kamrup", "Jorhat", "Silchar", "Cachar", "Duliajan",
    "Dibrugarh", "Tinsukia", "Tezpur", "Sonitpur", "Nagaon", "Golaghat", "Sivasagar",
    "Lakhimpur", "Dhemaji", "Barpeta", "Bongaigaon", "Dhubri", "Kokrajhar", "Nalbari",
    "Morigaon", "Hojai", "Karimganj", "Hailakandi", "Karbi Anglong", "Dima Hasao",
    "Shillong", "Imphal", "Agartala", "Aizawl", "Itanagar", "Kohima", "Gangtok",
)

CENTRAL_KEYWORDS = (
    "rrb", "railway", "ssc", "upsc", "ntpc", "crpf", "bsf", "itbp", "army", "navy",
    "air force", "isro", "drdo", "nabard", "rbi", "sebi", "uiic", "lic", "insurance",
    "oil india", "ongc", "ntpc", "sail", "nbcc", "central government", "psu",
    "indian statistical institute", "iit", "nit", "aiims",
)


def guess_organization(title: str) -> str:
    head = re.split(r"\b(?:recruitment|vacancy|vacancies|apply online|notification)\b", title, maxsplit=1, flags=re.IGNORECASE)[0]
    candidate = clean_text(head).strip(" -–:|,")
    return candidate[:120] if len(candidate) >= 3 else "Not specified"


def guess_category(post: RawPost) -> str:
    haystack = f"{post.title} {' '.join(post.labels)}".lower()
    if "walk-in" in haystack or "walk in" in haystack or "walkin" in haystack:
        return "Walk-in"
    if any(key in haystack for key in CENTRAL_KEYWORDS):
        return "Central / PSU"
    if any(key in haystack for key in ("bank", "private", "pvt", "company", "ltd")):
        return "Private & Banking"
    return "Assam Govt"


def guess_location(text: str) -> str:
    for district in DISTRICT_NAMES:
        if re.search(rf"\b{re.escape(district)}\b", text or "", re.IGNORECASE):
            return district
    return "Assam"


def heuristic_structure(post: RawPost) -> dict[str, Any]:
    """Regex-only extraction: enough to preview a run without an API key."""
    text = post.text

    organization = find_label_value(
        text, ("organization", "organisation", "department", "recruiting body", "institution", "name of the organization")
    ) or guess_organization(post.title)

    vacancies = find_label_value(
        text, ("no of posts", "no. of posts", "number of posts", "total posts", "no of vacancy", "no. of vacancy", "vacancies")
    )
    if not vacancies:
        match = re.search(r"\b(\d[\d,]*)\s*(?:posts?|vacanc\w*)\b", f"{post.title} {text}", re.IGNORECASE)
        vacancies = f"{match.group(1)} Posts" if match else ""

    qualification = find_label_value(text, ("qualification", "educational qualification", "minimum qualification", "eligibility"))
    age_limit = find_label_value(text, ("age limit", "upper age limit", "age as on"))
    fee = find_label_value(text, ("application fee", "fee"))
    pay = find_label_value(text, ("salary", "pay scale", "pay band", "remuneration", "stipend"))

    return {
        "is_job": True,
        "title_en": post.title,
        "title_as": "",
        "organization": organization,
        "category": guess_category(post),
        "vacancies": vacancies,
        "location": guess_location(f"{post.title} {text}"),
        "qualification_level": normalize_level(qualification or text),
        "qualification_text_en": qualification or "As per the official notification.",
        "qualification_text_as": "",
        "remuneration": pay or "As per notification",
        "age_limit": age_limit or "As per notification",
        "application_fee": fee or "As per notification",
        "start_date": find_label_value(text, ("start date", "starting date", "application start date")),
        "last_date": find_label_value(text, ("last date", "last date of application", "closing date", "last date to apply")),
        "selection_process_en": find_label_value(text, ("selection process", "mode of selection")) or "As per the official notification.",
        "selection_process_as": "",
        "summary_en": [],
        "summary_as": [],
        "how_to_apply_en": [],
        "how_to_apply_as": [],
        "official_apply_url": "",
        "official_pdf_url": "",
    }


# --------------------------------------------------------------------------- #
# Dedupe + merge
# --------------------------------------------------------------------------- #

MUTABLE_FIELDS = (
    "last_date", "start_date", "vacancies", "remuneration", "age_limit",
    "application_fee", "official_apply_url", "official_pdf_url",
)


def job_fingerprint(job: dict[str, Any]) -> tuple[str, str]:
    return (
        normalize_title(str(job.get("title_en") or "")),
        normalize_title(str(job.get("organization") or "")),
    )


NUMERIC_TOKEN_RE = re.compile(r"\b(?:\d+|i{1,3}|iv|v|vi{1,3}|ix|x|xi{1,3}|xii)\b")


def numeric_tokens(title_norm: str) -> set[str]:
    """Digits and roman numerals in a normalised title (grade numbers etc.)."""
    return set(NUMERIC_TOKEN_RE.findall(title_norm))


def numbers_conflict(left_title: str, right_title: str) -> bool:
    """'Junior Assistant (Grade III)' vs '… (Grade IV)' are different posts."""
    left_tokens = numeric_tokens(left_title)
    right_tokens = numeric_tokens(right_title)
    return bool(left_tokens and right_tokens and left_tokens != right_tokens)


def find_duplicate(
    candidate: dict[str, Any],
    pool: Iterable[dict[str, Any]],
) -> dict[str, Any] | None:
    """
    Duplicate when any of these hold:
      1. identical normalised title and a matching org (or closing date)
      2. same closing date and a matching org
      3. near-identical title and org (similarity based)

    Titles whose numbers differ (Grade III vs Grade IV) are never treated as
    duplicates, and the best fuzzy match wins when several are close.
    """
    cand_title, cand_org = job_fingerprint(candidate)
    cand_last = str(candidate.get("last_date") or "")
    best: tuple[float, dict[str, Any]] | None = None

    for existing in pool:
        existing_title, existing_org = job_fingerprint(existing)
        org_sim = similarity(cand_org, existing_org)
        same_date = bool(cand_last) and cand_last == str(existing.get("last_date") or "")

        if cand_title and cand_title == existing_title and (org_sim >= 0.5 or same_date):
            return existing

        if numbers_conflict(cand_title, existing_title):
            continue

        if same_date and org_sim >= 0.85:
            return existing

        title_sim = similarity(cand_title, existing_title)
        if title_sim >= 0.88 and org_sim >= 0.85:
            score = title_sim * 0.7 + org_sim * 0.3
            if best is None or score > best[0]:
                best = (score, existing)

    return best[1] if best else None


def ensure_unique_id(job: dict[str, Any], taken: set[str]) -> None:
    base = str(job.get("id") or "job-opening")
    candidate = base
    suffix = 2
    while candidate in taken:
        candidate = f"{base}-{suffix}"
        suffix += 1
    job["id"] = candidate
    taken.add(candidate)


def merge_jobs(
    existing: list[dict[str, Any]],
    incoming: list[dict[str, Any]],
    *,
    today: date,
    max_auto: int,
    stale_days: int,
) -> tuple[list[dict[str, Any]], MergeStats]:
    """
    Merge scraped jobs into the dataset.

    Anything that is not `source == "auto"` counts as manual: it is never
    edited, deduplicated against or pruned.

    Expired entries are kept forever by default; `stale_days > 0` and
    `max_auto > 0` are opt-in clean-up switches (CLI: --stale-days / --max-auto).
    """
    stats = MergeStats()
    manual = [job for job in existing if job.get("source") != "auto"]
    auto = [job for job in existing if job.get("source") == "auto"]
    taken_ids = {str(job.get("id")) for job in manual + auto}

    for candidate in incoming:
        if find_duplicate(candidate, manual) is not None:
            stats.skipped_manual += 1
            continue

        duplicate = find_duplicate(candidate, auto)
        if duplicate is not None:
            changed = False
            for field in MUTABLE_FIELDS:
                if (
                    field in ("last_date", "start_date")
                    and candidate.get("last_date_pending")
                    and duplicate.get("last_date_pending")
                ):
                    # Both are placeholders: keep the original window so the file
                    # does not churn every run just because "today + 30" moved.
                    continue
                new_value = candidate.get(field)
                if new_value and new_value != duplicate.get(field):
                    duplicate[field] = new_value
                    changed = True
            if not candidate.get("last_date_pending") and duplicate.get("last_date_pending"):
                # A later scrape found the confirmed date: drop the pending marker.
                duplicate.pop("last_date_pending", None)
                changed = True
            if changed:
                stats.updated += 1
            else:
                stats.skipped_duplicate += 1
            continue

        ensure_unique_id(candidate, taken_ids)
        auto.append(candidate)
        stats.added += 1

    # Expired entries are kept permanently by default (stale_days <= 0), so the
    # archive stays available for SEO and applicant reference. Passing
    # --stale-days N re-enables pruning for a manual clean-up.
    fresh: list[dict[str, Any]] = list(auto)
    if stale_days > 0:
        cutoff = today - timedelta(days=stale_days)
        fresh = []
        for job in auto:
            last_iso = parse_iso_date(str(job.get("last_date") or ""))
            if last_iso and date.fromisoformat(last_iso) < cutoff:
                stats.pruned += 1
                continue
            fresh.append(job)

    fresh.sort(key=lambda job: (str(job.get("last_date") or "9999-12-31"), str(job.get("posted_at") or "")))
    if max_auto > 0 and len(fresh) > max_auto:
        stats.pruned += len(fresh) - max_auto
        fresh = fresh[:max_auto]

    return manual + fresh, stats


# --------------------------------------------------------------------------- #
# Validation (also used by CI: --validate-only)
# --------------------------------------------------------------------------- #

def validate_jobs(jobs: Any) -> list[str]:
    if not isinstance(jobs, list):
        return ["data/jobs.json must contain an array"]

    problems: list[str] = []
    seen_ids: set[str] = set()

    for index, job in enumerate(jobs):
        label = f"[{index}] {job.get('id') if isinstance(job, dict) else '?'}"
        if not isinstance(job, dict):
            problems.append(f"{label}: entry is not an object")
            continue

        for key in REQUIRED_KEYS:
            if key not in job:
                problems.append(f"{label}: missing {key}")

        for key in STRING_KEYS:
            value = job.get(key)
            if not isinstance(value, str) or not value.strip():
                problems.append(f"{label}: {key} must be a non-empty string")

        for key in LIST_KEYS:
            value = job.get(key)
            if not isinstance(value, list) or not value or not all(isinstance(item, str) and item.strip() for item in value):
                problems.append(f"{label}: {key} must be a non-empty list of strings")

        if job.get("category") not in VALID_CATEGORIES:
            problems.append(f"{label}: invalid category {job.get('category')!r}")

        for key in ("start_date", "last_date", "posted_at"):
            value = job.get(key)
            if isinstance(value, str) and not parse_iso_date(value):
                problems.append(f"{label}: {key} must be a YYYY-MM-DD date")

        if job.get("last_date") and job.get("start_date") and str(job["last_date"]) < str(job["start_date"]):
            problems.append(f"{label}: last_date is before start_date")

        source = job.get("source")
        if source is not None and source not in ("manual", "auto"):
            problems.append(f"{label}: source must be 'manual' or 'auto'")

        pending_flag = job.get("last_date_pending")
        if pending_flag is not None and not isinstance(pending_flag, bool):
            problems.append(f"{label}: last_date_pending must be true or false")

        job_id = str(job.get("id") or "")
        if job_id in seen_ids:
            problems.append(f"{label}: duplicate id")
        seen_ids.add(job_id)

    return problems


# --------------------------------------------------------------------------- #
# CLI
# --------------------------------------------------------------------------- #

def load_jobs() -> list[dict[str, Any]]:
    with JOBS_PATH.open(encoding="utf-8") as handle:
        data = json.load(handle)
    if not isinstance(data, list):
        raise SystemExit("data/jobs.json must contain an array")
    return data


def write_jobs(jobs: list[dict[str, Any]]) -> None:
    """Atomic write with LF line endings so diffs are identical on Windows/Linux."""
    temp_path = JOBS_PATH.with_suffix(".json.tmp")
    with temp_path.open("w", encoding="utf-8", newline="\n") as handle:
        json.dump(jobs, handle, ensure_ascii=False, indent=2)
        handle.write("\n")
    temp_path.replace(JOBS_PATH)


def parse_args(argv: Sequence[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Scrape Assam & Northeast job openings into data/jobs.json"
    )
    parser.add_argument("--limit", type=int, default=8, help="max posts to inspect per source (default: 8)")
    parser.add_argument("--sites", default="", help="comma separated subset, e.g. assamcareer.com,jobassam.in")
    parser.add_argument("--dry-run", action="store_true", help="fetch and structure, but do not write data/jobs.json")
    parser.add_argument("--no-llm", action="store_true", help="skip DeepSeek and use heuristic extraction")
    parser.add_argument("--allow-source-fallback", action="store_true", help="use the source article URL when no apply link is found (instead of the https://sakorihub.com placeholder)")
    parser.add_argument("--official-host", action="append", default=[], help="extra host treated as official (repeatable)")
    parser.add_argument("--max-auto", type=int, default=0, help="cap auto-scraped entries kept (0 = no cap, default)")
    parser.add_argument("--stale-days", type=int, default=0, help="prune auto entries closed more than N days ago (0 = keep expired entries forever, default)")
    parser.add_argument("--validate-only", action="store_true", help="validate data/jobs.json and exit")
    parser.add_argument("--verbose", "-v", action="store_true", help="debug logging")
    return parser.parse_args(argv)


def main(argv: Sequence[str] | None = None) -> int:
    args = parse_args(argv)
    logging.basicConfig(
        level=logging.DEBUG if args.verbose else logging.INFO,
        format="%(message)s",
        stream=sys.stdout,
    )
    load_env_file()

    if args.validate_only:
        try:
            problems = validate_jobs(load_jobs())
        except (OSError, json.JSONDecodeError, SystemExit) as error:
            log.error("[validate] could not read data/jobs.json: %s", error)
            return 1
        for problem in problems:
            log.error("[validate] %s", problem)
        if problems:
            return 1
        log.info("[validate] data/jobs.json is valid")
        return 0

    today = date.today()
    api_key = os.environ.get("DEEPSEEK_API_KEY", "").strip()
    model = os.environ.get("DEEPSEEK_MODEL", "").strip() or DEFAULT_DEEPSEEK_MODEL
    base_url = os.environ.get("DEEPSEEK_BASE_URL", "").strip() or DEFAULT_DEEPSEEK_BASE_URL
    max_tokens = env_int("DEEPSEEK_MAX_TOKENS", DEFAULT_DEEPSEEK_MAX_TOKENS)
    use_llm = not args.no_llm and bool(api_key)

    if not use_llm and not (args.no_llm or args.dry_run):
        log.error(
            "DEEPSEEK_API_KEY is missing. Add it to scraper/.env or the repository "
            "secrets, or pass --no-llm / --dry-run."
        )
        return 1
    if args.dry_run and not use_llm:
        log.warning("[warn] no LLM in use — Assamese fields will fall back to English")

    official_hosts = {
        host.strip().lower().removeprefix("www.")
        for host in os.environ.get("SAKORIHUB_OFFICIAL_HOSTS", "").split(",")
        if host.strip()
    }
    official_hosts |= {
        host.strip().lower().removeprefix("www.")
        for host in args.official_host
        if host.strip()
    }

    sources = list(SOURCES)
    if args.sites:
        wanted = {name.strip().lower() for name in args.sites.split(",") if name.strip()}
        sources = [
            source
            for source in SOURCES
            if source.name.lower() in wanted or source.name.split(".")[0].lower() in wanted
        ]
        if not sources:
            log.error("No sources match --sites=%s", args.sites)
            return 1

    limit = max(1, min(args.limit, 30))
    session = build_session()
    context = BuildContext(
        today=today,
        official_hosts=official_hosts,
        allow_source_fallback=args.allow_source_fallback,
    )
    incoming: list[dict[str, Any]] = []

    for source in sources:
        posts = fetch_posts(session, source, limit)
        job_posts = [post for post in posts if looks_like_job(post)]
        log.info("[%s] %s posts fetched, %s job-like", source.name, len(posts), len(job_posts))

        for post in job_posts:
            post = enrich_post(session, source, post)

            if use_llm:
                structured = call_deepseek(
                    post,
                    api_key=api_key,
                    model=model,
                    base_url=base_url,
                    today=today,
                    max_tokens=max_tokens,
                )
                if structured is None:
                    log.warning("[%s] DeepSeek returned nothing for %s", source.name, post.url)
                    continue
            else:
                structured = heuristic_structure(post)

            job, reason = build_job(structured, post, context)
            if job is None:
                log.info("  skip (%s): %s", reason, post.title[:80])
                continue

            incoming.append(job)
            log.info(
                "  ok: %s -> %s (%s, %s)",
                post.title[:60], job["id"], job["category"], job["last_date"],
            )

        time.sleep(POLITE_DELAY_SECONDS)

    existing = load_jobs()
    merged, stats = merge_jobs(
        existing, incoming, today=today, max_auto=args.max_auto, stale_days=args.stale_days
    )
    manual_count = sum(1 for job in merged if job.get("source") != "auto")
    auto_count = len(merged) - manual_count
    log.info(
        "[merge] added=%s updated=%s skipped(manual)=%s skipped(duplicate)=%s pruned=%s",
        stats.added, stats.updated, stats.skipped_manual, stats.skipped_duplicate, stats.pruned,
    )

    if args.dry_run:
        log.info(
            "[dry-run] %s manual + %s auto = %s entries would be written",
            manual_count, auto_count, len(merged),
        )
        return 0

    problems = validate_jobs(merged)
    if problems:
        for problem in problems[:15]:
            log.error("[validate] %s", problem)
        log.error("Refusing to write invalid data/jobs.json")
        return 1

    write_jobs(merged)
    log.info(
        "[done] wrote data/jobs.json: %s manual + %s auto = %s entries",
        manual_count, auto_count, len(merged),
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

