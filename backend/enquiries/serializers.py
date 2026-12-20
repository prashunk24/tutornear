"""Serializers for enquiries, messages, saved tutors, reviews, and reports."""

from rest_framework import serializers

from tutors.models import Board, ClassLevel, Subject, TutorProfile
from tutors.serializers import TutorListSerializer
from .models import Enquiry, EnquiryMessage, Report, Review, SavedTutor


class EnquiryMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source='sender.full_name', read_only=True)
    sender_role = serializers.CharField(source='sender.role', read_only=True)

    class Meta:
        model = EnquiryMessage
        fields = ('id', 'enquiry', 'sender', 'sender_name', 'sender_role', 'body', 'is_read', 'created_at')
        read_only_fields = ('id', 'enquiry', 'sender', 'sender_name', 'sender_role', 'is_read', 'created_at')


class EnquiryReviewSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = ('id', 'rating', 'comment', 'created_at')


class EnquirySerializer(serializers.ModelSerializer):
    parent_name = serializers.CharField(source='parent_student.full_name', read_only=True)
    tutor_name = serializers.SerializerMethodField()
    tutor_initials = serializers.SerializerMethodField()
    tutor_locality = serializers.CharField(source='tutor.locality.name', read_only=True, default='')
    class_level_name = serializers.CharField(source='class_level.name', read_only=True, default='')
    subject_name = serializers.CharField(source='subject.name', read_only=True, default='')
    board_name = serializers.CharField(source='board.name', read_only=True, default='')
    messages = EnquiryMessageSerializer(many=True, read_only=True)
    review = serializers.SerializerMethodField()

    class Meta:
        model = Enquiry
        fields = (
            'id',
            'parent_student',
            'parent_name',
            'tutor',
            'tutor_name',
            'tutor_initials',
            'tutor_locality',
            'class_level',
            'class_level_name',
            'subject',
            'subject_name',
            'board',
            'board_name',
            'preferred_mode',
            'message',
            'status',
            'messages',
            'review',
            'created_at',
            'updated_at',
        )

    def get_tutor_name(self, obj: Enquiry) -> str:
        return obj.tutor.centre_name or obj.tutor.user.full_name

    def get_tutor_initials(self, obj: Enquiry) -> str:
        source = (obj.tutor.centre_name or obj.tutor.user.full_name).strip()
        parts = [p for p in source.split() if p and p[0].isalnum()]
        if not parts:
            return 'TN'
        if len(parts) == 1:
            return parts[0][:2].upper()
        return f'{parts[0][0]}{parts[-1][0]}'.upper()

    def get_review(self, obj: Enquiry):
        rev = getattr(obj, 'review', None)
        return EnquiryReviewSummarySerializer(rev).data if rev else None


class CreateEnquirySerializer(serializers.Serializer):
    tutor = serializers.PrimaryKeyRelatedField(queryset=TutorProfile.objects.all())
    class_level = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    subject = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    board = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    preferred_mode = serializers.ChoiceField(
        choices=TutorProfile.TeachingMode.choices,
        required=False,
        allow_blank=True,
    )
    message = serializers.CharField(required=False, allow_blank=True, max_length=2000)

    def _lookup(self, model, raw):
        if not raw:
            return None
        val = str(raw).strip()
        if not val:
            return None
        if val.isdigit():
            return model.objects.filter(id=int(val)).first()
        return model.objects.filter(slug__iexact=val).first() or model.objects.filter(name__iexact=val).first()

    def create(self, validated_data):
        user = self.context['request'].user
        tutor = validated_data['tutor']
        message = (validated_data.get('message') or '').strip()

        enquiry = Enquiry.objects.create(
            parent_student=user,
            tutor=tutor,
            class_level=self._lookup(ClassLevel, validated_data.get('class_level')),
            subject=self._lookup(Subject, validated_data.get('subject')),
            board=self._lookup(Board, validated_data.get('board')),
            preferred_mode=validated_data.get('preferred_mode') or tutor.teaching_mode,
            message=message,
            status=Enquiry.Status.PENDING,
        )
        if message:
            EnquiryMessage.objects.create(enquiry=enquiry, sender=user, body=message)
        return enquiry


class SavedTutorSerializer(serializers.ModelSerializer):
    tutor = TutorListSerializer(read_only=True)

    class Meta:
        model = SavedTutor
        fields = ('id', 'tutor', 'created_at')


class ReviewCreateSerializer(serializers.Serializer):
    rating = serializers.IntegerField(min_value=1, max_value=5)
    comment = serializers.CharField(required=False, allow_blank=True, max_length=1500)


class ReportCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Report
        fields = ('id', 'reported_user', 'reported_review', 'reason', 'status', 'created_at')
        read_only_fields = ('id', 'status', 'created_at')

    def validate(self, attrs):
        if not attrs.get('reported_user') and not attrs.get('reported_review'):
            raise serializers.ValidationError(
                'Provide either reported_user or reported_review.'
            )
        return attrs
