import csv
import io
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .permissions import AllowCreate
from .models import Volunteer
from .serializers import VolunteerSerializer
from .hubspot_service import create_or_update_hubspot_contact

class VolunteerViewSet(viewsets.ModelViewSet):
    queryset = Volunteer.objects.all()
    serializer_class = VolunteerSerializer
    permission_classes = [AllowCreate]

    def perform_update(self, serializer):
        instance = serializer.save()
        if instance.application_status == 'approved':
            create_or_update_hubspot_contact(instance)

    @action(detail=False, methods=['post'])
    def bulk_import(self, request):
        file = request.FILES.get('file')
        if not file:
            return Response({'error': 'Please provide a file'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            decoded_file = file.read().decode('utf-8')
            io_string = io.StringIO(decoded_file)
            reader = csv.reader(io_string)
            next(reader) # Skip header row

            volunteers_to_create = []
            for row in reader:
                volunteers_to_create.append(
                    Volunteer(
                        first_name=row[0],
                        last_name=row[1],
                        email=row[2],
                        phone_number=row[3],
                        address=row[4],
                        skills=row[5],
                        interests=row[6],
                        availability=row[7],
                    )
                )
            Volunteer.objects.bulk_create(volunteers_to_create)
            return Response({'message': 'Bulk import successful'}, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
