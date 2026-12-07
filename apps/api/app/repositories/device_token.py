
from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from apps.api.app.models.device_token import DeviceToken


class DeviceTokenRepository:

    @staticmethod
    async def register(
        db: AsyncSession,
        user_id: UUID,
        fcm_token: str,
        platform: str,
    ) -> DeviceToken:

        result = await db.execute(
            select(DeviceToken).where(
                DeviceToken.fcm_token == fcm_token
            )
        )

        device_token = result.scalar_one_or_none()

        if device_token is None:
            device_token = DeviceToken(
                user_id=user_id,
                fcm_token=fcm_token,
                platform=platform,
                is_active=True,
                last_used_at=datetime.now(timezone.utc),
            )
            db.add(device_token)

        else:
            device_token.user_id = user_id
            device_token.platform = platform
            device_token.is_active = True
            device_token.last_used_at = datetime.now(timezone.utc)

        await db.flush()
        await db.refresh(device_token)

        return device_token

    @staticmethod
    async def get_active_for_user(
        db: AsyncSession,
        user_id: UUID,
    ) -> list[DeviceToken]:

        result = await db.execute(
            select(DeviceToken)
            .where(
                DeviceToken.user_id == user_id,
                DeviceToken.is_active.is_(True),
            )
            .order_by(DeviceToken.created_at.desc())
        )

        return list(result.scalars().all())

    @staticmethod
    async def deactivate(
        db: AsyncSession,
        device_token_id: UUID,
        user_id: UUID,
    ) -> DeviceToken | None:

        result = await db.execute(
            select(DeviceToken).where(
                DeviceToken.id == device_token_id,
                DeviceToken.user_id == user_id,
            )
        )

        device_token = result.scalar_one_or_none()

        if device_token is None:
            return None

        device_token.is_active = False

        await db.flush()
        await db.refresh(device_token)

        return device_token
