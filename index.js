const express = require('express')
require('dotenv').config()
const session = require('express-session')

const app = express()

app.set('view engine', 'ejs')
app.use(express.urlencoded({ extended: false }))
app.use(express.static('public'))
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } 
}))

app.get("/", (req, res) => {
    res.render("index")
})

app.listen('3000', () =>{
    console.log('http://127.0.0.1:3000')
})