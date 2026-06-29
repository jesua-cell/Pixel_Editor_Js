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
  pixels(x, y) {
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
