"""Authentication and user profile serializers."""

from django.contrib.auth import authenticate
from rest_framework import serializers

from tutors.models import TutorProfile
from .models import User


class UserSerializer(serializers.ModelSerializer):
    tutor_profile_id = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            'id',
            'email',
            'full_name',
            'role',
            'account_status',
            'default_class',
            'default_board',
            'default_locality',
            'tutor_profile_id',
            'date_joined',
        )
        read_only_fields = ('id', 'email', 'role', 'account_status', 'date_joined')

    def get_tutor_profile_id(self, obj: User) -> int | None:
        profile = getattr(obj, 'tutor_profile', None)
        return profile.id if profile else None


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    role = serializers.ChoiceField(
        choices=[User.Role.PARENT_STUDENT, User.Role.TUTOR],
        default=User.Role.PARENT_STUDENT,
    )
    provider_type = serializers.ChoiceField(
        choices=TutorProfile.ProviderType.choices,
        default=TutorProfile.ProviderType.INDIVIDUAL,
        required=False,
        write_only=True,
    )
    centre_name = serializers.CharField(
        max_length=200,
        required=False,
        allow_blank=True,
        write_only=True,
    )

    class Meta:
        model = User
        fields = (
            'email',
            'password',
            'full_name',
            'role',
            'default_class',
            'default_board',
            'default_locality',
            'provider_type',
            'centre_name',
        )

    def validate_email(self, value: str) -> str:
        normalized = value.strip().lower()
        if User.objects.filter(email=normalized).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return normalized

    def create(self, validated_data):
        provider_type = validated_data.pop('provider_type', TutorProfile.ProviderType.INDIVIDUAL)
        centre_name = validated_data.pop('centre_name', '').strip()
        password = validated_data.pop('password')
        user = User.objects.create_user(password=password, **validated_data)

        if user.role == User.Role.TUTOR:
            TutorProfile.objects.create(
                user=user,
                provider_type=provider_type,
                centre_name=centre_name if provider_type == TutorProfile.ProviderType.COACHING_CENTRE else '',
                verification_status=TutorProfile.VerificationStatus.UNVERIFIED,
            )
        return user


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs['email'].strip().lower()
        password = attrs['password']
        user = authenticate(username=email, password=password)
        if not user:
            raise serializers.ValidationError('Invalid email or password.')
        if not user.is_active or user.account_status == User.AccountStatus.SUSPENDED:
            raise serializers.ValidationError('This account has been suspended. Please contact support.')
        attrs['user'] = user
        return attrs


class UpdateMeSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('full_name', 'default_class', 'default_board', 'default_locality')
