"""Admin control panel API views (role == 'admin' only)."""

from django.db.models import Case, IntegerField, When
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.generics import get_object_or_404
from rest_framework.response import Response
from rest_framework.views import APIView

from enquiries.models import Enquiry, Report
from tutors.models import TutorProfile
from .models import User
from .permissions import IsAdminRole


class AdminOverviewView(APIView):
    """GET /api/admin/overview/ — live KPI counts."""

    permission_classes = [IsAdminRole]

    def get(self, _request):
        return Response(
            {
                'total_users': User.objects.count(),
                'total_tutors': TutorProfile.objects.count(),
                'verified_tutors': TutorProfile.objects.filter(
                    verification_status=TutorProfile.VerificationStatus.VERIFIED
                ).count(),
                'pending_verifications': TutorProfile.objects.filter(
                    verification_status=TutorProfile.VerificationStatus.PENDING
                ).count(),
                'open_reports': Report.objects.filter(
                    status__in=[Report.Status.OPEN, Report.Status.REVIEWING]
                ).count(),
                'total_enquiries': Enquiry.objects.count(),
                'completed_enquiries': Enquiry.objects.filter(
                    status=Enquiry.Status.COMPLETED
                ).count(),
            }
        )


class AdminVerificationListView(APIView):
    """GET /api/admin/verifications/ — list tutor verification submissions."""

    permission_classes = [IsAdminRole]

    def get(self, request):
        status_filter = request.query_params.get('status', 'pending').strip().lower()
        qs = TutorProfile.objects.select_related('user', 'locality').annotate(
            priority=Case(
                When(verification_status=TutorProfile.VerificationStatus.PENDING, then=0),
                When(verification_status=TutorProfile.VerificationStatus.REJECTED, then=1),
                When(verification_status=TutorProfile.VerificationStatus.UNVERIFIED, then=2),
                default=3,
                output_field=IntegerField(),
            )
        )
        if status_filter and status_filter != 'all':
            qs = qs.filter(verification_status=status_filter)
        qs = qs.order_by('priority', '-updated_at')

        data = [
            {
                'id': t.id,
                'user_id': t.user_id,
                'display_name': t.centre_name or t.user.full_name,
                'full_name': t.user.full_name,
                'email': t.user.email,
                'provider_type': t.provider_type,
                'centre_name': t.centre_name,
                'current_profession': t.current_profession,
                'locality': t.locality.name if t.locality else '',
                'verification_status': t.verification_status,
                'verification_doc_url': t.verification_doc_url,
                'verification_note': t.verification_note,
                'updated_at': t.updated_at,
            }
            for t in qs
        ]
        return Response({'count': len(data), 'results': data})


class AdminVerificationUpdateView(APIView):
    """PATCH /api/admin/verifications/<tutor_id>/ — approve or reject tutor verification."""

    permission_classes = [IsAdminRole]

    def patch(self, request, tutor_id: int):
        tutor = get_object_or_404(TutorProfile.objects.select_related('user', 'locality'), pk=tutor_id)
        new_status = request.data.get('verification_status', '').strip().lower()
        allowed = {
            TutorProfile.VerificationStatus.VERIFIED,
            TutorProfile.VerificationStatus.REJECTED,
            TutorProfile.VerificationStatus.PENDING,
        }
        if new_status not in allowed:
            return Response(
                {'detail': 'verification_status must be verified, rejected, or pending.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        note = request.data.get('verification_note')
        tutor.verification_status = new_status
        if note is not None:
            tutor.verification_note = str(note).strip()
        tutor.save(update_fields=['verification_status', 'verification_note', 'updated_at'])

        return Response(
            {
                'id': tutor.id,
                'display_name': tutor.centre_name or tutor.user.full_name,
                'verification_status': tutor.verification_status,
                'verification_note': tutor.verification_note,
                'updated_at': tutor.updated_at,
            }
        )


class AdminReportListView(APIView):
    """GET /api/admin/reports/ — list moderation reports."""

    permission_classes = [IsAdminRole]

    def get(self, request):
        status_filter = request.query_params.get('status', 'all').strip().lower()
        qs = Report.objects.select_related('reporter', 'reported_user', 'reported_review__reviewer').all()
        if status_filter == 'open':
            qs = qs.filter(status__in=[Report.Status.OPEN, Report.Status.REVIEWING])
        elif status_filter and status_filter != 'all':
            qs = qs.filter(status=status_filter)

        data = [
            {
                'id': r.id,
                'reporter_name': r.reporter.full_name,
                'reporter_email': r.reporter.email,
                'reported_user_id': r.reported_user_id,
                'reported_user_name': r.reported_user.full_name if r.reported_user else None,
                'reported_user_email': r.reported_user.email if r.reported_user else None,
                'reported_user_status': r.reported_user.account_status if r.reported_user else None,
                'reported_review_id': r.reported_review_id,
                'reported_review_comment': r.reported_review.comment if r.reported_review else None,
                'reported_review_rating': r.reported_review.rating if r.reported_review else None,
                'reason': r.reason,
                'status': r.status,
                'created_at': r.created_at,
            }
            for r in qs
        ]
        return Response({'count': len(data), 'results': data})


class AdminReportUpdateView(APIView):
    """PATCH /api/admin/reports/<report_id>/ — resolve/dismiss report and optionally suspend user."""

    permission_classes = [IsAdminRole]

    def patch(self, request, report_id: int):
        report = get_object_or_404(
            Report.objects.select_related('reported_user', 'reported_review__reviewer'),
            pk=report_id,
        )
        new_status = request.data.get('status', '').strip().lower()
        allowed = {choice for choice, _ in Report.Status.choices}
        if new_status and new_status not in allowed:
            return Response(
                {'detail': 'Invalid report status.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if new_status:
            report.status = new_status
            report.save(update_fields=['status'])

        suspended_user_id = None
        if bool(request.data.get('suspend_user')):
            target_user = report.reported_user
            if target_user is None and report.reported_review is not None:
                target_user = report.reported_review.reviewer
            if target_user is not None and target_user.role != User.Role.ADMIN:
                target_user.account_status = User.AccountStatus.SUSPENDED
                target_user.save(update_fields=['account_status', 'updated_at'])
                Token.objects.filter(user=target_user).delete()
                suspended_user_id = target_user.id

        return Response(
            {
                'id': report.id,
                'status': report.status,
                'suspended_user_id': suspended_user_id,
            }
        )
