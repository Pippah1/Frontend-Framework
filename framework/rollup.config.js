import { terser } from 'rollup-plugin-terser';

export default {
  input: 'src/index.js',
  output: [
    {
      file: 'dist/dotjs.js',
      format: 'es',
      sourcemap: true
    },
    {
      file: 'dist/dotjs.min.js',
      format: 'es',
      plugins: [terser()],
      sourcemap: true
    },
    {
      file: 'dist/dotjs.umd.js',
      format: 'umd',
      name: 'DotJS',
      sourcemap: true
    },
    {
      file: 'dist/dotjs.umd.min.js',
      format: 'umd',
      name: 'DotJS',
      plugins: [terser()],
      sourcemap: true
    }
  ]
};
