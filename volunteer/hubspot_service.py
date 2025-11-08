import requests
from django.conf import settings

def create_or_update_hubspot_contact(volunteer):
    api_key = settings.HUBSPOT_API_KEY
    url = f'https://api.hubapi.com/crm/v3/objects/contacts?hapikey={api_key}'

    properties = {
        "email": volunteer.email,
        "firstname": volunteer.first_name,
        "lastname": volunteer.last_name,
        "phone": volunteer.phone_number,
        "address": volunteer.address,
        "skills": volunteer.skills,
        "interests": volunteer.interests,
        "availability": volunteer.availability,
        "application_status": volunteer.application_status,
    }

    if volunteer.hubspot_contact_id:
        update_url = f'https://api.hubapi.com/crm/v3/objects/contacts/{volunteer.hubspot_contact_id}?hapikey={api_key}'
        response = requests.patch(update_url, json={"properties": properties})
    else:
        response = requests.post(url, json={"properties": properties})

    if response.status_code in [200, 201]:
        contact_data = response.json()
        volunteer.hubspot_contact_id = contact_data['id']
        volunteer.save()
        return True
    return False
