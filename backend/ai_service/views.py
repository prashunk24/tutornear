"""API view for natural-language tutor search parsing."""

from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .parser import parse_search_query


class ParseSearchView(APIView):
    """POST /api/ai/parse-search/ — extract structured filter params from query text."""

    permission_classes = [AllowAny]

    def post(self, request):
        query = request.data.get('query', '')
        if not isinstance(query, str):
            return Response(
                {'detail': 'Field "query" must be a string.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response(parse_search_query(query))
