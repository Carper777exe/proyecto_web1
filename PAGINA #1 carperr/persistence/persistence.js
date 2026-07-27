const fs = require("fs");

function guardarUsuario(usuario){

    let usuarios = [];

    if(fs.existsSync("./persistence/usuarios.json")){

        let datos =
        fs.readFileSync(
        "./persistence/usuarios.json",
        "utf-8"
        );

        usuarios = JSON.parse(datos);
    }

    usuarios.push(usuario);

    fs.writeFileSync(
        "./persistence/usuarios.json",
        JSON.stringify(usuarios, null, 2)
    );

    console.log("Usuario guardado");
}

module.exports = { guardarUsuario };