"""Public read-only serializers for TutorNear discovery and profiles."""

from rest_framework import serializers

from enquiries.models import Review
from .models import Board, ClassLevel, Locality, Subject, TutorProfile


class ClassLevelSerializer(serializers.ModelSerializer):
    class Meta:
        model = ClassLevel
        fields = ('id', 'name', 'slug', 'sort_order')


class SubjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subject
        fields = ('id', 'name', 'slug')


class BoardSerializer(serializers.ModelSerializer):
    class Meta:
        model = Board
        fields = ('id', 'name', 'slug')


class LocalitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Locality
        fields = ('id', 'name', 'city', 'state', 'pincode', 'slug', 'latitude', 'longitude')


class PublicReviewSerializer(serializers.ModelSerializer):
    reviewer_name = serializers.CharField(source='reviewer.full_name', read_only=True)
    class_level = serializers.CharField(source='enquiry.class_level.name', read_only=True, default=None)
    subject = serializers.CharField(source='enquiry.subject.name', read_only=True, default=None)

    class Meta:
        model = Review
        fields = ('id', 'rating', 'comment', 'reviewer_name', 'class_level', 'subject', 'created_at')


class TutorListSerializer(serializers.ModelSerializer):
    display_name = serializers.SerializerMethodField()
    full_name = serializers.CharField(source='user.full_name', read_only=True)
    initials = serializers.SerializerMethodField()
    locality = LocalitySerializer(read_only=True)
    class_levels = ClassLevelSerializer(many=True, read_only=True)
    subjects = SubjectSerializer(many=True, read_only=True)
    boards = BoardSerializer(many=True, read_only=True)
    fee_amount = serializers.DecimalField(max_digits=10, decimal_places=2, coerce_to_string=False)
    latitude = serializers.DecimalField(max_digits=9, decimal_places=6, coerce_to_string=False, allow_null=True)
    longitude = serializers.DecimalField(max_digits=9, decimal_places=6, coerce_to_string=False, allow_null=True)
    average_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()

    class Meta:
        model = TutorProfile
        fields = (
            'id',
            'display_name',
            'full_name',
            'initials',
            'provider_type',
            'centre_name',
            'current_profession',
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
            'verification_status',
            'class_levels',
            'subjects',
            'boards',
            'average_rating',
            'review_count',
            'updated_at',
        )

    def get_display_name(self, obj: TutorProfile) -> str:
        return obj.centre_name or obj.user.full_name

    def get_initials(self, obj: TutorProfile) -> str:
        source = (obj.centre_name or obj.user.full_name).strip()
        parts = [p for p in source.split() if p and p[0].isalnum()]
        if not parts:
            return 'TN'
        if len(parts) == 1:
            return parts[0][:2].upper()
        return f'{parts[0][0]}{parts[-1][0]}'.upper()

    def get_average_rating(self, obj: TutorProfile) -> float | None:
        avg = getattr(obj, 'avg_rating', None)
        return round(float(avg), 1) if avg is not None else None

    def get_review_count(self, obj: TutorProfile) -> int:
        return int(getattr(obj, 'total_reviews', 0) or 0)


class TutorDetailSerializer(TutorListSerializer):
    reviews = serializers.SerializerMethodField()

    class Meta(TutorListSerializer.Meta):
        fields = TutorListSerializer.Meta.fields + ('bio', 'batch_timings', 'reviews')

    def get_reviews(self, obj: TutorProfile):
        qs = obj.reviews.select_related('reviewer', 'enquiry__class_level', 'enquiry__subject').all()
        return PublicReviewSerializer(qs, many=True).data
