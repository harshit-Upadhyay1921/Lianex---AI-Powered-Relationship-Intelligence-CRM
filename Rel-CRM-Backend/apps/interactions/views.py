from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.filters import SearchFilter, OrderingFilter
from django_filters.rest_framework import DjangoFilterBackend

from .models import Interaction
from .serializers import InteractionSerializer

from apps.contacts.models import Contact
from apps.audit.services import AuditService
from apps.audit.models import AuditLog


class InteractionViewSet(viewsets.ModelViewSet):
    serializer_class = InteractionSerializer
    queryset = Interaction.objects.all()
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['contact', 'interaction_type']
    search_fields = ['contact__name']
    ordering_fields = ['interaction_date', 'created_at']

    def get_queryset(self):
        """
        Return only interactions whose associated contact belongs
        to the currently authenticated user.
        """
        return Interaction.objects.filter(
            contact__owner=self.request.user
        ).order_by("-interaction_date")

    def perform_create(self, serializer):
        interaction = serializer.save()

        contact = interaction.contact

        contact.status = Contact.Status.ACTIVE
        contact.relationship_score = 100
        contact.summary_status = Contact.SummaryStatus.STALE
        contact.save(
            update_fields=[
                "status",
                "relationship_score",
                "summary_status",
            ]
        )

        AuditService.log_action(
            user=self.request.user,
            contact=contact,
            action=AuditLog.Action.UPDATE,
            description=f"Reactivated contact '{contact.name}' after new interaction.",
        )


# perform_create() in InteractionViewSet

# Creating a new interaction means the relationship becomes active again.
# Immediately reactivate the contact and reset its relationship score to 100
# instead of waiting for the nightly Celery recalculation.


# serializer.save() vs model.save()

# serializer.save()
# -----------------
# Creates/updates the model handled by the serializer using validated request data.
#
# model.save()
# ------------
# Persists any manual changes made after serializer.save(), such as updating
# related models (e.g. Contact status or relationship score).