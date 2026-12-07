from django.shortcuts import render


def home(request):
    """Temporary home page used only to check that the setup works."""
    return render(request, "home.html")