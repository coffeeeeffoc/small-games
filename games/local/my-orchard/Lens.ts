export class Target {
  private frame: WebGLFramebuffer;
  readonly color: WebGLTexture;
  private depth: WebGLRenderbuffer;
  protected width = 0;
  protected height = 0;
  private ready = false;
  private packedDepth = true;
  constructor(protected gl: WebGLRenderingContext) {
    this.frame = gl.createFramebuffer()!;
    this.color = gl.createTexture()!;
    this.depth = gl.createRenderbuffer()!;
  }
  start(w: number, h: number) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.frame);
    if (w !== this.width || h !== this.height) {
      this.width = w;
      this.height = h;
      gl.bindTexture(gl.TEXTURE_2D, this.color);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.color, 0);
      gl.bindRenderbuffer(gl.RENDERBUFFER, this.depth);
      // The close focus lens needs a 9 mm near plane. With only 16 bits of
      // depth the underside of a plank can win the depth test at yard scale.
      // WebGL 1 exposes 24-bit depth in the packed depth/stencil format.
      const attach = (format: number, point: number) => {
        gl.renderbufferStorage(gl.RENDERBUFFER, format, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, point, gl.RENDERBUFFER, this.depth);
        return gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      };
      if (this.packedDepth && !attach(gl.DEPTH_STENCIL, gl.DEPTH_STENCIL_ATTACHMENT)) {
        gl.framebufferRenderbuffer(
          gl.FRAMEBUFFER,
          gl.DEPTH_STENCIL_ATTACHMENT,
          gl.RENDERBUFFER,
          null,
        );
        this.packedDepth = false;
      }
      this.ready = this.packedDepth || attach(gl.DEPTH_COMPONENT16, gl.DEPTH_ATTACHMENT);
    }
    if (!this.ready) gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return this.ready;
  }

  dispose() {
    this.gl.deleteTexture(this.color);
    this.gl.deleteRenderbuffer(this.depth);
    this.gl.deleteFramebuffer(this.frame);
  }
}

// The colour pass stores optical defocus in alpha. Gather nearby highlights
// without pulling sharp foreground stems into distant mountains or sky.
export class Lens extends Target {
  private p: WebGLProgram;
  private buffer: WebGLBuffer;
  constructor(gl: WebGLRenderingContext) {
    super(gl);
    const p = (this.p = gl.createProgram()!);
    const add = (stage: number, code: string) => {
      const shader = gl.createShader(stage)!;
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(shader) || 'Lens');
      gl.attachShader(p, shader);
      gl.deleteShader(shader);
    };
    add(
      gl.VERTEX_SHADER,
      `attribute vec2 xy;
    varying vec2 uv;
    void main(){uv=xy*.5+.5;gl_Position=vec4(xy,0.,1.);}`,
    );
    add(
      gl.FRAGMENT_SHADER,
      `precision highp float;
    varying vec2 uv;
    uniform vec2 radius;
    uniform sampler2D picture;
    void main() {
      vec4 center=texture2D(picture,uv);
      if(radius.x==0. || center.a<.026){gl_FragColor=vec4(center.rgb,1.);return;}
      vec3 color=center.rgb*center.rgb;
      float total=1.;
      vec2 p=vec2(0.0,1.0);
      for(int i=0;i<18;i++){
        p=mat2(-.737369,.67549,-.67549,-.737369)*p;
        float t=sqrt((float(i)+.5)/18.);
        vec4 sampleColor=texture2D(picture,uv+p*t*radius*center.a);
        float weight=smoothstep(-.1,.04,sampleColor.a-t*center.a);
        color+=sampleColor.rgb*sampleColor.rgb*weight;
        total+=weight;
      }
      gl_FragColor=vec4(sqrt(color/total),1.);
    }`,
    );
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || 'Lens');
    this.buffer = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  }
  finish(distance: number, attributes: number[]) {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(this.p);
    const radius = distance ? Math.min(13, this.height * 0.011) / (1 + 0.82 * distance) : 0;
    gl.uniform2f(
      gl.getUniformLocation(this.p, 'radius'),
      radius / this.width,
      radius / this.height,
    );
    gl.bindTexture(gl.TEXTURE_2D, this.color);
    gl.uniform1i(gl.getUniformLocation(this.p, 'picture'), 0);
    for (const a of attributes) gl.disableVertexAttribArray(a);
    const v = gl.getAttribLocation(this.p, 'xy');
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.enableVertexAttribArray(v);
    gl.vertexAttribPointer(v, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disableVertexAttribArray(v);
    for (const a of attributes) gl.enableVertexAttribArray(a);
    gl.enable(gl.DEPTH_TEST);
  }
  dispose() {
    super.dispose();
    this.gl.deleteBuffer(this.buffer);
    this.gl.deleteProgram(this.p);
  }
}
