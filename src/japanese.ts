import type { TxtStrNode, TxtHtmlNode, TxtParentNode } from "@textlint/ast-node-types";
import assert from "assert";


const cjk_pat = /[\u2e80-\u2fdf\u2ff0-\u30ff\u3130-\u319f\u31c0-\u31ff\u3300-\u4dbf\u4e00-\ua4cf\uf900-\ufaff\ufe10-\ufe1f\ufe30-\ufe6f\uff00-\uffef\u{1b000}-\u{1b16f}\u{20000}-\u{2a6df}\u{2a700}-\u{2ebef}\u{2f800}-\u{2fa1f}\u{30000}-\u{3134f}]/uy;


function is_cjk( node: TxtStrNode ): boolean
{
    cjk_pat.lastIndex = 0;
    return node.value.match( cjk_pat ) !== null;
}


function is_linefeed( node: TxtStrNode ): boolean
{
    const ch = node.value[0];
    return ch === "\n";
}


function is_space( node: TxtStrNode ): boolean
{
    const ch = node.value[0];
    return ch === " " || ch === "\t";
}


function make_span( first: TxtStrNode,
                    ...rest: TxtStrNode[] ): TxtHtmlNode
{
    const nodes = [first, ...rest];
    const last  = nodes.at( -1 ) as TxtStrNode;

    return {
        type:  "Html",
        value: "<span/>",
        raw:   nodes.map( n => n.raw ).join( "" ),
        range: [
            first.range[0],
            last.range[1]
        ],
        loc: {
            start: first.loc.start,
            end:   last.loc.end
        },
    };
}


/** `node` ツリーを日本語文書用に修正する。
 *
 *  `node` ツリー上の各 `Str` ノードの `value` プロパティの値は、以下
 *  の何れかの条件が成り立つことを前提としている。
 *
 *  - 1 文字の改行 "\n" のみからなる文字列 (改行テキスト)
 *  - 1 文字以上の " " または "\t" からなる文字列 (空白テキスト)
 *  - 1 文字以上の "\n", " ", "\t" の何れも含まない文字列 (連続テキスト)
 *
 *  `Str` ノードが以下のように並んでいるとき、角カッコ内を HTML 要素
 *  `<span/>` に置き換える。
 *
 *  - [改行テキスト  空白テキスト]  先頭が CJK 文字のテキスト
 *  - [改行テキスト]  先頭が CJK 文字のテキスト
 *  - [空白テキスト]  先頭が CJK 文字のテキスト
 */
export function replace_node_for_japanese( node: TxtParentNode ): void
{
    const new_children: TxtParentNode["children"] = [];

    let state: "empty" | " " | "\n" | "\n " = "empty";
    let self_1: TxtStrNode | undefined;
    let self_2: TxtStrNode | undefined;

    for ( const child of node.children ) {
        if ( state === "empty" ) {
            if ( child.type === "Str" && is_space( child ) ) {
                state  = " ";
                self_1 = child;
            }
            else if ( child.type === "Str" && is_linefeed( child ) ) {
                state  = "\n";
                self_1 = child;
            }
            else {
                new_children.push( child );
            }
        }
        else if ( state === " " ) {
            assert( self_1 !== undefined );

            if ( child.type === "Str" && is_space( child ) ) {
                new_children.push( self_1 );
                self_1 = child;
            }
            else if ( child.type === "Str" && is_linefeed( child ) ) {
                new_children.push( self_1 );
                state  = "\n";
                self_1 = child;
            }
            else if ( child.type === "Str" && is_cjk( child ) ) {
                new_children.push( make_span( self_1 ) );
                new_children.push( child );
                state = "empty";
            }
            else {
                new_children.push( self_1 );
                new_children.push( child );
                state = "empty";
            }
        }
        else if ( state === "\n" ) {
            assert( self_1 !== undefined );

            if ( child.type === "Str" && is_linefeed( child ) ) {
                new_children.push( self_1 );
                self_1 = child;
            }
            else if ( child.type === "Str" && is_space( child ) ) {
                state  = "\n ";
                self_2 = child;
            }
            else if ( child.type === "Str" && is_cjk( child ) ) {
                new_children.push( make_span( self_1 ) );
                new_children.push( child );
                state = "empty";
            }
            else {
                new_children.push( self_1 );
                new_children.push( child );
                state = "empty";
            }
        }
        else {
            assert( state === "\n " );
            assert( self_1 !== undefined && self_2 !== undefined );

            if ( child.type === "Str" && is_space( child ) ) {
                new_children.push( self_1 );
                new_children.push( self_2 );
                state  = " ";
                self_1 = child;
            }
            else if ( child.type === "Str" && is_linefeed( child ) ) {
                new_children.push( self_1 );
                new_children.push( self_2 );
                state  = "\n";
                self_1 = child;
            }
            else if ( child.type === "Str" && is_cjk( child ) ) {
                new_children.push( make_span( self_1, self_2 ) );
                new_children.push( child );
                state = "empty";
            }
            else {
                new_children.push( self_1 );
                new_children.push( self_2 );
                new_children.push( child );
                state = "empty";
            }
        }

        if ( "children" in child ) {
            replace_node_for_japanese( child );
        }
    }

    if ( state === " " ||  state === "\n" ) {
        assert( self_1 !== undefined );
        new_children.push( self_1 );
    }
    else if ( state === "\n " ) {
        assert( self_1 !== undefined && self_2 !== undefined );
        new_children.push( self_1 );
        new_children.push( self_2 );
    }

    node.children = new_children;
}
