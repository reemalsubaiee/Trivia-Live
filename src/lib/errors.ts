/**
 * Why a game's questions couldn't be loaded.
 * - unreachable: no answer from the server at all (offline, blocked, timed out)
 * - server: the server answered with an error, or stayed busy
 * - empty: no questions came back
 */
export type LoadErrorKind = "unreachable" | "server" | "empty";

export class LoadError extends Error {
  readonly kind: LoadErrorKind;

  constructor(kind: LoadErrorKind, message: string) {
    super(message);
    this.name = "LoadError";
    this.kind = kind;
  }
}
