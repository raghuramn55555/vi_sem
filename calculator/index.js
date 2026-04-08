document.querySelector("#calcForm").addEventListener("submit", function (e) {
  e.preventDefault();

  let p = document.querySelector("#p");
  let t = document.querySelector("#t");
  let r = document.querySelector("#r");

  let perror = document.querySelector("#perror");
  let terror = document.querySelector("#terror");
  let rerror = document.querySelector("#rerror");

  perror.textContent = "";
  terror.textContent = "";
  rerror.textContent = "";

  let valid = true;

  let principal = Number(p.value);
  if (isNaN(principal) || principal < 1000 || principal > 9999999999) {
    perror.textContent = "Principal must be between 4 and 10 digits";
    valid = false;
  }

  let time = Number(t.value);
  if (isNaN(time) || time <= 0 || time > 3700) {
    terror.textContent = "Time must be between 1 and 3700 days";
    valid = false;
  }

  let rate = Number(r.value);
  if (isNaN(rate) || rate <= 0 || rate > 5) {
    rerror.textContent = "Rate must be between 1% and 5%";
    valid = false;
  }

  if (valid) {
    let timeInYears = time / 365;
    let si = (principal * timeInYears * rate) / 100;
    let total=(si*timeInYears*12)+principal;

    localStorage.setItem("principal", principal);
    localStorage.setItem("time", timeInYears.toFixed(2));
    localStorage.setItem("rate", rate);
    localStorage.setItem("si", si.toFixed(2));
    localStorage.setItem("total",total.toFixed(2));

    //to submit the form and redirect to result.html
    document.querySelector("#calcForm").submit();
  }
});
