from django.shortcuts import render

def home(request):
    data = {
        'items': ['Apple', 'Banana', 'Mango'],
        'users': [
            {'name': 'John', 'email': 'john@example.com'},
            {'name': 'Jane', 'email': 'jane@example.com'},
        ],
        'is_logged_in': True
    }
    return render(request, 'template.html', data)
