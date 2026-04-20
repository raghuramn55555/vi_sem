from django.shortcuts import render, get_object_or_404, redirect
from .models import Student

def student_list(request):
    students = Student.objects.all()
    return render(request, 'myapp/list.html', {'students': students})

def student_add(request):
    if request.method == 'POST':
        Student.objects.create(
            name=request.POST['name'],
            age=request.POST['age'],
        )
        return redirect('list')
    return render(request, 'myapp/form.html', {'action': 'Add'})

def student_edit(request, pk):
    student = get_object_or_404(Student, pk=pk)
    if request.method == 'POST':
        student.name = request.POST['name']
        student.age  = request.POST['age']
        student.save()
        return redirect('list')
    return render(request, 'myapp/form.html', {'action': 'Edit', 'student': student})

def student_delete(request, pk):
    get_object_or_404(Student, pk=pk).delete()
    return redirect('list')
