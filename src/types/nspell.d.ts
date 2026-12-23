declare module "nspell" {
  type DictionaryInput = {
    aff: Uint8Array | string;
    dic: Uint8Array | string;
  };

  type NSpell = {
    correct(word: string): boolean;
    suggest(word: string): string[];
    add(word: string): NSpell;
  };

  function nspell(dictionary: DictionaryInput): NSpell;
  export default nspell;
}

declare module "dictionary-en" {
  const dictionary: Promise<{ aff: Uint8Array; dic: Uint8Array }> | { aff: Uint8Array; dic: Uint8Array };
  export default dictionary;
}
