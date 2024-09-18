/**
 * JORG スキーマに関する型を定義
 *
 * refs <id:u2dql24twituaf86syul2e92>
 */


/**
 * <NODE>
 */
export interface Node {
    typetag: NodeType;
    properties?: Properties;
    contents?: Contents;
}


/**
 * <NODE_TYPE>
 */
export type NodeType = `org-element-node/${string}`;


/**
 * <PROPERTIES>
 *
 * TODO: 少なくとも 1 つのプロパティが存在するように型を制限
 */
export type Properties = {
    ":secondary"?: NonEmptyArray<Name2nd>;
    ":caption"?: NonEmptyArray<Caption>;
} | {
    // プロパティ名は :secondary のメンバーにあること
    [K in Name2nd]?: Contents2nd;
} | {
    [K in PropName]?: PropValue;
}


/**
 * <CONTENTS>
 */
export type Contents = NonEmptyArray<string | Node>;


/**
 * <CONTENTS_2ND>
 */
export type Contents2nd = Array<string | Node>;


/**
 * <PROP_NAME>
 */
export type PropName = Exclude<string, ":secondary" | ":parent" | ":deferred" |
    ":cached" | ":org-element--cache-sync-key" | ":buffer" |
    ":caption" | Name2nd>;


/**
 * <NAME_2ND>
 *
 * スキーマ的には動的に決まる名前だが型を定義しにくいので
 * org-element-secondary-value-alist から名前を持ってきた。
 */
export type Name2nd = ":title" | ":prefix" | ":suffix" | ":tag";


/**
 * <CAPTION>
 */
export type Caption = [Contents2nd, Contents2nd];


/**
 * <PROP_VALUE>
 */
export type PropValue = string | number | true | null | Array<PropValue> |
    ConsCell | Unknown;


/**
 * <CONS_CELL>
 */
export interface ConsCell {
    typetag: "cons";
    car: PropValue;
    cdr: PropValue;
}


/**
 * <UNKNOWN>
 */
export interface Unknown {
    typetag: "unknown";
    message: string;
}


/**
 * 空でない配列の型
 *
 * 参考: <https://zenn.dev/chot/articles/321f58dfa01339>
 */
type NonEmptyArray<T> = [T, ...T[]] | [...T[], T];
