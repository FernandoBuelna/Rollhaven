const inicializarDatos = () => {
    const datosIniciales = {
        rollhaven_productos: productosIniciales,
        rollhaven_categorias: categoriasIniciales,
        rollhaven_usuarios: usuariosIniciales,
        rollhaven_carrito: [],
        rollhaven_direcciones: [],
        rollhaven_pedidos: []
    };

    Object.entries(datosIniciales).forEach(([clave, datos]) => {
        if (localStorage.getItem(clave) === null) {
            localStorage.setItem(clave, JSON.stringify(datos));
        }
    });

    console.log("Rollhaven: datos inicializados correctamente");
};

inicializarDatos();