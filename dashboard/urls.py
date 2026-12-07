from . import views
from django.urls import path

urlpatterns = [
    path('', views.DashboardView.as_view(), name='dashboard'),
    path('budget/',views.MonthlyBudgetView.as_view(), name='monthly_budget'),
]