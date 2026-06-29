// Actualizar el estado
function updateStream(state, action){
  return { ...state, ...action};
}

// Objeto de la pizarra
class Picture {
  constructor(width, heigth, pixels) {
    this.width = width
    this.heigth = heigth
    this.pixels = pixels
  }

  // Pizarra vacia
  static empty(width, heigth, color) {
    let pixels = new Array(width * heigth).fill(color);
    return new Picture(width, heigth, pixels);
  }

  // Trazado de pixeles
  pixel(x, y) {
    return this.pixels[x + y * this.width];
  }

  // Dibujar
  draw(pixels) {
    let copy = this.pixels.slice();
    for (let { x, y, color } of pixels) {
      copy[x + y * this.width] = color;
    }
    return new Picture(this.width, this.heigth, copy);
  }
}

function elt(type, props, ...children){
  let dom = document.createElement(type); // crea un elemento dom
  if (props) Object.assign(dom, props); // clonar dom a props
  for (let child of children) {
    if (typeof child != "string") dom.appendChild(child); // si es verdadero: abre un nodo hijo
    else dom.appendChild(document.createTextNode(child)); // si es falso: crear un nodo de texto
  }
  return dom;
}

document.body.appendChild(elt("button", {
  onclick: () => console.log("clic")
}, "BOTON"))


// Dimension del canvas
const scale = 0;

// Dibujar o trazar pixeles en el canvas
class PictureCanvas{
  constructor(picture, pointerDowm) {
    this.dom = elt("canvas", { // crear un elemento canvas
      onmousedowm: event => this.mouse(event, pointerDowm), // activacion del boton del mouse cuando se presiona
      ontouchstart: event => this.touch(event, pointerDowm) //  activacion del panel cuando se toca
    });
    this.syncState(picture); // Actualiza el estado
  }

  // Recive una nueva imagen
  syncState(picture){
    if (this.picture === picture) return;
    this.picture = picture;
    drawPicture(this.picture, this.dom, scale);
  }
}
