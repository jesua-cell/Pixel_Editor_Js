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
const scale = 10;

// Dibujar o trazar pixeles en el canvas
class PictureCanvas{
  constructor(picture, pointerDowm) {
    this.dom = elt("canvas", { // crear un elemento canvas
      onmousedown: event => this.mouse(event, pointerDowm), // activacion del boton del mouse cuando se presiona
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

// Lienzo

// Estado del trazo cuando el mouse este activado o no
PictureCanvas.prototype.mouse = function (downEvent, onDown) {
  if (downEvent.button != 0) return;
  let pos = pointerPosition(downEvent, this.dom);
  let onMove = onDown(pos);
  if (!onMove) return;

  let move = moveEvent => {
    if (moveEvent.buttons == 0) {
      this.dom.removeEventListener("mousemove", move);
    } else {
      let newPos = pointerPosition(moveEvent, this.dom);
      if (newPos.x == pos.x && newPos.y == pos.y) return;
      pos = newPos;
      onMove(newPos);
    }
  }
  this.dom.addEventListener("mousemove", move);
}


// Posicion y medida del mouse en el lienzo
function pointerPosition(pos, domNode) {
  let rect = domNode.getBoundingClientRect();
  return {
    x: Math.floor((pos.clientX - rect.left) / scale),
    y: Math.floor((pos.clientY - rect.top) / scale)
  };
}

// Evento para trazos tactiles
PictureCanvas.prototype.touch = function (startEvent, onDown) {
  let pos = pointerPosition(startEvent.touches[0], this.dom);
  let onMove = onDown(pos);
  startEvent.preventDefault();
  if (!onMove) return;

  let move = moveEvent => {
    let newPos = pointerPosition(moveEvent.touches[0], this.dom);
    if (newPos.x == pos.x && newPos.y == pos.y) return;
    pos = newPos;
    onMove(newPos);
  };

  let end = () => {
    this.dom.removeEventListener("touchmove", move);
    this.dom.removeEventListener("touchend", end);
  };

  this.dom.addEventListener("touchmove", move);
  this.dom.addEventListener("touchend", end);
}

// Componentes de la aplicacion

class PixelEditor{
  constructor(state, config) {
    let { tools, controls, dispatch } = config;
    this.state = state;

    this.canvas = new PictureCanvas(state.picture, pos => {
      let tool = tools[this.state.tool];
      let onMove = tool(pos, this.state, dispatch);
      if (onMove) return pos => onMove(pos, this.state);
    });

    this.controls = controls.map(
      Control => new Control(state, config)
    );

    this.dom = elt("div", {}, this.canvas.dom, elt("br"),
      ...this.controls.reduce(
        (a, c) => a.concat(" ", c.dom), []
      )
    );
  }
  syncState(state) {
    this.state = state;
    this.canvas.syncState(state.picture);
    for (let ctrl of this.controls) ctrl.syncState(state);
  }

}

class ToolSelect {
  constructor(state, { tools, dispatch }) {
    this.select = elt("select", {
      onchange: () => dispatch({tool: this.select.value})
    }, ...Object.keys(tools).map(name => elt("option", {
      selected: name == state.tool
    }, name)))
    this.dom = elt("label", null, "✏️ Herramienta: ", this.select);
  }
  syncState(state) { this.select.value = state.tool; }
}

class ColorSelect {
  constructor(state, { dispatch }) {
    this.input = elt("input", {
      type: "color",
      value: state.color,
      onchange: () => dispatch({ color: this.input.value })
    });
    this.dom = elt("label", null, "🖌️ Color: ", this.input);
  }
  syncState(state) { this.input.value = state.color; }
}

// Herramienta de dibujo
function draw(pos, state, dispatch) {
  function drawPixel({ x, y }, state) {
    let drawn = { x, y, color: state.color };
    dispatch({ picture: state.picture.draw([drawn])});
  }
  drawPixel(pos, state);
  return drawPixel;
}

// Dibujar figuras grandes
function rectangle(start, state, dispatch) {
  function drawRectangle(pos) {
    let xStart = Math.min(start.x, pos.x);
    let yStart = Math.min(start.y, pos.y);
    let xEnd = Math.max(start.x, pos.x);
    let yEnd = Math.max(start.y, pos.y);
    let drawn = [];
    for (let y = yStart; y <= yEnd; y++){
      for (let x = xStart; x <= xEnd; x++){
        drawn.push({x, y, color: state.color})
      }
    }
    dispatch({picture: state.picture.draw(drawn)})
  }
  drawRectangle(start);
  return drawRectangle;
}

const around = [
  {dx: -1, dy: 0},
  {dx: 1, dy: 0},
  {dx: 0, dy: -1},
  {dx: 0, dy: 1},
]

// Rellenar el lienzo
function fill({ x, y }, state, dispatch) {
  let colorTarget = state.picture.pixel(x, y);
  let draws = [{ x, y, color: state.color }];
  let viewds = new Set();

  for (let done = 0; done <= draws.length; done++){
    for (let { dx, dy } of around) {
      let x = draws[done].x + dx,
          y = draws[done].y + dy;

      if (
        x >= 0 && x < state.picture.width &&
        y >= 0 && y < state.picture.height &&
        !viewds.has(x + "," + y) &&
        state.picture.pixel(x, y) == colorTarget
      ) {
        draws.push({ x, y, color: state.color });
        viewds.add(x + "," + y);
      }
    }
  }
  dispatch({ picture: state.picture.draw(draws) });
}

function pick(pos, state, dispatch) {
  dispatch({color: state.picture.pixel(pos.x, pos.y)})
};

// Guardar la imagen del canvas
class SaveButton{
  constructor(state) {
    this.picture = state.picture;
    this.dom = elt("button", {
      onclick: () => this.save()
    }, "Guardar");
  }
  save() {
    let canvas = elt("canvas");
    drawPicture(this.picture, canvas, 1);
    let link = elt("a", {
      href: canvas.toDataURL(),
      download: "pixelart.png"
    });
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
  syncState(state) {this.picture = state.picture}
}

// Cargar la imagen
class LoadButton{
  constructor(_, { dispatch }) {

    this.dom = elt(
      "button", {
      onclick: () => startLoad(dispatch)
    },
      "Cargar"
    );
  }
  syncState() {}
}

// Inicar la pintada
function startLoad(dispatch) {

  let input = elt(
    "input", {
    type: "file",
    onchange: () => finishLoad(input.files[0], dispatch)
  });

  document.body.appendChild(input);
  input.click();
  input.remove();
}

// Terminar la pintada
function finishLoad(file, dispatch) {

  if (file == null) return;

  let reader = new FileReader();

  reader.addEventListener(
    "load",
    () => {
      let image = elt(
        "img", {
      onload: () => dispatch({
        picture: pictureFromImage(image)
      }),
      src: reader.result
    });
  })
  reader.readAsDataURL(file);
}

// Subir una imagen
function pictureFromImage(image) {
  let width = Math.min(100, image.width);
  let height = Math.min(100, image.height);
  let canvas = elt(
    "canvas"
    ,
    { width, height });

  let cx = canvas.getContext("2d");

  cx.drawImage(
    image,
    0,
    0
  );

  let pixels = [];

  let { data } = cx.getImageData(
    0,
    0,
    width,
    height
  );

  function hex(n) {
    return n.toString(16).padStart(2, "0");
  }

  for (let i = 0; i < data.length; i += 4){

    let [r, g, b] = data.slice(i, i + 3);

    pixels.push(
      "#" + hex(r) + hex(g) + hex(b)
    );
  }
  return new Picture(width, height, pixels);
}

// Memoria de los lienzos en determinados momentos
function historyUpdateState(state, action) {

  if (action.undo == true) {
    if (state.done.length == 0) return state;
    return {
      ...state,
      picture: state.done[0],
      done: state.done.slice(1),
      doneAt: 0
    };
  } else if (
    action.picture
    && state.doneAt < Date.now() - 1000
  ) {
    return {
      ...state,
      ...action,
      done: [state.picture, ...state.done],
      doneAt: Date.now()
    };
  } else {
    return { ...state, ...action };
  }
}

class UndoButton{
  constructor(state, { dispatch }) {
    this.dom = elt(
      "button", {
        onclick: () => dispatch({ undo: true }),
        disabled: state.done.length == 0
      }, "Deshacer")
  }
  syncState(state) {
    this.dom.disabled = state.done.length == 0
  }
}

// Ejecucion de la pizarra
const startState = {
  tool: "draw",
  color: "#000000",
  picture: Picture.empty(120, 60, "#f0f0f0"),
  done: [],
  doneAt: 0
};

// Herramienas
const baseTools = { draw, fill, rectangle, pick };

// Conjunto de herramientas
const baseControls = [
  ToolSelect, ColorSelect, SaveButton, LoadButton, UndoButton,
];

// Ejecucion del editor de pixeles
function startPixelEditor({
  state = startState,
  tools = baseTools,
  controls = baseControls }) {

  let app = new PixelEditor(state, {
    tools,
    controls,
    dispatch(action) {
      state = historyUpdateState(state, action);
      app.syncState(state);
    }
  });
  return app.dom;
  }
