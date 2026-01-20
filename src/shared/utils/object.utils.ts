export type TypeMap = {
  string: string;
  number: number;
  bigint: bigint;
  boolean: boolean;
  symbol: symbol;
  undefined: undefined;
  // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
  function: Function;
  object: object;
  null: null;
};

export type TypeOf = keyof TypeMap;
export type ToType<T extends keyof TypeMap> = TypeMap[T];

/**
 * Verifica se um valor corresponde a um ou mais tipos especificados.
 *
 * Esta função atua como um *Type Guard*, permitindo que o TypeScript refine o tipo da variável
 * `value` dentro de escopos condicionais. Diferente do `typeof` nativo, esta função trata `null`
 * como um tipo distinto de `'object'`.
 *
 * @typeguard `ToType<T>`
 *
 * @template T - O tipo (ou união de tipos) para verificação.
 * @param {unknown} value - O valor a ser testado.
 * @param {...T[]} types - Uma lista de tipos permitidos (ex: 'string', 'number', 'null').
 * @returns {boolean} `true` se o tipo do valor estiver incluído na lista de tipos fornecida.
 *
 * @example
 *  const data: unknown = "Olá";
 *
 *  if (typeOf(data, 'string')) {
 *    console.log(data.toUpperCase()); // 'data' é refinado para string
 *  } else if (typeOf(data, 'string', 'number')) {
 *    // 'data' é refinado para string | number
 *  }
 *
 *  typeOf(null, 'null'); // true
 *  typeOf(null, 'object'); // false
 */
export function typeOf<T extends TypeOf>(
  value: unknown,
  ...types: T[]
): value is ToType<T> {
  const type = value === null ? 'null' : typeof value;
  return types.includes(type as T);
}

/**
 * Verifica se um valor é um objeto não nulo.
 *
 * @typeguard `object`
 *
 * @param {unknown} value - O valor a ser verificado.
 * @returns {boolean} True se o valor for um objeto.
 *
 * @example
 *  isObject({}); // true
 *  isObject(null); // false
 */
export function isObject(value: unknown): value is object {
  return typeof value === 'object' && value !== null;
}

/**
 * Verifica se um valor é um objeto literal não nulo.
 *
 * @typeguard Record<string, unknown>
 *
 * @param {unknown} value - O valor a ser verificado.
 * @returns {boolean} True se for um objeto literal.
 *
 * @example
 *  isLiteralObject({}); // true
 *  isLiteralObject(null); // false
 *  isLiteralObject(new Date()); // false
 */
export function isLiteralObject(
  value: unknown,
): value is Record<string, unknown> {
  if (!isObject(value)) return false;

  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/**
 * Verifica se um objeto literal está vazio (não possui chaves próprias).
 *
 * - Uma propriedade "definida" como `undefined` ainda é considerada uma chave própria.
 * - Sempre retorna false para objetos complexos (ex.: Date, Set, Map);
 *
 * @param {object} object - O objeto a ser analisado.
 * @returns {boolean} True se o objeto não tiver propriedades.
 *
 * @example
 *  isEmpty({}); // true
 *  isEmpty({ a: 1 }); // false
 *  isEmpty({ a: undefined }); // false
 *  isEmpty(new Date()); // false
 */
export function isEmpty(object: object): boolean {
  if (object === null) return true;
  if (!isLiteralObject(object)) return false;
  return Object.keys(object).length === 0;
}

/**
 * Verifica se um objeto literal não está vazio (possui chaves próprias).
 *
 * - Uma propriedade "definida" como `undefined` ainda é considerada uma chave própria.
 * - Sempre retorna true para objetos complexos (ex.: Date, Set, Map);
 *
 * @param {object} object - O objeto a ser analisado.
 * @returns {boolean} True se o objeto possuir ao menos uma propriedade.
 *
 * @example
 * isNotEmpty({ a: 1 }); // true
 * isNotEmpty({ a: undefined }); // true
 * isNotEmpty(new Date()); // true
 * isNotEmpty({}); // false
 */
export function isNotEmpty(object: object): boolean {
  return !isEmpty(object);
}

/**
 * Cria um novo objeto contendo apenas as chaves selecionadas.
 *
 * @param {T} object - O objeto de origem.
 * @param {...K[]} keys - As chaves a serem extraídas.
 * @returns {Pick<T, K>} Um novo objeto com as propriedades escolhidas.
 *
 * @example
 *  interface User {
 *    id: number;
 *    email: string;
 *    password: string;
 *  }
 *
 *  const user: User = {
 *    id: 1,
 *    email: 'john.doe@example.com',
 *    password: 123456,
 *  }
 *
 *  pick(user, 'id', 'email'); // { id: 1, email: 'john.doe@example.com' }
 *  pick(user); // {}
 */
export function pick<T extends object, K extends keyof T>(
  object: T,
  ...keys: K[]
): Pick<T, K> {
  if (isEmpty(object) || keys.length === 0) return {} as Pick<T, K>;

  const result: Partial<T> = {};
  for (const key of keys) result[key] = object[key];
  return result as Pick<T, K>;
}

/**
 * Cria um novo objeto omitindo as chaves especificadas.
 *
 * @param {T} object - O objeto de origem.
 * @param {...K[]} keys - As chaves a serem removidas.
 * @returns {Omit<T, K>} Um novo objeto sem as propriedades listadas.
 *
 * @example
 *  interface User {
 *    id: number;
 *    email: string;
 *    password: string;
 *  }
 *
 *  const user: User = {
 *    id: 1,
 *    email: 'john.doe@example.com',
 *    password: 123456,
 *  }
 *
 *  omit(user, 'password'); // { id: 1, email: 'john.doe@example.com' }
 *  omit(user); // {}
 */
export function omit<T extends object, K extends keyof T>(
  object: T,
  ...keys: K[]
): Omit<T, K> {
  if (isEmpty(object) || keys.length === 0) return { ...object };

  const result: Partial<T> = {};
  if (keys.length > 15) {
    const set = new Set(keys);
    for (const key of Object.keys(object) as K[])
      if (!set.has(key)) result[key] = object[key];
  } else {
    for (const key of Object.keys(object) as K[])
      if (!keys.includes(key)) result[key] = object[key];
  }

  return result as Omit<T, K>;
}

/**
 * Verifica se um valor é uma chave válida presente no objeto.
 *
 * - Sempre retorna `false` para chaves que não sejam `string`, `number` ou `symbol`;
 *
 * @typeguard `keyof T`
 * @param {T} object - O objeto para verificação.
 * @param {unknown} key - A chave candidata.
 * @returns {boolean} True se a chave existir no objeto.
 *
 * @example
 *  interface User {
 *    id: number;
 *    email: string;
 *    password: string;
 *  }
 *
 *  const user: User = {
 *    id: 1,
 *    email: 'john.doe@example.com',
 *    password: 123456,
 *  }
 *
 *  isKeyOf(user, 'email'); // true
 *  isKeyOf(user, 'name'); // false
 */
export function isKeyOf<T extends object>(
  object: T,
  key: unknown,
): key is keyof T {
  return (
    (typeof key === 'string' ||
      typeof key === 'number' ||
      typeof key === 'symbol') &&
    !!Object.prototype.hasOwnProperty.call(object, key)
  );
}

/**
 * Verifica se um valor existe entre os valores das propriedades do objeto.
 *
 * - Sempre retorna `false` para valores `symbol`, `function` ou `object`;
 *
 * @typeguard `T[keyof T]`
 *
 * @param {T} object - O objeto para busca.
 * @param {unknown} value - O valor a ser procurado.
 * @returns {boolean} True se o valor for encontrado.
 *
 * @example
 *  interface User {
 *    id: number;
 *    email: string;
 *    password: string;
 *  }
 *
 *  const user: User = {
 *    id: 1,
 *    email: 'john.doe@example.com',
 *    password: 123456,
 *  }
 *
 *  isValueOf(user, 'john.doe@example.com'); // true
 *  isValueOf(user, 'jane.doe@example.com'); // false
 */
export function isValueOf<T extends object>(
  object: T,
  value: unknown,
): value is T[keyof T] {
  return Object.values(object).includes(value as T[keyof T]);
}

/**
 * Verifica se um par [chave, valor] pertence ao objeto informado.
 *
 * - Sempre retorna `false` para chaves que não sejam `string`, `number` ou `symbol`;
 * - Sempre retorna `false` para valores `symbol`, `function` ou `object`;
 *
 * @typeguard `[keyof T, T[keyof T]]`
 *
 * @param {T} object - O objeto de referência.
 * @param {unknown} entry - O array [chave, valor] a ser validado.
 * @returns {boolean} True se a entrada for válida para o objeto.
 *
 * @example
 *  interface User {
 *    id: number;
 *    email: string;
 *    password: string;
 *  }
 *
 *  const user: User = {
 *    id: 1,
 *    email: 'john.doe@example.com',
 *    password: 123456,
 *  }
 *
 *  isEntryOf(user, ['email', 'john.doe@example.com']); // true
 *  isEntryOf(user, ['name', 'jane.doe@example.com']); // false
 */
export function isEntryOf<T extends object>(
  object: T,
  entry: unknown,
): entry is [keyof T, T[keyof T]] {
  if (!Array.isArray(entry)) return false;
  if (entry.length !== 2) return false;
  if (!isKeyOf(object, entry[0])) return false;

  return object[entry[0]] === entry[1];
}
