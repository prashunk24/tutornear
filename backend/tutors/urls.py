"""URL routes for master lookups and public tutor discovery."""

from django.urls import path

from .views import LookupsView, TutorDetailView, TutorListView

urlpatterns = [
    path('lookups/', LookupsView.as_view(), name='api-lookups'),
    path('tutors/', TutorListView.as_view(), name='api-tutors-list'),
    path('tutors/<int:pk>/', TutorDetailView.as_view(), name='api-tutors-detail'),
]
