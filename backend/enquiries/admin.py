"""Django Admin configuration for enquiries, reviews, and reports."""

from django.contrib import admin

from .models import Enquiry, EnquiryMessage, Report, Review, SavedTutor


class EnquiryMessageInline(admin.TabularInline):
    model = EnquiryMessage
    extra = 0
    raw_id_fields = ('sender',)
    readonly_fields = ('created_at',)


@admin.register(Enquiry)
class EnquiryAdmin(admin.ModelAdmin):
    list_display = (
        'id',
        'parent_student',
        'tutor',
        'class_level',
        'subject',
        'board',
        'preferred_mode',
        'status',
        'created_at',
    )
    list_filter = ('status', 'preferred_mode', 'class_level', 'board')
    search_fields = (
        'parent_student__email',
        'parent_student__full_name',
        'tutor__user__email',
        'tutor__user__full_name',
        'tutor__centre_name',
        'message',
    )
    raw_id_fields = ('parent_student', 'tutor')
    readonly_fields = ('created_at', 'updated_at')
    inlines = [EnquiryMessageInline]


@admin.register(EnquiryMessage)
class EnquiryMessageAdmin(admin.ModelAdmin):
    list_display = ('id', 'enquiry', 'sender', 'is_read', 'created_at')
    list_filter = ('is_read', 'created_at')
    search_fields = ('body', 'sender__email', 'sender__full_name')
    raw_id_fields = ('enquiry', 'sender')
    readonly_fields = ('created_at',)


@admin.register(SavedTutor)
class SavedTutorAdmin(admin.ModelAdmin):
    list_display = ('user', 'tutor', 'created_at')
    search_fields = ('user__email', 'user__full_name', 'tutor__user__full_name', 'tutor__centre_name')
    raw_id_fields = ('user', 'tutor')
    readonly_fields = ('created_at',)


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ('id', 'enquiry', 'reviewer', 'tutor', 'rating', 'created_at')
    list_filter = ('rating', 'created_at')
    search_fields = ('reviewer__email', 'reviewer__full_name', 'tutor__user__full_name', 'comment')
    raw_id_fields = ('enquiry', 'reviewer', 'tutor')
    readonly_fields = ('created_at', 'updated_at')


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ('id', 'reporter', 'reported_user', 'reported_review', 'status', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('reporter__email', 'reported_user__email', 'reason')
    raw_id_fields = ('reporter', 'reported_user', 'reported_review')
    readonly_fields = ('created_at',)
