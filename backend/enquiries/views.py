"""Role-protected API views for enquiries, messaging, saved tutors, reviews, and reports."""

from django.db.models import Avg, Count
from rest_framework import status
from rest_framework.generics import get_object_or_404
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsActiveUser, IsParentStudent, IsTutor
from tutors.models import TutorProfile
from tutors.serializers import TutorListSerializer
from .models import Enquiry, EnquiryMessage, Report, Review, SavedTutor
from .serializers import (
    CreateEnquirySerializer,
    EnquiryMessageSerializer,
    EnquirySerializer,
    ReportCreateSerializer,
    ReviewCreateSerializer,
)


def _enquiry_queryset():
    return Enquiry.objects.select_related(
        'parent_student',
        'tutor__user',
        'tutor__locality',
        'class_level',
        'subject',
        'board',
    ).prefetch_related('messages__sender')


class ParentEnquiryListCreateView(APIView):
    """GET/POST /api/enquiries/ — list own enquiries or create a new enquiry."""

    permission_classes = [IsParentStudent]

    def get(self, request):
        qs = _enquiry_queryset().filter(parent_student=request.user)
        return Response(EnquirySerializer(qs, many=True).data)

    def post(self, request):
        serializer = CreateEnquirySerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        enquiry = serializer.save()
        hydrated = _enquiry_queryset().get(pk=enquiry.pk)
        return Response(EnquirySerializer(hydrated).data, status=status.HTTP_201_CREATED)


class EnquiryMessageCreateView(APIView):
    """POST /api/enquiries/<id>/messages/ — send message inside an enquiry thread."""

    permission_classes = [IsActiveUser]

    def post(self, request, pk: int):
        enquiry = get_object_or_404(Enquiry.objects.select_related('tutor__user'), pk=pk)
        if request.user.id not in {enquiry.parent_student_id, enquiry.tutor.user_id}:
            return Response(
                {'detail': 'You do not have access to this enquiry thread.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        body = str(request.data.get('body', '')).strip()
        if not body:
            return Response({'detail': 'Message body cannot be empty.'}, status=status.HTTP_400_BAD_REQUEST)

        msg = EnquiryMessage.objects.create(enquiry=enquiry, sender=request.user, body=body)
        return Response(EnquiryMessageSerializer(msg).data, status=status.HTTP_201_CREATED)


class ToggleSavedTutorView(APIView):
    """POST /api/tutors/<id>/save/ — toggle a tutor bookmark for the current user."""

    permission_classes = [IsActiveUser]

    def post(self, request, pk: int):
        tutor = get_object_or_404(TutorProfile, pk=pk)
        existing = SavedTutor.objects.filter(user=request.user, tutor=tutor).first()
        if existing:
            existing.delete()
            return Response({'saved': False, 'tutor_id': tutor.id})
        SavedTutor.objects.create(user=request.user, tutor=tutor)
        return Response({'saved': True, 'tutor_id': tutor.id}, status=status.HTTP_201_CREATED)


class SavedTutorListView(APIView):
    """GET /api/saved-tutors/ — list saved tutors for the authenticated user."""

    permission_classes = [IsActiveUser]

    def get(self, request):
        saved_ids = SavedTutor.objects.filter(user=request.user).values_list('tutor_id', flat=True)
        tutors = (
            TutorProfile.objects.filter(id__in=saved_ids)
            .select_related('user', 'locality')
            .prefetch_related('class_levels', 'subjects', 'boards')
            .annotate(
                avg_rating=Avg('reviews__rating'),
                total_reviews=Count('reviews', distinct=True),
            )
        )
        return Response(TutorListSerializer(tutors, many=True).data)


class EnquiryReviewCreateView(APIView):
    """POST /api/enquiries/<id>/review/ — create one review per completed enquiry."""

    permission_classes = [IsParentStudent]

    def post(self, request, pk: int):
        enquiry = get_object_or_404(Enquiry.objects.select_related('tutor'), pk=pk)
        if enquiry.parent_student_id != request.user.id:
            return Response({'detail': 'Not authorized to review this enquiry.'}, status=status.HTTP_403_FORBIDDEN)
        if enquiry.status != Enquiry.Status.COMPLETED:
            return Response(
                {'detail': 'Only completed enquiries can be reviewed.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if hasattr(enquiry, 'review'):
            return Response(
                {'detail': 'A review has already been submitted for this enquiry.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = ReviewCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        review = Review.objects.create(
            enquiry=enquiry,
            reviewer=request.user,
            tutor=enquiry.tutor,
            rating=serializer.validated_data['rating'],
            comment=serializer.validated_data.get('comment', '').strip(),
        )
        return Response(
            {
                'id': review.id,
                'enquiry': enquiry.id,
                'rating': review.rating,
                'comment': review.comment,
                'created_at': review.created_at,
            },
            status=status.HTTP_201_CREATED,
        )


class ReportCreateView(APIView):
    """POST /api/reports/ — report a user or review."""

    permission_classes = [IsActiveUser]

    def post(self, request):
        serializer = ReportCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        report = serializer.save(reporter=request.user)
        return Response(ReportCreateSerializer(report).data, status=status.HTTP_201_CREATED)


class TutorEnquiryListView(APIView):
    """GET /api/tutor/enquiries/ — list incoming enquiries for the authenticated tutor."""

    permission_classes = [IsTutor]

    def get(self, request):
        profile, _ = TutorProfile.objects.get_or_create(user=request.user)
        qs = _enquiry_queryset().filter(tutor=profile)
        return Response(EnquirySerializer(qs, many=True).data)


class TutorEnquiryUpdateView(APIView):
    """PATCH /api/tutor/enquiries/<id>/ — accept, decline, or complete an enquiry."""

    permission_classes = [IsTutor]

    def patch(self, request, pk: int):
        profile, _ = TutorProfile.objects.get_or_create(user=request.user)
        enquiry = get_object_or_404(_enquiry_queryset(), pk=pk, tutor=profile)
        new_status = str(request.data.get('status', '')).strip().lower()
        allowed = {
            Enquiry.Status.ACCEPTED,
            Enquiry.Status.DECLINED,
            Enquiry.Status.COMPLETED,
        }
        if new_status not in allowed:
            return Response(
                {'detail': 'Status must be accepted, declined, or completed.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        enquiry.status = new_status
        enquiry.save(update_fields=['status', 'updated_at'])
        return Response(EnquirySerializer(_enquiry_queryset().get(pk=enquiry.pk)).data)
