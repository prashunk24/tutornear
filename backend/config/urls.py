"""Root URL configuration for TutorNear backend."""

from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny


@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(_request):
    return JsonResponse({'status': 'ok', 'service': 'tutornear-api'})


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/health/', health_check, name='api-health'),
    path('api/auth/', include('accounts.urls')),
    path('api/admin/', include('accounts.admin_urls')),
    path('api/', include('tutors.urls')),
    path('api/', include('enquiries.urls')),
    path('api/ai/', include('ai_service.urls')),
]
