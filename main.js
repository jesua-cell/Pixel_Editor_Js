// Actualizar el estado
function updateStream(state, action){
  return { ...state, ...action};
}

// Objeto de la pizarra
class Picture {
  constructor(width, height, pixels) {
    this.width = width
    this.height = height
    this.pixels = pixels
  }

  // Pizarra vacia
  static empty(width, height, color) {
    let pixels = new Array(width * height).fill(color);
    return new Picture(width, height, pixels);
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
    return new Picture(this.width, this.height, copy);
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
function drawPicture(picture, canvas, scale) {
  canvas.width = picture.width * scale; // Definir el ancho
  canvas.height = picture.height * scale; // Definir el alto
  let cx = canvas.getContext("2d"); // Llamar a las propiedas para dibujar

  // Recorre todo el canvas y coloca los pixeles
  for(let y = 0; y < picture.height; y++) {
    for(let x = 0; x < picture.width; x++){
      cx.fillStyle = picture.pixel(x, y);
      cx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
}
