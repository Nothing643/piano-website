
import os
import socket
from pathlib import Path

import uvicorn
from fastapi import FastAPI, Request, Response
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

app = FastAPI(title="Multi-Page Piano Website")
BASE_DIR = Path(__file__).resolve().parent
ASSET_VERSION = os.getenv("ASSET_VERSION", "20260219-1")

# Mount static files
app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")

# Setup templates
templates = Jinja2Templates(directory=BASE_DIR / "templates")


def render_page(request: Request, template_name: str, page_num: int | str):
    return templates.TemplateResponse(
        template_name,
        {"request": request, "page_num": page_num, "asset_version": ASSET_VERSION},
    )


@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    return render_page(request, "index.html", "home")

@app.get("/page1", response_class=HTMLResponse)
async def page1(request: Request):
    return render_page(request, "page1.html", 1)

@app.get("/page2", response_class=HTMLResponse)
async def page2(request: Request):
    return render_page(request, "page2.html", 2)

@app.get("/page3", response_class=HTMLResponse)
async def page3(request: Request):
    return render_page(request, "page3.html", 3)

@app.get("/page4", response_class=HTMLResponse)
async def page4(request: Request):
    return render_page(request, "page4.html", 4)


@app.get("/favicon.ico", include_in_schema=False)
async def favicon() -> Response:
    return Response(status_code=204)


def _find_free_port(host: str, preferred_port: int, search_limit: int = 20) -> int:
    for port in range(preferred_port, preferred_port + search_limit):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            try:
                sock.bind((host, port))
                return port
            except OSError:
                continue
    raise RuntimeError(
        f"No available port found between {preferred_port} and {preferred_port + search_limit - 1}."
    )


if __name__ == "__main__":
    host = os.getenv("HOST", "127.0.0.1")
    preferred_port = int(os.getenv("PORT", "8000"))
    port = _find_free_port(host, preferred_port)

    if port != preferred_port:
        print(f"Port {preferred_port} is busy. Starting server on port {port} instead.")

    uvicorn.run(app, host=host, port=port)
