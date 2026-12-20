"""URL routes for enquiries, messages, saved tutors, reviews, reports, and tutor inbox."""

from django.urls import path

from tutors.tutor_views import TutorSelfProfileView
from .views import (
    EnquiryMessageCreateView,
    EnquiryReviewCreateView,
    ParentEnquiryListCreateView,
    ReportCreateView,
    SavedTutorListView,
    ToggleSavedTutorView,
    TutorEnquiryListView,
    TutorEnquiryUpdateView,
)

urlpatterns = [
    # Parent / Student
    path('enquiries/', ParentEnquiryListCreateView.as_view(), name='api-enquiries'),
    path('enquiries/<int:pk>/messages/', EnquiryMessageCreateView.as_view(), name='api-enquiry-messages'),
    path('enquiries/<int:pk>/review/', EnquiryReviewCreateView.as_view(), name='api-enquiry-review'),
    path('tutors/<int:pk>/save/', ToggleSavedTutorView.as_view(), name='api-tutor-save'),
    path('saved-tutors/', SavedTutorListView.as_view(), name='api-saved-tutors'),
    path('reports/', ReportCreateView.as_view(), name='api-reports'),
    # Tutor / Coaching Centre
    path('tutor/profile/', TutorSelfProfileView.as_view(), name='api-tutor-self-profile'),
    path('tutor/enquiries/', TutorEnquiryListView.as_view(), name='api-tutor-enquiries'),
    path('tutor/enquiries/<int:pk>/', TutorEnquiryUpdateView.as_view(), name='api-tutor-enquiry-update'),
]
