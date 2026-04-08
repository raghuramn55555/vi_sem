var app = angular.module("myApp", ["ngRoute"]);
app.config(function($routeProvider) {
  $routeProvider
    .when("/home", {
      templateUrl: "home.html",
      controller: "HomeCtrl"
    })
    .when("/about", {
      templateUrl: "about.html",
      controller: "AboutCtrl"
    })
    .otherwise({
      redirectTo: "/home"
    });
});
app.controller("HomeCtrl", function($scope) {
  $scope.message = "Welcome to the Home page";
});

app.controller("AboutCtrl", function($scope) {
  $scope.message = "This is the About page";
});
