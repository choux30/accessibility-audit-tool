declare module 'virtual:axe-frame' {
  export default function createAxe(target: Window): typeof import('axe-core')
}
