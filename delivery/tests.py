from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from rest_framework import status
from .models import Restaurant, Category, MenuItem, Cart, CartItem, Order, OrderItem, Favorite, UserProfile

class DeliveryTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(username='testuser', password='password123')
        self.client.force_authenticate(user=self.user)

        self.restaurant = Restaurant.objects.create(name="Test Restaurant", address="123 Test St")
        self.category = Category.objects.create(name="Test Category", restaurant=self.restaurant)
        self.menu_item = MenuItem.objects.create(
            name="Test Item",
            price=10.00,
            category=self.category,
            restaurant=self.restaurant
        )

    def test_list_restaurants(self):
        response = self.client.get('/api/delivery/restaurants/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_add_to_cart(self):
        response = self.client.post('/api/delivery/cart/add_item/', {
            'menu_item_id': self.menu_item.id,
            'quantity': 2
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        cart = Cart.objects.get(user=self.user)
        self.assertEqual(cart.items.count(), 1)
        self.assertEqual(cart.items.first().quantity, 2)

    def test_create_order(self):
        # Add to cart first
        self.client.post('/api/delivery/cart/add_item/', {
            'menu_item_id': self.menu_item.id,
            'quantity': 1
        })

        response = self.client.post('/api/delivery/orders/', {
            'restaurant': self.restaurant.id,
            'delivery_address': '456 Order St'
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Order.objects.count(), 1)
        self.assertEqual(CartItem.objects.count(), 0) # Cart should be cleared

    def test_empty_cart_order(self):
        response = self.client.post('/api/delivery/orders/', {
            'restaurant': self.restaurant.id,
            'delivery_address': '456 Order St'
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_favorites(self):
        response = self.client.post('/api/delivery/favorites/', {
            'restaurant_id': self.restaurant.id
        })
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(Favorite.objects.filter(user=self.user, restaurant=self.restaurant).exists())

        response = self.client.get('/api/delivery/favorites/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_user_profile(self):
        # Create profile via create (or it auto creates on list if we hit list first)
        response = self.client.post('/api/delivery/profile/', {
            'phone_number': '1234567890',
            'address': 'My Address'
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(UserProfile.objects.filter(user=self.user).exists())

        profile = UserProfile.objects.get(user=self.user)
        self.assertEqual(profile.phone_number, '1234567890')
