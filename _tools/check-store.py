"""Run from the repository root. No external services or dependencies."""
import json
import subprocess
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from xml.etree import ElementTree

ROOT = "https://playpaperlatch.com"
FREE = {"/free-pirate/", "/nl/papegaai/", "/free/", "/nl/winterpuzzel/"}


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.tags = []
        self.navigation = []
        self.in_nav = False
        self.schema = []
        self.ld = False
        self.feed(Path(path.lstrip("/"), "index.html").read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, name, attrs):
        attrs = dict(attrs)
        self.tags.append((name, attrs))
        if name in ("nav", "footer"):
            self.in_nav = True
        if self.in_nav and name == "a":
            self.navigation.append(attrs)
        if name == "script":
            self.ld = attrs.get("type") == "application/ld+json"

    def handle_endtag(self, name):
        if name in ("nav", "footer"):
            self.in_nav = False
        if name == "script":
            self.ld = False

    def handle_data(self, data):
        if self.ld:
            self.schema.append(json.loads(data))

    def select(self, tag):
        return [attrs for name, attrs in self.tags if name == tag]

    def links(self, rel):
        return [a for a in self.select("link") if a.get("rel") == rel]

    def scripts(self, file):
        return [s for s in self.select("script")
                if urlsplit(s.get("src", "")).path.endswith("/" + file)]


def language(path):
    return "nl" if path.startswith("/nl/") else "en"


def check():
    urls = [e.text for e in ElementTree.parse("sitemap.xml").findall(
        "{http://www.sitemaps.org/schemas/sitemap/0.9}url/{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
    assert len(urls) == len(set(urls)), "Duplicate sitemap entry"
    required = FREE | {"/", "/nl/", "/club/", "/nl/club/"}
    for folder in ("games", "nl/spellen", "tips", "nl/tips"):
        required.update("/" + p.parent.as_posix() + "/" for p in Path(folder).rglob("index.html"))
    missing = {ROOT + path for path in required} - set(urls)
    assert not missing, f"Missing from sitemap: {missing}"
    pairs = {}
    marketing = []
    for url in urls:
        path = urlsplit(url).path
        assert url == ROOT + path and path.endswith("/") and ".." not in path, url
        page = Page(path)
        lang = language(path)
        assert page.select("html")[0]["lang"] == lang, url
        assert [x["href"] for x in page.links("canonical")] == [url], f"canonical: {url}"
        assert not any("noindex" in m.get("content", "").lower() for m in page.select("meta")
                       if m.get("name") == "robots"), url
        alternates = [x for x in page.links("alternate") if x.get("hreflang") in ("en", "nl")]
        pair = {x["hreflang"]: x["href"] for x in alternates}
        assert len(alternates) == len(pair) == 2 and pair.get(lang) == url, f"hreflang: {url}"
        pairs[url] = pair
        other = "nl" if lang == "en" else "en"
        switches = [urljoin(url, a["href"]) for a in page.navigation if a.get("lang") == other]
        assert switches and set(switches) == {pair[other]}, f"Language switch: {url}"
        assert any(s.get("url") == url and s.get("inLanguage") == lang for s in page.schema), url
        if path in FREE:
            assert not page.scripts("stats.js") and page.scripts("lock.js"), url
        else:
            assert len(page.scripts("stats.js")) == 1 and page.select("footer"), url
            marketing.append(path)
    for url, pair in pairs.items():
        assert all(pairs.get(v) == pair for v in pair.values()), f"Return link: {url}"

    for path in ("/privacy/", "/nl/privacy/"):
        assert Page(path).scripts("stats.js"), path
        marketing.append(path)
    catalogue = json.loads(subprocess.check_output([
        "node", "-e", "const c=require('./assets/games.js');console.log(JSON.stringify([c(false),c(true)]))"
    ]))
    locks = set(FREE)
    assert [g["id"] for g in catalogue[0]] == [g["id"] for g in catalogue[1]]
    for prefix, games in zip(("/", "/nl/"), catalogue):
        home = Page(prefix)
        assert home.scripts("challenge.js") and any(a.get("id") == "try60" for a in home.select("button"))
        for game in games:
            if game["status"] != "live":
                continue
            product = Page(game["details"])
            assert any(a.get("href") == game["buyUrl"] for a in product.select("a")), game["id"]
            if game["path"]:
                lock = prefix + game["path"]
                locks.add(lock)
                assert any(urljoin(ROOT + game["details"], a.get("href","")) == ROOT + lock
                           for a in product.select("a")), lock
                assert Page(lock).select("html")[0]["lang"] == language(lock), lock
    for lock in locks:
        assert not Page(lock).scripts("stats.js"), f"Analytics on lock: {lock}"
    print(f"PASS: {len(urls)} sitemap URLs, {len(locks)} untracked game pages", flush=True)
    subprocess.run(["node", "_tools/check-events.cjs"], input=json.dumps([marketing, sorted(locks)]),
                   text=True, check=True)


if __name__ == "__main__":
    subprocess.run(["node", "_tools/build-catalogue.cjs", "--check"], check=True)
    check()
