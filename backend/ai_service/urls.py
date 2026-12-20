"""URL routes for ai_service."""

from django.urls import path

from .views import ParseSearchView

urlpatterns = [
    path('parse-search/', ParseSearchView.as_view(), name='api-ai-parse-search'),
]
