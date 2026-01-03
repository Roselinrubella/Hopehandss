from rest_framework import viewsets, generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.decorators import action
from django.shortcuts import get_object_or_404
from .models import Restaurant, MenuItem, Cart, CartItem, Order, OrderItem, Category, Favorite
from .serializers import (
    RestaurantSerializer, MenuItemSerializer, CartSerializer,
    CartItemSerializer, OrderSerializer, CreateOrderSerializer,
    UserSerializer, FavoriteSerializer, UserProfileSerializer
)
from .signup_view import SignupView
from .models import UserProfile

class UserProfileViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def list(self, request):
        profile, created = UserProfile.objects.get_or_create(user=request.user)
        serializer = UserProfileSerializer(profile)
        return Response(serializer.data)

    def create(self, request):
        # Allow updating via post/put logic
        profile, created = UserProfile.objects.get_or_create(user=request.user)
        serializer = UserProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class RestaurantViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Public ViewSet for listing Restaurants and their details.
    """
    queryset = Restaurant.objects.all()
    serializer_class = RestaurantSerializer
    permission_classes = [permissions.AllowAny]

    @action(detail=True, methods=['get'])
    def menu(self, request, pk=None):
        restaurant = self.get_object()
        categories = Category.objects.filter(restaurant=restaurant)
        # Simplified menu structure: Categories with their items
        data = []
        for category in categories:
            items = MenuItem.objects.filter(category=category, is_available=True)
            data.append({
                'category': CategorySerializer(category).data,
                'items': MenuItemSerializer(items, many=True).data
            })
        return Response(data)

class MenuItemViewSet(viewsets.ReadOnlyModelViewSet):
    """
    Public ViewSet for listing Menu Items.
    """
    queryset = MenuItem.objects.filter(is_available=True)
    serializer_class = MenuItemSerializer
    permission_classes = [permissions.AllowAny]


class CartViewSet(viewsets.ModelViewSet):
    serializer_class = CartSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Cart.objects.filter(user=self.request.user)

    def get_object(self):
        cart, created = Cart.objects.get_or_create(user=self.request.user)
        return cart

    @action(detail=False, methods=['post'])
    def add_item(self, request):
        cart = self.get_object()
        menu_item_id = request.data.get('menu_item_id')
        quantity = int(request.data.get('quantity', 1))

        if not menu_item_id:
            return Response({'error': 'menu_item_id is required'}, status=status.HTTP_400_BAD_REQUEST)

        menu_item = get_object_or_404(MenuItem, id=menu_item_id)

        # Check if item already in cart
        cart_item, created = CartItem.objects.get_or_create(cart=cart, menu_item=menu_item)
        if not created:
            cart_item.quantity += quantity
        else:
            cart_item.quantity = quantity
        cart_item.save()

        return Response(CartSerializer(cart).data)

    @action(detail=False, methods=['post'])
    def remove_item(self, request):
        cart = self.get_object()
        menu_item_id = request.data.get('menu_item_id')

        if not menu_item_id:
             return Response({'error': 'menu_item_id is required'}, status=status.HTTP_400_BAD_REQUEST)

        cart_item = get_object_or_404(CartItem, cart=cart, menu_item_id=menu_item_id)
        cart_item.delete()

        return Response(CartSerializer(cart).data)

    @action(detail=False, methods=['post'])
    def clear(self, request):
        cart = self.get_object()
        cart.items.all().delete()
        return Response(CartSerializer(cart).data)


class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).order_by('-created_at')

    def create(self, request, *args, **kwargs):
        serializer = CreateOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        restaurant = serializer.validated_data['restaurant']
        delivery_address = serializer.validated_data['delivery_address']

        # Use filter().first() instead of get_object_or_404 to avoid 404 if cart doesn't exist (it should just be empty)
        cart = Cart.objects.filter(user=request.user).first()
        if not cart or not cart.items.exists():
            return Response({'error': 'Cart is empty'}, status=status.HTTP_400_BAD_REQUEST)

        # Calculate total and create order items
        total_amount = 0
        order_items = []

        # Check if all items belong to the selected restaurant (optional validation)
        # For simplicity, assuming validation is handled or we just proceed.
        # Ideally, we should check if items match the restaurant.

        for item in cart.items.all():
            if item.menu_item.restaurant != restaurant:
                return Response({'error': f'Item {item.menu_item.name} is not from {restaurant.name}'}, status=status.HTTP_400_BAD_REQUEST)
            total_amount += item.menu_item.price * item.quantity

        order = Order.objects.create(
            user=request.user,
            restaurant=restaurant,
            total_amount=total_amount,
            delivery_address=delivery_address,
            status='PENDING' # Simulate payment success immediately for now
        )

        for item in cart.items.all():
            OrderItem.objects.create(
                order=order,
                menu_item=item.menu_item,
                quantity=item.quantity,
                price=item.menu_item.price
            )

        # Clear cart
        cart.items.all().delete()

        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class FavoriteViewSet(viewsets.ModelViewSet):
    serializer_class = FavoriteSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Favorite.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        # Handle unique constraint error gracefully if needed,
        # but DRF ModelViewSet + UniqueTogetherValidator usually handles it.
        # We also need to inject the user.
        try:
            serializer.save(user=self.request.user)
        except Exception as e:
            # If it already exists, we could ignore or error.
            # UniqueValidator should catch it before save though.
            raise e
