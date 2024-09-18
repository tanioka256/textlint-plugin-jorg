import { Node as JorgNode } from "./jorg_types";
import assert from "assert";


/**
 * `text` から `plain-text` ノードのリストを生成する。
 *
 * `text` を分解して `plain-text` ノードのリストを生成する。このリスト
 *  の要素数は 0 以上で、各ノードのテキストを順番に結合したものは
 *  `text` と一致する。
 *
 * 分解された各 `plain-text` ノードのテキストは、以下の何れかの条件が
 * 成り立つ。
 *
 * - 1 文字の改行 "\n" のみからなる文字列 (改行テキスト)
 * - 1 文字以上の " " または "\t" からなる文字列 (空白テキスト)
 * - 1 文字以上の "\n", " ", "\t" の何れも含まない文字列 (連続テキスト)
 *
 * @param jorg_b - JORG 内での `text` の開始位置
 * @param text   - 対象とするテキスト
 *
 * @return 仕様に則った `plain-text` ノードのリスト
 */
export function create_plain_text_nodes( jorg_b: number,
                                         text: string ): JorgNode[]
{
    if ( jorg_b < 1 ) {
        throw new Error( "JORG is invalid." );
    }

    const break_text = "\n";

    const text_nodes = new Array<JorgNode>;

    let begin = 0;

    for ( const frag_text of text.split( break_text ) ) {
        // 改行テキスト
        if ( begin > 0 ) {
            const end = begin + break_text.length;
            text_nodes.push( {
                typetag,
                properties: {
                    ":begin": begin,
                    ":end":   end,
                    ":value": break_text,
                    ...common_props
                }
            } );
            begin = end;
        }
        else {
            begin = jorg_b;
        }

        // 連続テキストまたは空白テキスト
        if ( frag_text !== "" ) {
            text_nodes.push( ...split_into_space_and_general( begin, frag_text ) );
            begin = begin + frag_text.length;
        }
    }

    return text_nodes;
}


/**
 * `text` から `plain-text` ノードのリストを生成する。
 *
 * `text` は "\n" を含まない 1 文字以上の文字列である。
 *
 * `text` を分解して `plain-text` ノードのリストを生成する。このリスト
 *  の要素数は 1 以上で、各ノードのテキストを順番に結合したものは
 *  `text` と一致する。
 *
 * 分解された各 `plain-text` ノードのテキストは、以下の何れかの条件が
 * 成り立つ。
 *
 * - 1 文字以上の " " または "\t" からなる文字列 (空白テキスト)
 * - 1 文字以上の "\n", " ", "\t" の何れも含まない文字列 (連続テキスト)
 *
 * @param jorg_b - JORG 内での `text` の開始位置
 * @param text   - 対象とするテキスト
 *
 * @return 仕様に則った `plain-text` ノードのリスト
 */
function split_into_space_and_general( jorg_b: number,
                                       text: string ): JorgNode[]
{
    const space_pat = /[ \t]+/g;

    const text_nodes = new Array<JorgNode>;

    let gen_index = 0;
    let match = space_pat.exec( text );

    if ( match !== null ) {
        if ( match.index > 0 ) {
            text_nodes.push( get_gen_node( jorg_b, text, 0, match.index ) );
        }

        text_nodes.push( get_spc_node( jorg_b, match ) );

        for (;;) {
            gen_index = match.index + match[0].length;
            match = space_pat.exec( text );

            if ( match === null ) break;

            assert( gen_index < match.index );
            text_nodes.push( get_gen_node( jorg_b, text, gen_index, match.index ) );
            text_nodes.push( get_spc_node( jorg_b, match ) );
        }
    }

    if ( gen_index < text.length ) {
        text_nodes.push( get_gen_node( jorg_b, text, gen_index ) );
    }

    return text_nodes;
}


function get_gen_node( jorg_b: number,
                       text: string,
                       gen_index: number,
                       end_index?: number ): JorgNode
{
    const begin = jorg_b + gen_index;
    const value = text.slice( gen_index, end_index );

    return {
        typetag,
        properties: {
            ":begin": begin,
            ":end":   begin + value.length,
            ":value": value,
            ...common_props
        }
    };
}


function get_spc_node( jorg_b: number,
                       match: RegExpExecArray ): JorgNode
{
    const begin = jorg_b + match.index;
    const value = match[0];

    return {
        typetag,
        properties: {
            ":begin": begin,
            ":end":   begin + value.length,
            ":value": value,
            ...common_props
        }
    };
}


const typetag = "org-element-node/plain-text";

const common_props = {
    ":post-affiliated": null,
    ":contents-begin":  null,
    ":contents-end":    null,
    ":post-blank":      0,
};
