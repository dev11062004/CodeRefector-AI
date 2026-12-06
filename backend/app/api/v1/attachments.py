from hashlib import sha256
from io import BytesIO
from urllib.parse import unquote

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from PIL import Image, ImageOps, UnidentifiedImageError
from pydantic import BaseModel, ConfigDict
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from starlette.concurrency import run_in_threadpool

from app.core.config import DEMO_USERNAME
from app.core.jwt import get_current_user
from app.db.models import PRAttachment, PullRequest, User
from app.db.session import get_db

router = APIRouter(prefix="/pulls/{pr_id}/attachments", tags=["Pull Request Attachments"])
IMAGE_TYPES = {"PNG": "image/png", "JPEG": "image/jpeg", "WEBP": "image/webp"}
MAX_BYTES = 5 * 1024 * 1024
MAX_PIXELS = 16_000_000
MAX_ATTACHMENTS = 8


class Attachment(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    filename: str
    media_type: str


def owned_pull_request(
    pr_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db),
) -> PullRequest:
    pr = db.get(PullRequest, pr_id)
    if not pr or pr.repository.user_id != user.id or user.username == DEMO_USERNAME:
        raise HTTPException(status_code=404, detail="Screenshot attachments are unavailable for this pull request.")
    return pr


def normalize_image(raw: bytes, expected_type: str) -> bytes:
    try:
        with Image.open(BytesIO(raw), formats=list(IMAGE_TYPES)) as image:
            if IMAGE_TYPES[image.format] != expected_type:
                raise HTTPException(status_code=415, detail="The file type does not match the image content.")
            if image.width * image.height > MAX_PIXELS:
                raise HTTPException(status_code=413, detail="Images must be 16 megapixels or smaller.")
            if getattr(image, "is_animated", False):
                raise HTTPException(status_code=415, detail="Select a still image.")
            image.load()
            corrected = ImageOps.exif_transpose(image)
            has_alpha = "A" in corrected.getbands() or "transparency" in corrected.info
            mode = "RGBA" if image.format != "JPEG" and has_alpha else "RGB"
            cleaned = corrected.convert(mode)
            cleaned.info.clear()
            with BytesIO() as output:
                options = {"quality": 92} if image.format in {"JPEG", "WEBP"} else {}
                cleaned.save(output, format=image.format, **options)
                return output.getvalue()
    except Image.DecompressionBombError:
        raise HTTPException(status_code=413, detail="Images must be 16 megapixels or smaller.")
    except (UnidentifiedImageError, OSError, ValueError, SyntaxError):
        raise HTTPException(status_code=415, detail="Select a valid PNG, JPEG, or WebP image.")


def find_attachment(pr: PullRequest, attachment_id: int, db: Session) -> PRAttachment:
    attachment = db.query(PRAttachment).filter_by(pr_id=pr.id, id=attachment_id).first()
    if not attachment:
        raise HTTPException(status_code=404, detail="Screenshot not found.")
    return attachment


@router.get("", response_model=list[Attachment])
def list_attachments(pr: PullRequest = Depends(owned_pull_request), db: Session = Depends(get_db)):
    return db.query(PRAttachment).filter_by(pr_id=pr.id).order_by(PRAttachment.id).all()


@router.post("", response_model=Attachment, status_code=201)
async def upload_attachment(request: Request, pr: PullRequest = Depends(owned_pull_request), db: Session = Depends(get_db)):
    media_type = request.headers.get("content-type", "").lower()
    if media_type not in IMAGE_TYPES.values():
        raise HTTPException(status_code=415, detail="Select a PNG, JPEG, or WebP image.")

    filename = unquote(request.headers.get("x-image-filename", "")).replace("\\", "/").rsplit("/", 1)[-1]
    filename = "".join(char for char in filename if char.isprintable()).strip()[:255] or "Screenshot"

    raw = bytearray()
    async for chunk in request.stream():
        if len(raw) + len(chunk) > MAX_BYTES:
            raise HTTPException(status_code=413, detail="Images must be 5 MB or smaller.")
        raw.extend(chunk)
    if not raw:
        raise HTTPException(status_code=400, detail="The image file is empty.")

    data = await run_in_threadpool(normalize_image, bytes(raw), media_type)
    if len(data) > MAX_BYTES:
        raise HTTPException(status_code=413, detail="The processed image exceeds 5 MB. Try a smaller image.")

    digest = sha256(data).hexdigest()
    existing = db.query(PRAttachment).filter_by(pr_id=pr.id, digest=digest).first()
    if existing:
        return existing
    slots = {slot for slot, in db.query(PRAttachment.slot).filter_by(pr_id=pr.id)}
    slot = next((number for number in range(MAX_ATTACHMENTS) if number not in slots), None)
    if slot is None:
        raise HTTPException(status_code=409, detail="This pull request already has eight screenshots.")

    attachment = PRAttachment(pr_id=pr.id, filename=filename, media_type=media_type, slot=slot, digest=digest, data=data)
    db.add(attachment)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        existing = db.query(PRAttachment).filter_by(pr_id=pr.id, digest=digest).first()
        if existing:
            return existing
        raise HTTPException(status_code=409, detail="Screenshots changed during upload. Please try again.")
    return attachment


@router.get("/{attachment_id}")
def get_attachment(attachment_id: int, pr: PullRequest = Depends(owned_pull_request), db: Session = Depends(get_db)):
    attachment = find_attachment(pr, attachment_id, db)
    return Response(attachment.data, media_type=attachment.media_type, headers={
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
    })


@router.delete("/{attachment_id}", status_code=204)
def delete_attachment(attachment_id: int, pr: PullRequest = Depends(owned_pull_request), db: Session = Depends(get_db)):
    db.delete(find_attachment(pr, attachment_id, db))
    db.commit()
