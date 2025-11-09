const express=require('express');
const app=express();

app.get("/",(req,res)=>{
    res.send("Hello");
});

app.get("/products",(req,res)=>{
    const products=[
        {
            id:1,
            label:"Hi"
        },
        {
            id:2,
            label:"Hello"
        },
        {
            id:3,
            label:"Amazon"
        }
    ]
    res.send(products);
})

app.get("/products/:productsId",(req,res)=>{
    const productId=parseInt(req.params.productsId)
    const products=[
        {
            id:1,
            label:"Hi"
        },
        {
            id:2,
            label:"Hello"
        },
        {
            id:3,
            label:"Amazon"
        }
    ];
    const getSingleProduct =products.find(products => products.id===productId);
    if (getSingleProduct){
        res.json(getSingleProduct);
    }else{
        res.status(404).send("Product Not Found!");
    }

})

app.listen(3000,()=>{
    console.log("Listening on 3000");
});