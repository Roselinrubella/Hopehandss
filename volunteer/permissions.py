from rest_framework.permissions import BasePermission, SAFE_METHODS

class IsAdminUserOrReadOnly(BasePermission):
    """
    Allows access only to admin users, or read-only access to anonymous users.
    """

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return request.user and request.user.is_staff

class AllowCreate(BasePermission):
    """
    Allows unauthenticated users to create new objects.
    """
    def has_permission(self, request, view):
        return view.action == 'create' or (request.user and request.user.is_authenticated)
