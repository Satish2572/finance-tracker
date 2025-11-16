from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth.models import User
from django.db.models import Sum, Q
from datetime import datetime
from .models import Category, Transaction, Budget
from .serializers import (
    UserSerializer, 
    RegisterSerializer, 
    CategorySerializer, 
    TransactionSerializer, 
    BudgetSerializer
)


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(
            {"message": "User created successfully"}, 
            status=status.HTTP_201_CREATED
        )
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user(request):
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Category.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class TransactionViewSet(viewsets.ModelViewSet):
    serializer_class = TransactionSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        queryset = Transaction.objects.filter(user=self.request.user)
        
        # Filter by type (expense/income)
        transaction_type = self.request.query_params.get('type', None)
        if transaction_type:
            queryset = queryset.filter(type=transaction_type)
        
        # Filter by category
        category = self.request.query_params.get('category', None)
        if category:
            queryset = queryset.filter(category_id=category)
        
        # Filter by date range
        start_date = self.request.query_params.get('start_date', None)
        end_date = self.request.query_params.get('end_date', None)
        if start_date:
            queryset = queryset.filter(date__gte=start_date)
        if end_date:
            queryset = queryset.filter(date__lte=end_date)
        
        return queryset
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    
    @action(detail=False, methods=['get'])
    def summary(self, request):
        # Get month and year from query params (default to current)
        month = int(request.query_params.get('month', datetime.now().month))
        year = int(request.query_params.get('year', datetime.now().year))
        
        transactions = Transaction.objects.filter(
            user=request.user,
            date__month=month,
            date__year=year
        )
        
        total_income = transactions.filter(type='income').aggregate(
            total=Sum('amount')
        )['total'] or 0
        
        total_expense = transactions.filter(type='expense').aggregate(
            total=Sum('amount')
        )['total'] or 0
        
        # Spending by category
        spending_by_category = transactions.filter(type='expense').values(
            'category__name', 'category__color'
        ).annotate(total=Sum('amount')).order_by('-total')
        
        return Response({
            'total_income': total_income,
            'total_expense': total_expense,
            'balance': total_income - total_expense,
            'spending_by_category': spending_by_category,
        })


class BudgetViewSet(viewsets.ModelViewSet):
    serializer_class = BudgetSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Budget.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    
    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        
        # Add spent amount for each budget
        for budget in queryset:
            spent = Transaction.objects.filter(
                user=request.user,
                category=budget.category,
                type='expense',
                date__month=budget.month,
                date__year=budget.year
            ).aggregate(total=Sum('amount'))['total'] or 0
            budget.spent = spent
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)