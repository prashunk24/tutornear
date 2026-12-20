"""Django Admin configuration for accounts."""

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    ordering = ('-date_joined',)
    list_display = (
        'email',
        'full_name',
        'role',
        'account_status',
        'default_class',
        'default_board',
        'default_locality',
        'is_staff',
        'date_joined',
    )
    list_filter = ('role', 'account_status', 'is_staff', 'is_active')
    search_fields = ('email', 'full_name', 'default_locality')
    readonly_fields = ('date_joined', 'updated_at', 'last_login')

    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Profile', {'fields': ('full_name', 'role', 'account_status')}),
        (
            'Learner Defaults',
            {'fields': ('default_class', 'default_board', 'default_locality')},
        ),
        (
            'Permissions',
            {
                'fields': (
                    'is_active',
                    'is_staff',
                    'is_superuser',
                    'groups',
                    'user_permissions',
                )
            },
        ),
        ('Dates', {'fields': ('last_login', 'date_joined', 'updated_at')}),
    )

    add_fieldsets = (
        (
            None,
            {
                'classes': ('wide',),
                'fields': (
                    'email',
                    'full_name',
                    'role',
                    'account_status',
                    'password1',
                    'password2',
                ),
            },
        ),
    )
