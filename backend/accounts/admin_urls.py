"""Admin API URL routes."""

from django.urls import path

from .admin_api import (
    AdminOverviewView,
    AdminReportListView,
    AdminReportUpdateView,
    AdminVerificationListView,
    AdminVerificationUpdateView,
)

urlpatterns = [
    path('overview/', AdminOverviewView.as_view(), name='api-admin-overview'),
    path('verifications/', AdminVerificationListView.as_view(), name='api-admin-verifications'),
    path(
        'verifications/<int:tutor_id>/',
        AdminVerificationUpdateView.as_view(),
        name='api-admin-verification-update',
    ),
    path('reports/', AdminReportListView.as_view(), name='api-admin-reports'),
    path('reports/<int:report_id>/', AdminReportUpdateView.as_view(), name='api-admin-report-update'),
]
