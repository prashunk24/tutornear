"""Master lookup models and TutorProfile for TutorNear."""

from django.conf import settings
from django.db import models
from django.utils.text import slugify


class ClassLevel(models.Model):
    """Academic class level (e.g., Class 1 through Class 12)."""

    name = models.CharField(max_length=50, unique=True)
    slug = models.SlugField(max_length=60, unique=True, blank=True)
    sort_order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ['sort_order', 'name']
        verbose_name = 'Class Level'
        verbose_name_plural = 'Class Levels'

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.name


class Subject(models.Model):
    """Academic subject taught by tutors."""

    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=90, unique=True, blank=True)

    class Meta:
        ordering = ['name']
        verbose_name = 'Subject'
        verbose_name_plural = 'Subjects'

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.name


class Board(models.Model):
    """Education board (e.g., CBSE, ICSE, State Board)."""

    name = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=90, unique=True, blank=True)

    class Meta:
        ordering = ['name']
        verbose_name = 'Board'
        verbose_name_plural = 'Boards'

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.name


class Locality(models.Model):
    """Hyper-local neighbourhood or area lookup."""

    name = models.CharField(max_length=120)
    city = models.CharField(max_length=100, default='')
    state = models.CharField(max_length=100, blank=True, default='')
    pincode = models.CharField(max_length=10, blank=True, default='')
    slug = models.SlugField(max_length=180, unique=True, blank=True)
    latitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        null=True,
        blank=True,
    )
    longitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        null=True,
        blank=True,
    )

    class Meta:
        ordering = ['city', 'name']
        verbose_name = 'Locality'
        verbose_name_plural = 'Localities'
        constraints = [
            models.UniqueConstraint(
                fields=['name', 'city'],
                name='unique_locality_name_city',
            ),
        ]

    def save(self, *args, **kwargs):
        if not self.slug:
            base = f'{self.name} {self.city}'.strip() if self.city else self.name
            self.slug = slugify(base)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f'{self.name}, {self.city}' if self.city else self.name


class TutorProfile(models.Model):
    """Profile for an individual tutor or coaching centre."""

    class ProviderType(models.TextChoices):
        INDIVIDUAL = 'individual', 'Individual Tutor'
        COACHING_CENTRE = 'coaching_centre', 'Coaching Centre'

    class FeeUnit(models.TextChoices):
        MONTH = 'month', 'Per Month'
        HOUR = 'hour', 'Per Hour'

    class TeachingMode(models.TextChoices):
        HOME = 'home', 'Home Tuition'
        CLASSROOM = 'classroom', 'Classroom / Centre'
        BOTH = 'both', 'Both'

    class AvailabilityStatus(models.TextChoices):
        ACCEPTING = 'accepting', 'Accepting Students'
        LIMITED = 'limited', 'Limited Slots'
        FULL = 'full', 'Full'

    class VerificationStatus(models.TextChoices):
        UNVERIFIED = 'unverified', 'Unverified'
        PENDING = 'pending', 'Pending Review'
        VERIFIED = 'verified', 'Verified'
        REJECTED = 'rejected', 'Rejected'

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='tutor_profile',
    )
    provider_type = models.CharField(
        max_length=20,
        choices=ProviderType.choices,
        default=ProviderType.INDIVIDUAL,
        db_index=True,
    )
    centre_name = models.CharField(max_length=200, blank=True, default='')
    batch_timings = models.TextField(blank=True, default='')
    current_profession = models.CharField(max_length=150, blank=True, default='')
    bio = models.TextField(blank=True, default='')
    experience_years = models.PositiveSmallIntegerField(default=0)
    fee_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
    )
    fee_unit = models.CharField(
        max_length=10,
        choices=FeeUnit.choices,
        default=FeeUnit.MONTH,
    )
    teaching_mode = models.CharField(
        max_length=15,
        choices=TeachingMode.choices,
        default=TeachingMode.BOTH,
        db_index=True,
    )
    locality = models.ForeignKey(
        Locality,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='tutors',
    )
    # Approximate location for hyper-local discovery (never expose exact home address)
    latitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        null=True,
        blank=True,
    )
    longitude = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        null=True,
        blank=True,
    )
    availability_status = models.CharField(
        max_length=15,
        choices=AvailabilityStatus.choices,
        default=AvailabilityStatus.ACCEPTING,
        db_index=True,
    )
    offers_free_demo = models.BooleanField(default=True)
    profile_photo_url = models.URLField(max_length=500, blank=True, default='')

    # Verification workflow fields
    verification_status = models.CharField(
        max_length=15,
        choices=VerificationStatus.choices,
        default=VerificationStatus.UNVERIFIED,
        db_index=True,
    )
    verification_doc_url = models.URLField(max_length=500, blank=True, default='')
    verification_note = models.TextField(blank=True, default='')

    # Academic coverage
    class_levels = models.ManyToManyField(
        ClassLevel,
        blank=True,
        related_name='tutors',
    )
    subjects = models.ManyToManyField(
        Subject,
        blank=True,
        related_name='tutors',
    )
    boards = models.ManyToManyField(
        Board,
        blank=True,
        related_name='tutors',
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']
        verbose_name = 'Tutor Profile'
        verbose_name_plural = 'Tutor Profiles'

    def __str__(self) -> str:
        display_name = self.centre_name or self.user.full_name
        return f'{display_name} ({self.get_provider_type_display()})'
