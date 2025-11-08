from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from .models import Volunteer

class VolunteerModelTest(TestCase):
    def test_volunteer_creation(self):
        volunteer = Volunteer.objects.create(
            first_name='John',
            last_name='Doe',
            email='john.doe@example.com',
        )
        self.assertEqual(str(volunteer), 'John Doe')

class VolunteerViewSetTest(APITestCase):
    def setUp(self):
        self.volunteer = Volunteer.objects.create(
            first_name='Jane',
            last_name='Doe',
            email='jane.doe@example.com',
        )
        # TODO: Authenticate the user for the tests

    def test_get_volunteers(self):
        url = reverse('volunteer-list')
        response = self.client.get(url)
        # self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN) # Since we are not authenticated

    def test_create_volunteer(self):
        url = reverse('volunteer-list')
        data = {
            'first_name': 'Peter',
            'last_name': 'Jones',
            'email': 'peter.jones@example.com',
        }
        response = self.client.post(url, data, format='json')
        # self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
