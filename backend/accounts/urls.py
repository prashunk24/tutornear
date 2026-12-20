"""Auth URL routes."""

from django.urls import path

from .views import LoginView, LogoutView, MeView, RegisterView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='api-auth-register'),
    path('login/', LoginView.as_view(), name='api-auth-login'),
    path('logout/', LogoutView.as_view(), name='api-auth-logout'),
    path('me/', MeView.as_view(), name='api-auth-me'),
]
