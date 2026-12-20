"""Authenticated tutor self-profile view."""

from rest_framework import serializers, status
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsTutor
from .models import Board, ClassLevel, Locality, Subject, TutorProfile
from .serializers import TutorDetailSerializer


def _resolve_m2m(model, values):
    """Accept a list of PK ints or slug/name strings for a lookup M2M field."""
    ids = []
    for raw in values:
        if isinstance(raw, int) or (isinstance(raw, str) and raw.isdigit()):
            ids.append(int(raw))
        elif isinstance(raw, str) and raw.strip():
            obj = model.objects.filter(slug__iexact=raw.strip()).first() or model.objects.filter(
                name__iexact=raw.strip()
            ).first()
            if obj:
                ids.append(obj.id)
    return list(model.objects.filter(id__in=ids))


class TutorSelfProfileUpdateSerializer(serializers.ModelSerializer):
    locality = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    class_levels = serializers.ListField(required=False, write_only=True)
    subjects = serializers.ListField(required=False, write_only=True)
    boards = serializers.ListField(required=False, write_only=True)
    submit_for_verification = serializers.BooleanField(required=False, default=False, write_only=True)

    class Meta:
        model = TutorProfile
        fields = (
            'provider_type',
            'centre_name',
            'batch_timings',
            'current_profession',
            'bio',
            'experience_years',
            'fee_amount',
            'fee_unit',
            'teaching_mode',
            'locality',
            'latitude',
            'longitude',
            'availability_status',
            'offers_free_demo',
            'profile_photo_url',
            'verification_doc_url',
            'class_levels',
            'subjects',
            'boards',
            'submit_for_verification',
        )

    def update(self, instance: TutorProfile, validated_data):
        submit_for_verification = validated_data.pop('submit_for_verification', False)
        class_levels = validated_data.pop('class_levels', None)
        subjects = validated_data.pop('subjects', None)
        boards = validated_data.pop('boards', None)

        if 'locality' in validated_data:
            loc_raw = validated_data.pop('locality')
            if not loc_raw:
                instance.locality = None
            elif str(loc_raw).isdigit():
                instance.locality = Locality.objects.filter(id=int(loc_raw)).first()
            else:
                instance.locality = (
                    Locality.objects.filter(slug__iexact=str(loc_raw).strip()).first()
                    or Locality.objects.filter(name__iexact=str(loc_raw).strip()).first()
                )

        for attr, val in validated_data.items():
            setattr(instance, attr, val)

        if submit_for_verification:
            if not instance.verification_doc_url:
                raise serializers.ValidationError(
                    {'verification_doc_url': 'Please provide a verification document URL before submitting.'}
                )
            if instance.verification_status in {
                TutorProfile.VerificationStatus.UNVERIFIED,
                TutorProfile.VerificationStatus.REJECTED,
            }:
                instance.verification_status = TutorProfile.VerificationStatus.PENDING

        instance.save()

        if class_levels is not None:
            instance.class_levels.set(_resolve_m2m(ClassLevel, class_levels))
        if subjects is not None:
            instance.subjects.set(_resolve_m2m(Subject, subjects))
        if boards is not None:
            instance.boards.set(_resolve_m2m(Board, boards))

        return instance


class TutorSelfProfileSerializer(TutorDetailSerializer):
    class Meta(TutorDetailSerializer.Meta):
        fields = TutorDetailSerializer.Meta.fields + ('verification_doc_url', 'verification_note')


class TutorSelfProfileView(APIView):
    """GET/PATCH /api/tutor/profile/ — manage the authenticated tutor's own profile."""

    permission_classes = [IsTutor]

    def _get_profile(self, user):
        from django.db.models import Avg, Count

        profile, _ = TutorProfile.objects.get_or_create(user=user)
        return (
            TutorProfile.objects.select_related('user', 'locality')
            .prefetch_related('class_levels', 'subjects', 'boards')
            .annotate(
                avg_rating=Avg('reviews__rating'),
                total_reviews=Count('reviews', distinct=True),
            )
            .get(pk=profile.pk)
        )

    def get(self, request):
        return Response(TutorSelfProfileSerializer(self._get_profile(request.user)).data)

    def patch(self, request):
        profile = self._get_profile(request.user)
        serializer = TutorSelfProfileUpdateSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            TutorSelfProfileSerializer(self._get_profile(request.user)).data,
            status=status.HTTP_200_OK,
        )
