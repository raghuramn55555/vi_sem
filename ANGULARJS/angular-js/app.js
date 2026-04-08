// 1) Create module
var app = angular.module('myApp', []);

// 2) Simple controller with some data
app.controller('MainCtrl', function ($scope) {
  $scope.user = {
    name: 'Raghu',
    role: 'Full‑stack Developer'
  };
});

// 3) Custom directive
app.directive('userCard', function () {
  return {
    restrict: 'E',          // E = use as Element <user-card>
    scope: {                // isolate scope, bind attributes
      name: '=',
      role: '='
    },
    template: `
      <div style="border:1px solid #ccc; padding:10px; border-radius:4px;">
        <h3>{{ name }}</h3>
        <p>{{ role }}</p>
      </div>
    `
    // link: function(scope, element, attrs) { ... }  // optional DOM logic
  };
});
