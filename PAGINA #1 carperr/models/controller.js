function controlAcceso(caso) {

    switch(caso) {

        case 1:
            registrarUsuario();
            break;

        case 2:
            verificarAcceso();
            break;
       
        default:
            console.warn("Caso no válido.");
    }
}