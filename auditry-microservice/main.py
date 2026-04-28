from fastapi import FastAPI
from routers.detect import router as detect_router
from routers.process import router as process_router

app = FastAPI()

app.include_router(process_router)
app.include_router(detect_router)


@app.get("/healthz")
async def healthz():
    return {"status": "ok"}
