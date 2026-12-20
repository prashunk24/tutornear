"""Django Admin configuration for tutors and master lookups."""

from django.contrib import admin

from .models import Board, ClassLevel, Locality, Subject, TutorProfile


@admin.register(ClassLevel)
class ClassLevelAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'sort_order')
    search_fields = ('name', 'slug')
    prepopulated_fields = {'slug': ('name',)}
    ordering = ('sort_order', 'name')


@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug')
    search_fields = ('name', 'slug')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Board)
class BoardAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug')
    search_fields = ('name', 'slug')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Locality)
class LocalityAdmin(admin.ModelAdmin):
    list_display = ('name', 'city', 'state', 'pincode', 'slug')
    list_filter = ('city', 'state')
    search_fields = ('name', 'city', 'pincode', 'slug')
    prepopulated_fields = {'slug': ('name', 'city')}


@admin.register(TutorProfile)
class TutorProfileAdmin(admin.ModelAdmin):
    list_display = (
        'user',
        'provider_type',
        'centre_name',
        'locality',
        'teaching_mode',
        'fee_amount',
        'fee_unit',
        'availability_status',
        'verification_status',
        'updated_at',
    )
    list_filter = (
        'provider_type',
        'teaching_mode',
        'availability_status',
        'verification_status',
        'fee_unit',
        'locality',
    )
    search_fields = (
        'user__email',
        'user__full_name',
        'centre_name',
        'current_profession',
        'locality__name',
    )
    raw_id_fields = ('user', 'locality')
    filter_horizontal = ('class_levels', 'subjects', 'boards')
    readonly_fields = ('created_at', 'updated_at')
