const express = require('express')
const app = express();

app.use(express.json());
app.use(express.urlencoded({extended:true}));

app.set("view engine","ejs");

const path = require('path')
app.use(express.static(path.join(__dirname,"public")));

const cookieParser = require('cookie-parser')
app.use(cookieParser());

const userModel  =require('./models/user')

const bcrypt = require('bcrypt')

const jwt =  require('jsonwebtoken')

app.get('/',function(req,res){
    res.render("index");
})

app.post('/create',function(req,res){
    let{username,email,password,age} = req.body;

    bcrypt.genSalt(10,function(err,salt){
        bcrypt.hash(password,salt,function(err,hash){
                userModel.create({
                                username,
                                email,
                                password:hash,
                                age
                }).then(function(CreateUser){
                     let token = jwt.sign({email},"shhhhh");
                     res.cookie("token",token);

                     res.redirect('/login')
                    // res.send(CreateUser);                       
                 })

           
        })
    })
    
   
})

app.get('/logout',function(req,res){
    res.cookie("token","");
    res.redirect('/');
})

app.get('/login',function(req,res){
    res.render('login');
})

app.post('/login',function(req,res){
    userModel.findOne({email:req.body.email}).then(function(user){
        if(!user) return res.send("Somthing is wrong");

    bcrypt.compare(req.body.password,user.password,function(err,result){
        if(result) {
            let token = jwt.sign({email:user.email},"shhhhh");
            res.cookie("token",token);
            res.send("yes you can login");
        }   
        else res.send("Somthing is wrong");
    })

    })
})

app.listen(3000,function(){
    console.log("run...");
})