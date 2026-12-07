
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from apps.api.app.models.device_token import DeviceToken
from apps.api.app.repositories.device_token import DeviceTokenRepository
from apps.api.app.schemas.device_token import DeviceTokenCreate


class DeviceTokenService:

    @staticmethod
    async def register_token(
        db: AsyncSession,
        user_id: UUID,
        token_data: DeviceTokenCreate,
    ) -> DeviceToken:

        try:
            device_token = await DeviceTokenRepository.register(
                db=db,
                user_id=user_id,
                fcm_token=token_data.fcm_token,
                platform=token_data.platform,
            )

            await db.commit()
            await db.refresh(device_token)

            return device_token

        except Exception:
            await db.rollback()
            raise

    @staticmethod
    async def get_user_tokens(
        db: AsyncSession,
        user_id: UUID,
    ) -> list[DeviceToken]:

        return await DeviceTokenRepository.get_active_for_user(
            db, user_id
        )

    @staticmethod
    async def deactivate_token(
        db: AsyncSession,
        token_id: UUID,
        user_id: UUID,
    ) -> DeviceToken | None:

        try:
            device_token = await DeviceTokenRepository.deactivate(
                db,
                token_id,
                user_id,
            )

            if device_token is None:
                return None

            await db.commit()
            await db.refresh(device_token)

            return device_token

        except Exception:
            await db.rollback()
            raise
