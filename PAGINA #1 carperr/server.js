const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();

app.use(express.json());
app.use(express.static(__dirname));

/* =========================
   REGISTRO DE USUARIOS
========================= */
app.post("/guardar", (req, res) => {
    //ruta
    const rutaArchivo = path.join(__dirname, "persistence", "usuarios.json");

    let usuarios = [];

    if(fs.existsSync(rutaArchivo)){
        usuarios = JSON.parse(fs.readFileSync(rutaArchivo, "utf-8"));
    }

    const existe = usuarios.find(
    usuario => usuario.email === req.body.email
    );

    if(existe){

       return res.json({
         nuevoUsuario: false,
         descuento: existe.descuento
      });

    }

const descuento = Math.min(req.body.edad, 50);

const nuevoUsuario = {
    ...req.body,
    descuento
};

usuarios.push(nuevoUsuario);

fs.writeFileSync(
    rutaArchivo,
    JSON.stringify(usuarios, null, 2)
);

console.log("Usuario registrado");

res.json({
    nuevoUsuario: true
});
});


//   CONSUMO API EXTERNA

app.post("/guardar-api", (req, res) => {

    const rutaArchivo = path.join(__dirname, "persistence", "usuarios.json");

    let usuarios = [];

    if(fs.existsSync(rutaArchivo)){
        usuarios = JSON.parse(fs.readFileSync(rutaArchivo, "utf-8"));
    }

    usuarios.push(...req.body); // API lista

    fs.writeFileSync(rutaArchivo, JSON.stringify(usuarios, null, 2));

    console.log("API guardada");

    res.json({ mensaje: "API guardada correctamente" });
});

app.get("/usuarios", (req, res) => {

    const rutaArchivo = path.join(__dirname, "persistence", "usuarios.json");

    let usuarios = [];

    if (fs.existsSync(rutaArchivo)) {
        usuarios = JSON.parse(
            fs.readFileSync(rutaArchivo, "utf-8")
        );
    }

    res.json(usuarios);
});
app.post("/validar-cupon", (req, res) => {

    const rutaCupones = path.join(
        __dirname,
        "persistence",
        "cupones.json"
    );

    let cupones = [];

    if(fs.existsSync(rutaCupones)){

        cupones = JSON.parse(
            fs.readFileSync(rutaCupones, "utf-8")
        );

    }

    const cupon = cupones.find(
        c => c.codigo === req.body.codigo
    );

    if(cupon){

        return res.json({
            valido: true,
            descuento: cupon.descuento
        });

    }

    res.json({
        valido: false
    });

});

app.listen(3000, () => {
    console.log("Servidor en http://localhost:3000");
});