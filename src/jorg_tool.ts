import type { PositionConverter } from "./pos_conv";
import type { Node, Properties, Name2nd, Contents2nd, Caption } from "./jorg_types";


/**
 * JORG に関してノード以外にテキスト情報も必要なツール
 */
export class TextTool {

    private readonly _org_text: string;
    private readonly _pos_conv: PositionConverter;


    /**
     * 初期化
     *
     * @param org_text - Org 文書のテキスト
     * @param pos_conv - JORG 位置から textlint 位置へ変換
     */
    constructor( org_text: string,
                 pos_conv: PositionConverter )
    {
        this._org_text = org_text;
        this._pos_conv = pos_conv;
    }


    /**
     * post-blank を除いたノードの終端位置を取得する。
     *
     * @param node - 確認するノード
     *
     * @return post-blank を除いた node の終端位置 (JORG 位置)
     *
     * @throws Error - 不正なデータのとき
     */
    get_end_excluding_blank( node: Node ): number
    {
        const end        = get_property_end( node );
        const post_blank = get_property_post_blank( node );

        if ( end < 1 || post_blank < 0 ) {
            throw new Error( "JORG is invalid." );
        }

        if ( is_block_element( node ) ) {
            // block 要素は最後の post-blank 行を除く
            if ( post_blank > 0 ) {
                // JORG 範囲 [1, end - 1) で最後から post_blank 番目の改行の
                // 位置を P とすると、結果は P + 1
                let lines = 0;
                for ( let jorg_pos = end - 2 ;; --jorg_pos ) {
                    if ( this._is_line_break_position( jorg_pos ) ) {
                        ++lines;
                        if ( lines === post_blank ) {
                            return jorg_pos + 1;
                        }
                    }
                }
            }
            else {
                // post-blank なし
                return end;
            }
        }
        else {
            // inline 要素は最後の post-blank 文字を取り除く
            const jorg_pos = end - post_blank;

            if ( jorg_pos < 1 ) {
                throw new Error( "JORG is invalid." );
            }

            return jorg_pos;
        }
    }


    /**
     * 指定した位置に改行文字があるかどうか。
     *
     * @param jorg_pos - 確認する JORG 位置
     *
     * @return 位置 `jorg_pos` にある文字が改行のとき `true`, それ以外
     *         のとき `false`
     *
     * @throws Error - `jorg_pos` が範囲外のとき
     */
    private _is_line_break_position( jorg_pos: number ): boolean
    {
        if ( jorg_pos < 1 || jorg_pos >= this._pos_conv.jorg_pos_upper ) {
            // 文字が存在しない位置
            throw new Error( "JORG is invalid." );
        }

        const text_pos = this._pos_conv.position( jorg_pos );
        const sliced   = this._org_text.slice( text_pos, text_pos + 1 );

        // LF, CRLF, CR の何れかのときのみ真
        return (sliced === "\n") || (sliced === "\r\n") || (sliced === "\r");
    }

}


/**
 * ノードがブロック型要素かどうかを確認する。
 *
 * @param node - 対象とするノード
 *
 * @return ブロック型要素のとき `true`, それ以外のとき `false`
 */
export function is_block_element( node: Node ): boolean
{
    const name  = ":post-affiliated";
    const props = node.properties ?? {};

    return (name in props) && (typeof props[name] === "number");
}


/**
 * ノードの `:post-blank` プロパティの値を得る。
 *
 * @param node - 対象とするノード
 *
 * @return プロパティ `:post-blank` の値、ただし数値以外または存在しな
 *         い場合は 0
 */
export function get_property_post_blank( node: Node ): number
{
    const name  = ":post-blank";
    const props = node.properties ?? {};

    if ( name in props ) {
        const value = props[name];
        if ( typeof value === "number" ) {
            return value;
        }
    }

    return 0;
}


/**
 * ノードの `:begin` プロパティの値を得る。
 *
 * @param node - 対象とするノード
 *
 * @return プロパティ `:begin` の値、ただし数値以外または存在しない場
 *         合は -1
 */
export function get_property_begin( node: Node ): number
{
    return get_position_property( node, ":begin" );
}


/**
 * ノードの `:end` プロパティの値を得る。
 *
 * @param node - 対象とするノード
 *
 * @return プロパティ `:end` の値、ただし数値以外または存在しない場合
 *         は -1
 */
export function get_property_end( node: Node ): number
{
    return get_position_property( node, ":end" );
}


/**
 * ノードの `:post-affiliated` プロパティの値を得る。
 *
 * @param node - 対象とするノード
 *
 * @return プロパティ `:post-affiliated` の値、ただし数値以外または存
 *         在しない場合は -1
 */
export function get_property_post_affiliated( node: Node ): number
{
    return get_position_property( node, ":post-affiliated" );
}


/**
 * ノードの `:contents-begin` プロパティの値を得る。
 *
 * @param node - 対象とするノード
 *
 * @return プロパティ `:contents-begin` の値、ただし数値以外または存在
 *         しない場合は -1
 */
export function get_property_contents_begin( node: Node ): number
{
    return get_position_property( node, ":contents-begin" );
}


/**
 * ノードの `:contents-end` プロパティの値を得る。
 *
 * @param node - 対象とするノード
 *
 * @return プロパティ `:contents-end` の値、ただし数値以外または存在
 *         しない場合は -1
 */
export function get_property_contents_end( node: Node ): number
{
    return get_position_property( node, ":contents-end" );
}


/**
 * ノードの位置プロパティの値を得る。
 *
 * @param node - 対象とするノード
 * @param name - プロパティ名
 *
 * @return プロパティ `name` の値、ただし数値以外または存在しない場合
 *         は -1
 */
function get_position_property( node: Node,
                                name: string ): number
{
    const props = node.properties ?? {};

    if ( name in props ) {
        const value = props[name as keyof Properties];
        if ( typeof value === "number" ) {
            return value;
        }
    }

    return -1;
}


/**
 * ノードの `:type` プロパティの値を得る。
 *
 * @param node - 対象とするノード
 *
 * @return プロパティ `:type` の値、ただし文字列以外または存在しない場
 *         合は ""
 */
export function get_property_type( node: Node ): string
{
    const name  = ":type";
    const props = node.properties ?? {};

    if ( name in props ) {
        const value = props[name];
        if ( typeof value === "string" ) {
            return value;
        }
    }

    return "";
}


type Typeof<T extends "number" | "string"> =
    T extends "number"
    ? number
    : T extends "string"
    ? string
    : unknown;


type value_type_name = "string" | "number";


/**
 * ノードが持つプロパティの値を得る。
 *
 * @param vtype - 型の名前
 * @param node  - 対象とするノード
 * @param name  - プロパティ名
 *
 * @return プロパティ名が `name` のプロパティ値
 *
 * @throws Error - プロパティ名 `name` のプロパティが存在しない、また
 *         はプロパティ値の型が `vtype` と一致しないとき
 */
export function get_property_as<T extends value_type_name>( vtype: T,
                                                            node: Node,
                                                            name: string ): Typeof<T>
{
    const props = node.properties ?? {};

    if ( name in props ) {
        // TODO: as を使わない
        const value = props[name as keyof Properties];
        if ( typeof value === vtype ) {
            return value;
        }
        else {
            throw new Error( `Value type of property ${name} is not ${vtype}.` );
        }
    }
    else {
        throw new Error( `Property "${name}" does not exist for node.` );
    }
}


/**
 * ノードの任意プロパティの値を得る。
 *
 * `node` にプロパティ `name` が存在し、その値が `vtype` に対応する型
 * または `null` のとき、その値を返す。
 *
 * プロパティ `name` が存在しなければ `undefined` を返す。
 *
 * @param vtype - 型の名前
 * @param node  - 対象とするノード
 * @param name  - プロパティ名
 *
 * @return プロパティ名が `name` のプロパティ値
 *
 * @throws Error - プロパティは存在するが型が `vtype` と一致しないとき
 */
export function get_opt_property_as<T extends value_type_name>( vtype: T,
                                                                node: Node,
                                                                name: string ): Typeof<T> | null | undefined
{
    const props = node.properties ?? {};

    if ( name in props ) {
        // TODO: as を使わない
        const value = props[name as keyof Properties];
        if ( typeof value === vtype || value === null ) {
            return value;
        }
        else {
            throw new Error( `Value type of property ${name} is not ${vtype}.` );
        }
    }
    else {
        // プロパティが存在しない
        return undefined;
    }
}


/**
 * ノードの secondary コンテンツを得る。
 *
 * @param node - 対象とするノード
 * @param name - secondary プロパティ名
 *
 * @return プロパティ名が `name` の secondary コンテンツ
 *
 * @throws Error - プロパティ名 `name` のコンテンツが存在しないとき
 */
export function get_secondary_contents( node: Node,
                                        name: Name2nd ): Contents2nd
{
    if ( !has_property_secondary( node, name ) ) {
        throw new Error( 'name is not included in ":secondary".' );
    }

    const props = node.properties as {
        [k in  Name2nd]: Contents2nd | undefined;
    };

    const value = props[name];

    if ( !value ) {
        throw new Error( `Property "${name}" does not exist for node.` );
    }

    return value;
}


function has_property_secondary( node: Node,
                                 name: Name2nd ): boolean
{
    const props = node.properties ?? {};

    if ( ":secondary" in props ) {
        const value = props[":secondary"];
        if ( Array.isArray( value ) ) {
            return value.includes( name );
        }
        else {
            throw new Error( 'Value type of property ":secondary" is not array.' );
        }
    }
    else {
        throw new Error( 'Property ":secondary" does not exist for node.' );
    }
}


/**
 * ノードの任意プロパティ `:caption` の値を得る。
 *
 * `node` にプロパティ `:caption` が存在し、その値が `Caption` 配列ま
 * たは `null` のとき、その値を返す。
 *
 * プロパティが存在しなければ `undefined` を返す。
 *
 * @param node - 対象とするノード
 *
 * @return 存在すれば `Caption` 配列
 *
 * @throws Error - プロパティは存在するが型が一致しないとき
 */
export function get_opt_property_caption( node: Node ): Caption[] | null | undefined
{
    const props = node.properties ?? {};

    if ( ":caption" in props ) {
        const value = props[":caption"];

        if ( Array.isArray( value ) ) {
            // 要素の型までは確認しない
            return value as Caption[];
        }
        else if ( value === null ) {
            return null;
        }
        else {
            throw new Error( "Value type of property :caption is invalid." );
        }
    }
    else {
        // プロパティが存在しない
        return undefined;
    }
}


/**
 * ノードはインライン型の要素か？
 *
 * @param node - 対象とするノード
 *
 * @return `node` がインライン型要素のとき `ture`、それ以外のとき
 *         `false`
 */
export function is_inline_node( node: Node ): boolean
{
    return get_property_post_affiliated( node ) === -1;
}
