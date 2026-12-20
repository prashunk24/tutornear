"""Enquiry, messaging, bookmark, review, and moderation report models."""

from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.db.models import Q

from tutors.models import Board, ClassLevel, Subject, TutorProfile


class Enquiry(models.Model):
    """A parent/student enquiry directed to a tutor or coaching centre."""

    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        ACCEPTED = 'accepted', 'Accepted'
        DECLINED = 'declined', 'Declined'
        COMPLETED = 'completed', 'Completed'
        CANCELLED = 'cancelled', 'Cancelled'

    parent_student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='sent_enquiries',
    )
    tutor = models.ForeignKey(
        TutorProfile,
        on_delete=models.CASCADE,
        related_name='enquiries',
    )
    class_level = models.ForeignKey(
        ClassLevel,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='enquiries',
    )
    subject = models.ForeignKey(
        Subject,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='enquiries',
    )
    board = models.ForeignKey(
        Board,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='enquiries',
    )
    preferred_mode = models.CharField(
        max_length=15,
        choices=TutorProfile.TeachingMode.choices,
        blank=True,
        default='',
    )
    message = models.TextField(blank=True, default='')
    status = models.CharField(
        max_length=15,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Enquiry'
        verbose_name_plural = 'Enquiries'

    def __str__(self) -> str:
        return f'Enquiry #{self.pk}: {self.parent_student.full_name} → {self.tutor}'


class EnquiryMessage(models.Model):
    """Message exchanged inside an Enquiry thread."""

    enquiry = models.ForeignKey(
        Enquiry,
        on_delete=models.CASCADE,
        related_name='messages',
    )
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='enquiry_messages',
    )
    body = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']
        verbose_name = 'Enquiry Message'
        verbose_name_plural = 'Enquiry Messages'

    def __str__(self) -> str:
        return f'Message #{self.pk} on Enquiry #{self.enquiry_id}'


class SavedTutor(models.Model):
    """Shortlisted / bookmarked tutor saved by a user."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='saved_tutors',
    )
    tutor = models.ForeignKey(
        TutorProfile,
        on_delete=models.CASCADE,
        related_name='saved_by',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Saved Tutor'
        verbose_name_plural = 'Saved Tutors'
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'tutor'],
                name='unique_user_saved_tutor',
            ),
        ]

    def __str__(self) -> str:
        return f'{self.user.full_name} saved {self.tutor}'


class Review(models.Model):
    """Verified review tied one-to-one with a completed Enquiry."""

    enquiry = models.OneToOneField(
        Enquiry,
        on_delete=models.CASCADE,
        related_name='review',
    )
    reviewer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='reviews_written',
    )
    tutor = models.ForeignKey(
        TutorProfile,
        on_delete=models.CASCADE,
        related_name='reviews',
    )
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
    )
    comment = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Review'
        verbose_name_plural = 'Reviews'

    def clean(self):
        super().clean()
        if self.enquiry_id:
            if self.enquiry.status != Enquiry.Status.COMPLETED:
                raise ValidationError(
                    {'enquiry': 'Reviews can only be submitted for completed enquiries.'}
                )
            if self.reviewer_id and self.reviewer_id != self.enquiry.parent_student_id:
                raise ValidationError(
                    {'reviewer': 'Reviewer must match the enquiry parent/student.'}
                )
            if self.tutor_id and self.tutor_id != self.enquiry.tutor_id:
                raise ValidationError(
                    {'tutor': 'Tutor must match the enquiry tutor.'}
                )

    def __str__(self) -> str:
        return f'{self.rating}/5 review for {self.tutor} (Enquiry #{self.enquiry_id})'


class Report(models.Model):
    """Trust & safety report filed against a user or review."""

    class Status(models.TextChoices):
        OPEN = 'open', 'Open'
        REVIEWING = 'reviewing', 'Under Review'
        RESOLVED = 'resolved', 'Resolved'
        DISMISSED = 'dismissed', 'Dismissed'

    reporter = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='reports_filed',
    )
    reported_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reports_received',
    )
    reported_review = models.ForeignKey(
        Review,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reports',
    )
    reason = models.TextField()
    status = models.CharField(
        max_length=15,
        choices=Status.choices,
        default=Status.OPEN,
        db_index=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Report'
        verbose_name_plural = 'Reports'
        constraints = [
            models.CheckConstraint(
                condition=Q(reported_user__isnull=False) | Q(reported_review__isnull=False),
                name='report_requires_user_or_review',
            ),
        ]

    def clean(self):
        super().clean()
        if not self.reported_user_id and not self.reported_review_id:
            raise ValidationError(
                'A report must reference either a reported user or a reported review.'
            )

    def __str__(self) -> str:
        target = self.reported_review or self.reported_user or 'Unknown target'
        return f'Report #{self.pk} ({self.status}) — {target}'
