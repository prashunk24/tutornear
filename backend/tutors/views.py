"""Public read-only API views for lookups and tutor discovery."""

from decimal import Decimal, InvalidOperation

from django.db.models import Avg, Count, F, Q
from rest_framework import status
from rest_framework.generics import get_object_or_404
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Board, ClassLevel, Locality, Subject, TutorProfile
from .serializers import (
    BoardSerializer,
    ClassLevelSerializer,
    LocalitySerializer,
    SubjectSerializer,
    TutorDetailSerializer,
    TutorListSerializer,
)

TRUTHY_VALUES = {'1', 'true', 'yes', 'on'}


def _base_tutor_queryset():
    return (
        TutorProfile.objects.select_related('user', 'locality')
        .prefetch_related('class_levels', 'subjects', 'boards')
        .filter(user__account_status='active')
        .annotate(
            avg_rating=Avg('reviews__rating'),
            total_reviews=Count('reviews', distinct=True),
        )
    )


def _filter_lookup(qs, field: str, raw_value: str):
    value = raw_value.strip()
    if not value:
        return qs
    if value.isdigit():
        return qs.filter(**{f'{field}__id': int(value)})
    return qs.filter(Q(**{f'{field}__slug__iexact': value}) | Q(**{f'{field}__name__iexact': value}))


class LookupsView(APIView):
    """Return master lookup tables for discovery filters."""

    permission_classes = [AllowAny]

    def get(self, _request):
        return Response(
            {
                'class_levels': ClassLevelSerializer(ClassLevel.objects.all(), many=True).data,
                'subjects': SubjectSerializer(Subject.objects.all(), many=True).data,
                'boards': BoardSerializer(Board.objects.all(), many=True).data,
                'localities': LocalitySerializer(Locality.objects.all(), many=True).data,
            }
        )


class TutorListView(APIView):
    """Filterable, sortable public directory of tutors and coaching centres."""

    permission_classes = [AllowAny]

    def get(self, request):
        qs = _base_tutor_queryset()
        params = request.query_params

        if class_level := params.get('class_level'):
            # Also accept bare class numbers like "10"
            cl_val = class_level.strip()
            if cl_val.isdigit() and 1 <= int(cl_val) <= 12:
                qs = qs.filter(class_levels__slug=f'class-{cl_val}')
            else:
                qs = _filter_lookup(qs, 'class_levels', cl_val)

        if subject := params.get('subject'):
            qs = _filter_lookup(qs, 'subjects', subject)

        if board := params.get('board'):
            qs = _filter_lookup(qs, 'boards', board)

        if locality := params.get('locality'):
            qs = _filter_lookup(qs, 'locality', locality)

        if provider_type := params.get('provider_type'):
            pt = provider_type.strip().lower()
            if pt in {choice for choice, _ in TutorProfile.ProviderType.choices}:
                qs = qs.filter(provider_type=pt)

        if teaching_mode := params.get('teaching_mode'):
            tm = teaching_mode.strip().lower()
            if tm == TutorProfile.TeachingMode.HOME:
                qs = qs.filter(teaching_mode__in=[TutorProfile.TeachingMode.HOME, TutorProfile.TeachingMode.BOTH])
            elif tm == TutorProfile.TeachingMode.CLASSROOM:
                qs = qs.filter(
                    teaching_mode__in=[TutorProfile.TeachingMode.CLASSROOM, TutorProfile.TeachingMode.BOTH]
                )
            elif tm == TutorProfile.TeachingMode.BOTH:
                qs = qs.filter(teaching_mode=TutorProfile.TeachingMode.BOTH)

        verified_only = params.get('verified_only', '').strip().lower()
        if verified_only in TRUTHY_VALUES:
            qs = qs.filter(verification_status=TutorProfile.VerificationStatus.VERIFIED)

        if max_fee := params.get('max_fee'):
            try:
                fee_limit = Decimal(max_fee.strip())
                if fee_limit >= 0:
                    qs = qs.filter(fee_amount__lte=fee_limit)
            except (InvalidOperation, ValueError):
                return Response(
                    {'detail': 'Invalid max_fee parameter.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        if search := params.get('search'):
            q = search.strip()
            if q:
                qs = qs.filter(
                    Q(user__full_name__icontains=q)
                    | Q(centre_name__icontains=q)
                    | Q(current_profession__icontains=q)
                    | Q(bio__icontains=q)
                    | Q(locality__name__icontains=q)
                    | Q(subjects__name__icontains=q)
                    | Q(boards__name__icontains=q)
                    | Q(class_levels__name__icontains=q)
                )

        qs = qs.distinct()

        sort = params.get('sort', '').strip().lower()
        if sort == 'rating':
            qs = qs.order_by(
                F('avg_rating').desc(nulls_last=True),
                '-total_reviews',
                '-verification_status',
                '-experience_years',
            )
        elif sort == 'fee_low':
            qs = qs.order_by(F('fee_amount').asc(nulls_last=True), F('avg_rating').desc(nulls_last=True))
        elif sort == 'fee_high':
            qs = qs.order_by(F('fee_amount').desc(nulls_last=True), F('avg_rating').desc(nulls_last=True))
        elif sort == 'experience':
            qs = qs.order_by('-experience_years', F('avg_rating').desc(nulls_last=True))
        else:
            # Default: verified first, then top rated, then most reviewed
            qs = qs.order_by(
                '-verification_status',
                F('avg_rating').desc(nulls_last=True),
                '-total_reviews',
                '-updated_at',
            )

        serializer = TutorListSerializer(qs, many=True)
        return Response({'count': len(serializer.data), 'results': serializer.data})


class TutorDetailView(APIView):
    """Full public profile with reviews, average rating, and review count."""

    permission_classes = [AllowAny]

    def get(self, _request, pk: int):
        tutor = get_object_or_404(_base_tutor_queryset(), pk=pk)
        return Response(TutorDetailSerializer(tutor).data)
