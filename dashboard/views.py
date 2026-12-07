from django.shortcuts import render, redirect
from django.views import View
from django.contrib.auth.mixins import LoginRequiredMixin
from django.utils import timezone
from subscriptions.models import BillingCycle, Status
from datetime import timedelta
from decimal import Decimal
from .models import MonthlyBudget
from django.contrib import messages
from .forms import MonthlyBudgetForm


class DashboardView(LoginRequiredMixin, View):

    def get(self, request):

        subscriptions = request.user.subscriptions.filter(
            status=Status.ACTIVE
        )

        total_subscriptions = subscriptions.count()

        currency_totals = {}
        category_totals = {}

        for subscription in subscriptions:

            currency = subscription.currency

            if currency not in currency_totals:
                currency_totals[currency] = {
                    "monthly": Decimal("0.00"),
                    "yearly": Decimal("0.00"),
                }

            if subscription.billing_cycle == BillingCycle.MONTHLY:

                currency_totals[currency]["monthly"] += subscription.price
                currency_totals[currency]["yearly"] += subscription.price * 12

            elif subscription.billing_cycle == BillingCycle.YEARLY:

                currency_totals[currency]["monthly"] += subscription.price / 12
                currency_totals[currency]["yearly"] += subscription.price

            category = (
                subscription.category.name
                if subscription.category
                else "Uncategorized"
            )

            if currency not in category_totals:
                category_totals[currency] = {}

            if category not in category_totals[currency]:
                category_totals[currency][category] = Decimal("0.00")

            if subscription.billing_cycle == BillingCycle.MONTHLY:
                monthly_cost = subscription.price

            elif subscription.billing_cycle == BillingCycle.YEARLY:
                monthly_cost = subscription.price / 12

            else:
                continue

            category_totals[currency][category] += monthly_cost

        today = timezone.localdate()
        next_week = today + timedelta(days=7)

        upcoming_renewals = subscriptions.filter(
            renewal_date__range=[today, next_week]
        ).order_by("renewal_date")

        renewing_soon_count = upcoming_renewals.count()

        for subscription in upcoming_renewals:
            subscription.days_left = (
                subscription.renewal_date - today
            ).days

        budget = MonthlyBudget.objects.filter(
            user=request.user
        ).first()

        budget_summary = None

        if budget:

            monthly_cost = currency_totals.get(
                budget.currency, {}
            ).get("monthly", Decimal("0.00"))

            remaining = budget.amount - monthly_cost

            percentage_used = (
                (monthly_cost / budget.amount) * 100
                if budget.amount > 0
                else Decimal("0.00")
            )

            budget_summary = {
                "currency": budget.currency,
                "amount": budget.amount,
                "monthly_spending": monthly_cost,
                "remaining": remaining,
                "percentage_used": percentage_used,
                "progress_width": min(percentage_used, 100),
                "is_over_budget": monthly_cost > budget.amount,
            }

        context = {
            "title": "Dashboard",
            "total_subscriptions": total_subscriptions,
            "currency_totals": currency_totals,
            "category_totals": category_totals,
            "monthly_spending": currency_totals.get(
                "INR", {}
            ).get("monthly", Decimal("0.00")),
            "yearly_spending": currency_totals.get(
                "INR", {}
            ).get("yearly", Decimal("0.00")),
            "renewing_soon": renewing_soon_count,
            "upcoming_renewals": upcoming_renewals,
            "budget_summary": budget_summary,
        }

        return render(
            request,
            "dashboard/home.html",
            context,
        )

class MonthlyBudgetView(LoginRequiredMixin, View):

    def post(self, request):

        budget = MonthlyBudget.objects.filter(
            user=request.user
        ).first()

        form = MonthlyBudgetForm(
            request.POST,
            instance=budget
        )

        if form.is_valid():

            monthly_budget = form.save(commit=False)
            monthly_budget.user = request.user
            monthly_budget.save()

            messages.success(
                request,
                "Monthly budget saved successfully."
            )

        else:

            for errors in form.errors.values():
                for error in errors:
                    messages.error(request, error)

        return redirect("dashboard")