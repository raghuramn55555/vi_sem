const express=require("express");

const app=express()

const path=require("path");

app.use(express.static(path.join(__dirname,"public")))
 
app.set("views",path.join(__dirname,"views"));
app.set("view engine","ejs");
app.use(express.static(path.join(__dirname)))
app.use(express.urlencoded({extended:true}))

const mongoose=require("mongoose");

mongoose.connect("mongodb://localhost:27017/si")
.then((res)=>{
    console.log("MongoDB")
})
.catch((er)=>{
    console.log(err);
})

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    password: { type: String, required: true }
});

const user=new mongoose.model("user",userSchema)

app.get("/",(req,res)=>{
    res.render("index.ejs")
})

app.get("/register",(req,res)=>{
    res.render("new.ejs")
})

app.post("/cal", (req, res) => {
    let { aname, apassword } = req.body;

    user.findOne({ name: aname, password: apassword })
        .then((resu) => {
            if (resu) {
                console.log("Login successful:", resu.name, resu.password);
                res.render("cal.ejs", { name: resu.name });
            } else {
                console.log("Invalid credentials");
                res.send(`Invalid username or password <br> New User ?? <a href="/register">Register</a>`);
            }
        })
        .catch((err) => {
            console.log(err);
            res.status(500).send("Server error");
        });
});

app.post("/new",(req,res)=>{
    let {name,password}=req.body;
    user.insertOne({name:name,password:password})
    .then((resu)=>{
        res.render("cal.ejs",{name})
    })
    .catch((err)=>{
        res.send("error occured")
    })
})

app.post("/resu", (req, res) => {
    let { p, t, r } = req.body;   // values come from form inputs

    let principal = Number(p);
    let time = Number(t);
    let rate = Number(r);

    // validation
    if (isNaN(principal) || principal < 1000 || principal > 9999999999) {
        return res.send("Principal must be between 4 and 10 digits");
    }
    if (isNaN(time) || time <= 0 || time > 3700) {
        return res.send("Time must be between 1 and 3700 days");
    }
    if (isNaN(rate) || rate <= 0 || rate > 5) {
        return res.send("Rate must be between 1% and 5%");
    }

    // calculation
    let timeInYears = time / 365;
    let si = (principal * timeInYears * rate) / 100;
    let total = si + principal;

    // render results.ejs with data
    res.render("results.ejs", {
        principal,
        time: timeInYears.toFixed(2),
        rate,
        si: si.toFixed(2),
        total: total.toFixed(2)
    });
});

app.listen(9696,()=>{
    console.log("priya its working !!!")
})