"""Role-based DRF permission classes for TutorNear."""

from rest_framework.permissions import BasePermission

from .models import User


class IsActiveUser(BasePermission):
    message = 'Your account is suspended or inactive.'

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and getattr(user, 'account_status', User.AccountStatus.ACTIVE) == User.AccountStatus.ACTIVE
        )


class IsParentStudent(IsActiveUser):
    message = 'This action is restricted to parent/student accounts.'

    def has_permission(self, request, view):
        return super().has_permission(request, view) and request.user.role == User.Role.PARENT_STUDENT


class IsTutor(IsActiveUser):
    message = 'This action is restricted to tutor/coaching centre accounts.'

    def has_permission(self, request, view):
        return super().has_permission(request, view) and request.user.role == User.Role.TUTOR


class IsAdminRole(IsActiveUser):
    message = 'Admin access is required.'

    def has_permission(self, request, view):
        return super().has_permission(request, view) and (
            request.user.role == User.Role.ADMIN or request.user.is_superuser
        )
