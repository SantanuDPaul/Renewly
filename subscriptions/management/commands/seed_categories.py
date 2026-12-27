from django.core.management.base import BaseCommand
from django.utils.text import slugify
from subscriptions.models import Category


class Command(BaseCommand):
    help = "Seed default subscription categories"

    def handle(self, *args, **options):
        categories = [
            "AI",
            "Cloud Storage",
            "Education",
            "Entertainment",
            "Gaming",
            "Health & Fitness",
            "Internet & Telecom",
            "Music",
            "News & Reading",
            "Security & VPN",
            "Shopping",
            "Other",
        ]

        created_count = 0

        for name in categories:
            category, created = Category.objects.get_or_create(
                slug=slugify(name),
                defaults={"name": name},
            )

            if created:
                created_count += 1
                self.stdout.write(
                    self.style.SUCCESS(f"Created: {name}")
                )
            else:
                self.stdout.write(f"Already exists: {name}")

        self.stdout.write(
            self.style.SUCCESS(
                f"\nSeeding completed. {created_count} categories created."
            )
        )