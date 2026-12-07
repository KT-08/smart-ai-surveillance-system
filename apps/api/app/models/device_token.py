
import uuid
from datetime import datetime

from sqlalchemy import (
    String, Boolean, DateTime, ForeignKey,
    Uuid, func, Index, text
)
from sqlalchemy.orm import Mapped, mapped_column

from apps.api.app.db.base import Base


class DeviceToken(Base):
    __tablename__ = "device_tokens"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid, primary_key=True, default=uuid.uuid4
    )

    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
    )

    fcm_token: Mapped[str] = mapped_column(
        String(512), unique=True, nullable=False
    )

    platform: Mapped[str] = mapped_column(
        String(30), nullable=False
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        server_default=text("true"),
        nullable=False,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    last_used_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    __table_args__ = (
        Index("ix_device_tokens_user_active", "user_id", "is_active"),
    )
