"""Authentication views: register, login, logout, and current user profile."""

from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .permissions import IsActiveUser
from .serializers import LoginSerializer, RegisterSerializer, UpdateMeSerializer, UserSerializer


def _auth_payload(user, token: Token) -> dict:
    return {
        'token': token.key,
        'access': token.key,
        'role': user.role,
        'user': UserSerializer(user).data,
    }


class RegisterView(APIView):
    """POST /api/auth/register/ — register a parent/student or tutor."""

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        return Response(_auth_payload(user, token), status=status.HTTP_201_CREATED)


class LoginView(APIView):
    """POST /api/auth/login/ — return auth token, role, and user profile."""

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        token, _ = Token.objects.get_or_create(user=user)
        return Response(_auth_payload(user, token))


class LogoutView(APIView):
    """POST /api/auth/logout/ — revoke current auth token."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        return Response({'detail': 'Logged out successfully.'})


class MeView(APIView):
    """GET/PATCH /api/auth/me/ — inspect or update current user's profile."""

    permission_classes = [IsActiveUser]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        serializer = UpdateMeSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(UserSerializer(request.user).data)
