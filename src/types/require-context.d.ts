// Tipagem mínima de require.context (suportado pelo bundler do Remotion).
declare const require: {
  context(
    directory: string,
    useSubdirectories: boolean,
    regExp: RegExp,
  ): {
    keys(): string[];
    (id: string): unknown;
  };
};
