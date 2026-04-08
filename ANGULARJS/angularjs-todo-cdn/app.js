// app.js
var app = angular.module('todoApp', []);

app.controller('TodoController', function($scope) {
  $scope.todos = [];

  $scope.addTodo = function() {
    if ($scope.newTodo && $scope.newTodo.trim() !== '') {
      $scope.todos.push($scope.newTodo.trim());
      $scope.newTodo = '';
    }
  };

  $scope.removeTodo = function(index) {
    $scope.todos.splice(index, 1);
  };
});
