// Variables globales
const API_URL = "https://dummyjson.com/products/category/smartphones";
const productosContainer = document.getElementById("productos-container");
const loadingElement = document.getElementById("loading");
const errorElement = document.getElementById("error-message");
const errorTextElement = document.getElementById("error-text");
const paginacionElement = document.getElementById("paginacion");
const filtrosElement = document.getElementById("filtros");
const prevPageBtn = document.getElementById("prev-page");
const nextPageBtn = document.getElementById("next-page");
const precioMin = document.getElementById("precio-min");
const precioMax = document.getElementById("precio-max");
const precioMinValue = document.getElementById("precio-min-value");
const precioMaxValue = document.getElementById("precio-max-value");
const stockOnly = document.getElementById("stock-only");
const aplicarFiltrosBtn = document.getElementById("aplicar-filtros");

let productos = [];
let productosFiltrados = [];
let paginaActual = 1;
const productosPorPagina = 6;


document.addEventListener('DOMContentLoaded', function() {
    cargarProductos();
    
  
    precioMin.addEventListener('input', actualizarValoresFiltro);
    precioMax.addEventListener('input', actualizarValoresFiltro);
    aplicarFiltrosBtn.addEventListener('click', aplicarFiltros);
});


async function cargarProductos() {
    try {
        const respuesta = await fetch(API_URL);
        
        if (!respuesta.ok) {
            throw new Error(`Error ${respuesta.status}: ${respuesta.statusText}`);
        }

        const datos = await respuesta.json();
        productos = datos.products || [];
        
      
        loadingElement.classList.add("d-none");
        filtrosElement.classList.remove("d-none");
        
       
        aplicarFiltros();
        
    } catch (error) {
        console.error("Error al cargar productos:", error);
        loadingElement.classList.add("d-none");
        errorElement.classList.remove("d-none");
        errorTextElement.textContent = `Error al cargar los productos: ${error.message}`;
    }
}


function actualizarValoresFiltro() {
    precioMinValue.textContent = precioMin.value;
    precioMaxValue.textContent = precioMax.value;
}


function aplicarFiltros() {
    const min = parseInt(precioMin.value);
    const max = parseInt(precioMax.value);
    const soloStock = stockOnly.checked;
    
    productosFiltrados = productos.filter(producto => {
        const cumplePrecio = producto.price >= min && producto.price <= max;
        const cumpleStock = !soloStock || producto.stock > 0;
        return cumplePrecio && cumpleStock;
    });
    
  
    paginaActual = 1;
    
   
    mostrarProductos();
    actualizarPaginacion();
}


function mostrarProductos() {

    const inicio = (paginaActual - 1) * productosPorPagina;
    const fin = inicio + productosPorPagina;
    const productosPagina = productosFiltrados.slice(inicio, fin);
    
  
    productosContainer.innerHTML = '';
    
    if (productosPagina.length === 0) {
        productosContainer.innerHTML = `
            <div class="col-12 text-center py-5">
                <i class="bi bi-search display-1 text-muted"></i>
                <h3 class="mt-3">No se encontraron productos</h3>
                <p>Intenta ajustar los filtros de búsqueda</p>
            </div>
        `;
        return;
    }

    productosPagina.forEach(producto => {
        const productoCard = crearCardProducto(producto);
        productosContainer.appendChild(productoCard);
    });
    
   
    productosContainer.classList.remove("d-none");
}


function crearCardProducto(producto) {
    const col = document.createElement('div');
    col.className = 'col';
    
   
    let claseStock = 'stock-disponible';
    if (producto.stock === 0) {
        claseStock = 'stock-agotado';
    } else if (producto.stock < 10) {
        claseStock = 'stock-bajo';
    }
    
  
    const precioOriginal = producto.price;
    const precioConDescuento = producto.discountPercentage 
        ? (precioOriginal * (1 - producto.discountPercentage / 100)).toFixed(2)
        : null;
    
    col.innerHTML = `
        <div class="card h-100">
            <div class="position-relative">
                <img src="${producto.thumbnail}" class="card-img-top" alt="${producto.title}">
                <span class="position-absolute top-0 start-0 m-2 badge badge-categoria">${producto.category}</span>
                <span class="position-absolute top-0 end-0 m-2 rating">⭐ ${producto.rating}</span>
            </div>
            <div class="card-body d-flex flex-column">
                <h5 class="card-title">${producto.title}</h5>
                <p class="card-text flex-grow-1">${producto.description}</p>
                <div class="mt-auto">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <div>
                            ${precioConDescuento ? `
                                <span class="descuento">$${precioOriginal}</span>
                                <span class="precio">$${precioConDescuento}</span>
                            ` : `
                                <span class="precio">$${precioOriginal}</span>
                            `}
                        </div>
                        <span class="${claseStock} stock">${producto.stock} en stock</span>
                    </div>
                    <div class="d-grid">
                        <button class="btn btn-primary">Ver detalles</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    return col;
}


function actualizarPaginacion() {
    const totalPaginas = Math.ceil(productosFiltrados.length / productosPorPagina);
    
    if (totalPaginas <= 1) {
        paginacionElement.classList.add("d-none");
        return;
    }
    
    paginacionElement.classList.remove("d-none");
    
    
    prevPageBtn.classList.toggle("disabled", paginaActual === 1);
    nextPageBtn.classList.toggle("disabled", paginaActual === totalPaginas);
    

    const paginationList = paginacionElement.querySelector("ul");
    const pageItems = paginationList.querySelectorAll("li:not(#prev-page):not(#next-page)");
    pageItems.forEach(item => item.remove());
    
   
    let inicio = Math.max(1, paginaActual - 2);
    let fin = Math.min(totalPaginas, inicio + 4);
    
    if (fin - inicio < 4) {
        inicio = Math.max(1, fin - 4);
    }
    
  
    for (let i = inicio; i <= fin; i++) {
        const pageItem = document.createElement("li");
        pageItem.className = `page-item ${i === paginaActual ? 'active' : ''}`;
        pageItem.innerHTML = `<a class="page-link" href="#" data-page="${i}">${i}</a>`;
        
     
        paginationList.insertBefore(pageItem, nextPageBtn);
    }
    
   
    const pageLinks = paginationList.querySelectorAll(".page-link[data-page]");
    pageLinks.forEach(link => {
        link.addEventListener("click", function(e) {
            e.preventDefault();
            cambiarPagina(parseInt(this.getAttribute("data-page")));
        });
    });
    
   
    prevPageBtn.querySelector("a").addEventListener("click", function(e) {
        e.preventDefault();
        if (paginaActual > 1) cambiarPagina(paginaActual - 1);
    });
    
    nextPageBtn.querySelector("a").addEventListener("click", function(e) {
        e.preventDefault();
        if (paginaActual < totalPaginas) cambiarPagina(paginaActual + 1);
    });
}

function cambiarPagina(nuevaPagina) {
    paginaActual = nuevaPagina;
    mostrarProductos();
    actualizarPaginacion();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}