from django import forms
from .models import MonthlyBudget
from subscriptions.models import Currency


class MonthlyBudgetForm(forms.ModelForm):

    currency = forms.ChoiceField(
        choices=Currency.choices
    )

    class Meta:
        model = MonthlyBudget
        fields = ["amount", "currency"]

        widgets = {
            "amount": forms.NumberInput(attrs={
                "placeholder": "Enter monthly budget",
                "min": "0.01",
                "step": "0.01",
            }),
        }

    def clean_amount(self):
        amount = self.cleaned_data["amount"]

        if amount <= 0:
            raise forms.ValidationError(
                "Budget amount must be greater than zero."
            )

        return amount