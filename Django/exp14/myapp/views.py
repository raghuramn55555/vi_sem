from django.shortcuts import render

def home(request):
    data = {
        'name': 'Raghu Ram',
        'course': 'B.Tech CSE',
        'items': ['Python', 'Django', 'HTML'],
    }
    return render(request, 'myapp/index.html', data)
