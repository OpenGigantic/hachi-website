import { describe, expect, it, vi } from 'vitest';
import { createQuadProgram } from './createQuadProgram';

describe('createQuadProgram', () => {
  it('disposes GPU objects without calling WEBGL_lose_context so StrictMode remounts succeed', () => {
    const loseContext = vi.fn();
    const deleteBuffer = vi.fn();
    const deleteProgram = vi.fn();
    const deleteShader = vi.fn();

    const mockGl = {
      VERTEX_SHADER: 35633,
      FRAGMENT_SHADER: 35632,
      COMPILE_STATUS: 35713,
      LINK_STATUS: 35714,
      ARRAY_BUFFER: 34962,
      STATIC_DRAW: 35044,
      FLOAT: 5126,
      TRIANGLES: 4,
      isContextLost: () => false,
      createShader: () => ({}),
      shaderSource: () => {},
      compileShader: () => {},
      getShaderParameter: () => true,
      deleteShader,
      createProgram: () => ({}),
      attachShader: () => {},
      linkProgram: () => {},
      getProgramParameter: () => true,
      deleteProgram,
      useProgram: () => {},
      createBuffer: () => ({}),
      bindBuffer: () => {},
      bufferData: () => {},
      deleteBuffer,
      getAttribLocation: () => 0,
      enableVertexAttribArray: () => {},
      vertexAttribPointer: () => {},
      viewport: () => {},
      drawArrays: () => {},
      getExtension: () => ({ loseContext }),
    };

    const canvas = document.createElement('canvas');
    Object.defineProperty(canvas, 'getContext', {
      value: () => mockGl,
    });

    const first = createQuadProgram(canvas, 'void main() {}');
    expect(first).not.toBeNull();
    first?.dispose();

    expect(deleteBuffer).toHaveBeenCalledTimes(1);
    expect(deleteProgram).toHaveBeenCalledTimes(1);
    expect(deleteShader).toHaveBeenCalledTimes(2);
    expect(loseContext).not.toHaveBeenCalled();

    const second = createQuadProgram(canvas, 'void main() {}');
    expect(second).not.toBeNull();
    second?.dispose();
  });
});
