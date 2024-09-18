import type { TxtDocumentNode, TxtNode, TxtStrNode,
              TxtStrongNode, TxtCodeNode, TxtCommentNode, TxtCodeBlockNode,
              TxtHeaderNode, TxtHorizontalRuleNode, TxtParagraphNode,
              TxtEmphasisNode, TxtListItemNode, TxtBreakNode, TxtLinkNode,
              TxtListNode, TxtBlockQuoteNode, TxtDeleteNode, TxtTableNode,
              TxtTableCellNode, TxtTableRowNode, TxtParentNode,
              TxtNodePosition } from "@textlint/ast-node-types";
import { create_jorg_object, Options } from "./jorg_conv";
import { Node as JorgNode, Contents2nd } from "./jorg_types";
import { TextTool as JorgTextTool,
         get_property_begin,
         get_property_end,
         get_property_post_affiliated,
         get_property_contents_begin,
         get_property_contents_end,
         get_property_type,
         get_property_as,
         get_opt_property_as,
         get_secondary_contents,
         get_opt_property_caption,
         is_inline_node } from "./jorg_tool";
import { PositionConverter } from "./pos_conv";
import { create_plain_text_nodes } from "./splitter";
import { replace_node_for_japanese } from "./japanese";
import assert from "assert";


type EmptyInlineNodeName = "Break";
type EmptyInlineNodeType = TxtBreakNode;

type StringInlineNodeName = "Code" | "Str";
type StringInlineNodeType = TxtCodeNode | TxtStrNode;

type ComplexInlineNodeName = "Strong" | "Emphasis" | "Delete" | "TableCell";
type ComplexInlineNodeType = TxtStrongNode | TxtEmphasisNode | TxtDeleteNode |
    TxtTableCellNode;

type EmptyBlockNodeName = "HorizontalRule";
type EmptyBlockNodeType = TxtHorizontalRuleNode;

type StringBlockNodeName = "Comment" | "CodeBlock";
type StringBlockNodeType = TxtCommentNode | TxtCodeBlockNode;

type ComplexBlockNodeName = "ListItem" | "Paragraph" | "List" | "BlockQuote" |
    "Table" | "TableRow";
type ComplexBlockNodeType = TxtListItemNode | TxtParagraphNode | TxtListNode |
    TxtBlockQuoteNode | TxtTableNode | TxtTableRowNode;


export { Options } from "./jorg_conv";
export function parse( text: string ): Promise<TxtDocumentNode>;
export function parse( text: string, filePath: string ): Promise<TxtDocumentNode>;
export function parse( text: string, options: Options ): Promise<TxtDocumentNode>;

export async function parse( text: string,
                             path_or_opts?: string | Options ): Promise<TxtDocumentNode>
{
    const org_data = await create_jorg_object( text, path_or_opts as any );

    const context  = new Context( text );
    return context.convert( org_data );
}


class Context {

    private readonly _org_text: string;
    private readonly _pos_conv: PositionConverter;
    private readonly _jorg_text_tool: JorgTextTool;
    private readonly _additionals: TxtNode[];

    constructor( text: string )
    {
        this._org_text       = text;
        this._pos_conv       = new PositionConverter( text );
        this._jorg_text_tool = new JorgTextTool( text, this._pos_conv );
        this._additionals    = [];
    }

    convert( jorg_node: JorgNode ): TxtDocumentNode
    {
        if ( jorg_node.typetag !== "org-element-node/org-data" ) {
            throw new Error( "JORG is invalid." );
        }

        this._additionals.length = 0;
        let children = this._recur_contents( jorg_node );
        children     = children.concat( this._additionals );

        const jorg_range = tuple( get_property_begin( jorg_node ),
                                  get_property_end( jorg_node ) );

        const main_node: TxtDocumentNode = {
            type: "Document",
            children: children as TxtDocumentNode["children"],
            ...this._get_text_info( jorg_range )
        };

        replace_node_for_japanese( main_node );
        this._concat_adjacent_str_node( main_node );

        return main_node;
    }

    private _recur_node( jorg_node: JorgNode ): TxtNode[]
    {
        if ( get_opt_property_caption( jorg_node ) ) {
            const cap_nodes = this._recur_captions( jorg_node );
            return cap_nodes.concat( this._recur_nocap_node( jorg_node ) );
        }
        else {
            return this._recur_nocap_node( jorg_node );
        }
    }

    private _recur_nocap_node( jorg_node: JorgNode ): TxtNode[]
    {
        if ( is_skipped_node( jorg_node ) ) {
            // 読み飛ばす (無視する) 既知のノード
            return this._recur_ignore_node( jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/bold" ) {
            return this._recur_complex_inline_node( "Strong", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/code" ) {
            return this._recur_string_inline_node( "Code", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/comment" ) {
            return this._recur_string_block_node( "Comment", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/comment-block" ) {
            return this._recur_string_block_node( "Comment", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/diary-sexp" ) {
            return this._recur_string_block_node( "CodeBlock", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/entity" ) {
            return this._recur_string_inline_node( "Str", jorg_node, ":utf-8" );
        }
        else if ( jorg_node.typetag === "org-element-node/example-block" ) {
            return this._recur_string_block_node( "CodeBlock", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/export-block" ) {
            return this._recur_string_block_node( "CodeBlock", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/export-snippet" ) {
            return this._recur_string_inline_node( "Code", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/fixed-width" ) {
            return this._recur_string_block_node( "CodeBlock", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/footnote-reference"
            && get_property_type( jorg_node ) === "inline" ) {
            const fn_node = this._recur_inline_footnote( jorg_node );
            this._additionals.push( fn_node );
            return this._recur_ignore_node( jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/headline" ) {
            return this._recur_headline_node( jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/horizontal-rule" ) {
            return this._recur_empty_block_node( "HorizontalRule", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/inline-babel-call" ) {
            return this._recur_string_inline_node( "Code", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/inline-src-block" ) {
            return this._recur_string_inline_node( "Code", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/inlinetask" ) {
            this._additionals.push( this._create_header_node( jorg_node ) );
            return this._recur_contents( jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/italic" ) {
            return this._recur_complex_inline_node( "Emphasis", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/item" ) {
            return this._recur_complex_block_node( "ListItem", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/latex-environment" ) {
            return this._recur_string_block_node( "CodeBlock", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/latex-fragment" ) {
            return this._recur_string_inline_node( "Code", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/line-break" ) {
            return this._recur_empty_inline_node( "Break", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/link" ) {
            return this._recur_link_inline_node( jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/macro" ) {
            return this._recur_string_inline_node( "Code", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/paragraph" ) {
            return this._recur_complex_block_node( "Paragraph", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/plain-list" ) {
            return this._recur_complex_block_node( "List", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/plain-text" ) {
            return this._recur_string_inline_node( "Str", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/quote-block" ) {
            return this._recur_complex_block_node( "BlockQuote", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/src-block" ) {
            return this._recur_string_block_node( "CodeBlock", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/strike-through" ) {
            return this._recur_complex_inline_node( "Delete", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/table" ) {
            if ( get_property_type( jorg_node ) === "org" )
                return this._recur_complex_block_node( "Table", jorg_node );
            else
                return this._recur_string_block_node( "CodeBlock", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/table-cell" ) {
            return this._recur_complex_inline_node( "TableCell", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/table-row" &&
            get_property_type( jorg_node ) !== "rule" ) {
            return this._recur_complex_block_node( "TableRow", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/timestamp" ) {
            return this._recur_string_inline_node( "Code", jorg_node, ":raw-value" );
        }
        else if ( jorg_node.typetag === "org-element-node/underline" ) {
            return this._recur_complex_inline_node( "Strong", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/verbatim" ) {
            return this._recur_string_inline_node( "Code", jorg_node );
        }
        else if ( jorg_node.typetag === "org-element-node/verse-block" ) {
            const chunk = this._recur_complex_block_node( "Paragraph", jorg_node );
            assert( chunk.length === 1 && "children" in  chunk[0] );
            this._post_process_verse_block( chunk[0] as TxtParentNode );
            return chunk;
        }
        else if ( jorg_node.contents ) {
            // その他の contents を持つノード
            return this._recur_ignore_outer_node( jorg_node );
        }
        else {
            // その他の contents を持たないノード
            return this._recur_ignore_node( jorg_node );
        }
    }

    private _create_header_node( jorg_node: JorgNode ): TxtHeaderNode
    {
        type level_type = TxtHeaderNode['depth'];

        const jorg_b = get_property_post_affiliated( jorg_node );
        const text_b = this._pos_conv.position( jorg_b );

        const eol_pat = /\r\n|\n|\r|$/g;
        eol_pat.lastIndex = text_b;
        const eol_match = eol_pat.exec( this._org_text );
        if ( eol_match === null ) {
            throw new Error( "JORG is invalid." );
        }

        const text_e = eol_match.index + eol_match[0].length;
        const jorg_e = this._pos_conv.jorg_position( text_e );

        let level: level_type = 1;
        if ( jorg_node.typetag === "org-element-node/headline" ) {
            const true_level = get_property_as( "number", jorg_node, ":true-level" );
            level = Math.min( true_level, 6 ) as level_type;
        }

        const contents    = this._get_normalized_title_contents( jorg_node );
        const node_chunks = contents.map( n => this._recur_node( n ) );

        return {
            type:     "Header",
            depth:    level,
            children: node_chunks.flat( 1 ) as TxtHeaderNode["children"],
            ...this._get_text_info( jorg_b, jorg_e )
        };
    }

    private _recur_contents( jorg_node: JorgNode ): TxtNode[]
    {
        const contents    = get_normalized_contents( jorg_node );
        const node_chunks = contents.map( n => this._recur_node( n ) );
        return node_chunks.flat( 1 );
    }

    private _get_text_info( jorg_b: number, jorg_e: number ): Pick<TxtNode, "raw" | "range" | "loc">;

    private _get_text_info( jorg_range: [number, number] ): Pick<TxtNode, "raw" | "range" | "loc">;

    private _get_text_info( jorg_b_range: number | [number, number],
                            jorg_e_opt?: number ): Pick<TxtNode, "raw" | "range" | "loc">
    {
        let jorg_b;
        let jorg_e;

        if ( typeof jorg_b_range === "number" ) {
            assert( jorg_e_opt !== undefined );
            jorg_b = jorg_b_range;
            jorg_e = jorg_e_opt;
        }
        else {
            assert( jorg_e_opt === undefined );
            jorg_b = jorg_b_range[0];
            jorg_e = jorg_b_range[1];
        }

        const [text_b, text_e] = this._text_range( jorg_b, jorg_e );

        return {
            raw:   this._org_text.slice( text_b, text_e ),
            range: [ text_b, text_e ],
            loc: {
                start: this._get_loc_position( jorg_b ),
                end:   this._get_loc_position( jorg_e ),
            }
        };
    }

    private _text_range( jorg_pos1: number,
                         jorg_pos2: number ): [number, number]
    {
        return [
            this._pos_conv.position( jorg_pos1 ),
            this._pos_conv.position( jorg_pos2 ),
        ];
    }

    private _jorg_range( text_pos1: number,
                         text_pos2: number ): [number, number]
    {
        return [
            this._pos_conv.jorg_position( text_pos1 ),
            this._pos_conv.jorg_position( text_pos2 ),
        ];
    }

    private _recur_ignore_node( jorg_node: JorgNode ): TxtNode[]
    {
        if ( is_inline_node( jorg_node ) ) {
            const jorg_e = this._jorg_text_tool.get_end_excluding_blank( jorg_node );
            return this._create_inline_node_chunk( jorg_node, [], jorg_e );
        }
        else {
            return [];
        }
    }

    private _recur_ignore_outer_node( jorg_node: JorgNode ): TxtNode[]
    {
        const contents = this._recur_contents( jorg_node );

        if ( is_inline_node( jorg_node ) ) {
            const jorg_e = this._jorg_text_tool.get_end_excluding_blank( jorg_node );
            return this._create_inline_node_chunk( jorg_node, contents, jorg_e );
        }
        else {
            return contents;
        }
    }

    private _recur_captions( jorg_node: JorgNode ): TxtNode[]
    {
        const captions = get_opt_property_caption( jorg_node );
        assert( captions );

        const positions = this._get_caption_colon_positions( jorg_node, captions.length );
        assert( positions.length === captions.length );

        const caption_nodes = new Array<TxtParagraphNode>;

        for ( let i = 0; i < captions.length; ++i ) {
            const caption  = captions[i];
            const contents = caption[0];  // longer caption

            if ( contents.length === 0 || contents[0] === "" ) {
                // 空のキャプションは出力しない
                continue;
            }

            const colon_text_pos = positions[i];

            const normalized  = this._get_normalized_caption_contents( contents, colon_text_pos );
            const node_chunks = normalized.map( n => this._recur_node( n ) );

            const jorg_b = this._find_caption_position( colon_text_pos );

            const break_pat = /\r\n|\r|\n/g;

            break_pat.lastIndex = colon_text_pos;
            const match = break_pat.exec( this._org_text );
            if ( match === null ) {
                throw new Error( "JORG is invalid." );
            }

            const jorg_e = this._pos_conv.jorg_position( match.index );

            caption_nodes.push( {
                type: "Paragraph",
                children: node_chunks.flat( 1 ) as TxtParagraphNode["children"],
                ...this._get_text_info( jorg_b, jorg_e )
            } );
        }

        return caption_nodes;
    }

    private _get_normalized_caption_contents( contents: Contents2nd,
                                              colon_text_pos: number ): JorgNode[]
    {
        assert( contents.length > 0 || contents[0] !== "" );

        const normalized: JorgNode[] = [];

        for ( const item of contents ) {
            if ( typeof item === "string" ) {
                // 文字列を仮想的な plain-text 要素に変換
                const prev_node = normalized.at( -1 );

                const jorg_b = (prev_node !== undefined) ?
                    get_property_end( prev_node ) :
                    this._find_caption_position( colon_text_pos );

                normalized.push( ...create_plain_text_nodes( jorg_b, item ) );
            }
            else {
                // 文字列以外の通常ノード
                normalized.push( item );
            }
        }

        return normalized;
    }

    private _find_caption_position( colon_text_pos: number ): number
    {
        const pat = /[ \t]*(?=[^ \t])/y;

        pat.lastIndex = colon_text_pos;
        const match = pat.exec( this._org_text );

        if ( match === null ) {
            throw new Error( "JORG is invalid." );
        }

        const first_text_pos = match.index + match[0].length;
        return this._pos_conv.jorg_position( first_text_pos );
    }

    private _get_caption_colon_positions( jorg_node: JorgNode,
                                          num_captions: number ): number[]
    {
        const jorg_b = get_property_begin( jorg_node );
        const text_b = this._pos_conv.position( jorg_b );

        const capt_pat  = /[ \t]*#\+caption(?:\[.*\])?:/iy;
        const break_pat = /\r\n|\r|\n/g;

        const positions: number[] = [];

        for ( let text_pos = text_b; positions.length < num_captions; ) {
            capt_pat.lastIndex = text_pos;
            const capt_match = capt_pat.exec( this._org_text );

            if ( capt_match !== null ) {
                positions.push( capt_match.index + capt_match[0].length );
            }

            break_pat.lastIndex = text_pos;
            const break_match = break_pat.exec( this._org_text );

            if ( break_match !== null ) {
                text_pos = break_match.index + break_match[0].length;
            }
            else {
                throw new Error( "JORG is invalid." );
            }
        }

        return positions;
    }

    private _recur_empty_inline_node( node_type: EmptyInlineNodeName,
                                      jorg_node: JorgNode ): TxtNode[]
    {
        const jorg_range = tuple( get_property_begin( jorg_node ),
                                  this._jorg_text_tool.get_end_excluding_blank( jorg_node ) );

        const main_node: EmptyInlineNodeType = {
            type:  node_type,
            ...this._get_text_info( jorg_range )
        };

        return this._create_inline_node_chunk( jorg_node, [main_node], jorg_range[1] );
    }

    private _create_inline_node_chunk( jorg_node: JorgNode,
                                       txt_nodes: TxtNode[],
                                       jorg_e: number ): TxtNode[]
    {
        const jorg_E     = get_property_end( jorg_node );
        const space_text = this._get_text_info( jorg_e, jorg_E ).raw;
        const space_jorg = space_text.replace( /\r\n|\r/g, "\n" );

        const contents    = create_plain_text_nodes( jorg_e, space_jorg );
        const node_chunks = contents.map( n => this._recur_node( n ) );

        return [ ...txt_nodes, ...node_chunks.flat( 1 ) ];
    }

    private _recur_string_inline_node( node_type: StringInlineNodeName,
                                       jorg_node: JorgNode,
                                       prop_name: string = ":value" ): TxtNode[]
    {
        const jorg_range = tuple( get_property_begin( jorg_node ),
                                  this._jorg_text_tool.get_end_excluding_blank( jorg_node ) );

        const main_node: StringInlineNodeType = {
            type:  node_type,
            value: get_property_as( "string", jorg_node, prop_name ),
            ...this._get_text_info( jorg_range )
        };

        return this._create_inline_node_chunk( jorg_node, [main_node], jorg_range[1] );
    }

    private _recur_complex_inline_node( node_type: ComplexInlineNodeName,
                                        jorg_node: JorgNode ): TxtNode[]
    {
        const jorg_range = tuple( get_property_begin( jorg_node ),
                                  this._jorg_text_tool.get_end_excluding_blank( jorg_node ) );

        const main_node: ComplexInlineNodeType = {
            type:     node_type,
            children: this._recur_contents( jorg_node ) as ComplexInlineNodeType["children"],
            ...this._get_text_info( jorg_range )
        };

        return this._create_inline_node_chunk( jorg_node, [main_node], jorg_range[1] );
    }

    private _recur_link_inline_node( jorg_node: JorgNode ): TxtNode[]
    {
        const jorg_range = tuple( get_property_begin( jorg_node ),
                                  this._jorg_text_tool.get_end_excluding_blank( jorg_node ) );

        const url = get_property_as( "string", jorg_node, ":raw-link" );

        let children: TxtNode[];

        if ( jorg_node.contents === undefined || jorg_node.contents.length === 0 ) {
            const text_b  = this._pos_conv.position( jorg_range[0] );
            const url_text_b = this._org_text.indexOf( url, text_b );

            if ( url_text_b === -1 ) {
                throw new Error( "JORG is invalid." );
            }

            const url_text_e = url_text_b + url.length;
            const url_jorg_range = this._jorg_range( url_text_b, url_text_e );

            const url_node = {
                type: "Str",
                value: url,
                ...this._get_text_info( url_jorg_range )
            } as TxtStrNode;

            children = [ url_node ];
        }
        else {
            children = this._recur_contents( jorg_node );
        }

        const main_node: TxtLinkNode = {
            type: "Link",
            children: children as TxtLinkNode["children"],
            url,
            ...this._get_text_info( jorg_range )
        };

        return this._create_inline_node_chunk( jorg_node, [main_node], jorg_range[1] );
    }

    private _recur_empty_block_node( node_type: EmptyBlockNodeName,
                                     jorg_node: JorgNode ): TxtNode[]
    {
        const jorg_range = tuple( get_property_post_affiliated( jorg_node ),
                                  this._jorg_text_tool.get_end_excluding_blank( jorg_node ) );

        const main_node: EmptyBlockNodeType = {
            type: node_type,
            ...this._get_text_info( jorg_range )
        };

        return [ main_node ];
    }

    private _recur_string_block_node( node_type: StringBlockNodeName,
                                      jorg_node: JorgNode ): TxtNode[]
    {
        const jorg_range = tuple( get_property_post_affiliated( jorg_node ),
                                  this._jorg_text_tool.get_end_excluding_blank( jorg_node ) );

        const main_node: StringBlockNodeType = {
            type:  node_type,
            value: get_property_as( "string", jorg_node, ":value" ),
            ...this._get_text_info( jorg_range )
        };

        return [ main_node ];
    }

    private _recur_complex_block_node( node_type: ComplexBlockNodeName,
                                       jorg_node: JorgNode ): TxtNode[]
    {
        const jorg_range = tuple( get_property_post_affiliated( jorg_node ),
                                  this._jorg_text_tool.get_end_excluding_blank( jorg_node ) );

        const main_node: ComplexBlockNodeType = {
            type:     node_type,
            children: this._recur_contents( jorg_node ) as any[],
            ...this._get_text_info( jorg_range )
        };

        return [ main_node ];
    }

    private _recur_headline_node( jorg_node: JorgNode ): TxtNode[]
    {
        const main_node   = this._create_header_node( jorg_node );
        const rest_chunks = get_normalized_contents( jorg_node ).map( n => this._recur_node( n ) );
        return [ main_node, ...rest_chunks.flat( 1 ) ];
    }

    private _recur_inline_footnote( jorg_node: JorgNode ): TxtNode
    {
        const jorg_range = tuple( get_property_contents_begin( jorg_node ),
                                  get_property_contents_end( jorg_node ) );

        const fn_node: TxtParagraphNode = {
            type:     "Paragraph",
            children: this._recur_contents( jorg_node ) as TxtParagraphNode["children"],
            ...this._get_text_info( jorg_range )
        };

        return fn_node;
    }

    private _get_loc_position( jorg_pos: number ): TxtNodePosition
    {
        return {
            line:   this._pos_conv.line( jorg_pos ),
            column: this._pos_conv.column( jorg_pos ),
        };
    }

    private _get_normalized_title_contents( jorg_node: JorgNode ): JorgNode[]
    {
        const normalized: JorgNode[] = [];

        for ( const item of get_secondary_contents( jorg_node, ":title" ) ) {
            if ( typeof item === "string" ) {
                // 文字列を仮想的な plain-text 要素に変換
                const prev_node = normalized.at( -1 );

                if ( prev_node === undefined && item === "" ) {
                    // 最初の文字列が空文字列のときは読み飛ばす
                    continue;
                }

                const jorg_b = (prev_node !== undefined) ?
                    get_property_end( prev_node ) :
                    this._find_title_position( jorg_node );

                normalized.push( ...create_plain_text_nodes( jorg_b, item ) );
            }
            else {
                // 文字列以外の通常ノード
                normalized.push( item );
            }
        }

        return normalized;
    }

    private _find_title_position( jorg_node: JorgNode ): number
    {
        const post_affiliated = get_property_post_affiliated( jorg_node );
        const todo_keyword    = get_opt_property_as( "string", jorg_node, ":todo-keyword" );

        // 開始位置からタイトルの手前の文字列にマッチ
        // todo キーワードなしのとき /\*+ [ \t]*(?:\[#.\] )?[ \t]*(?:COMMENT )?[ \t]*(?=[^ \t])/y
        // TODO があるとき /\*+ [ \t]*TODO [ \t]*(?:\[#.\] )?[ \t]*(?:COMMENT )?[ \t]*(?=[^ \t])/y
        //
        // todo_keyword には正規表現用の特殊文字は無いものとする

        const todo_pat = todo_keyword ? `${todo_keyword} [ \\t]*` : "";
        const head_pat = new RegExp( `\\*+ [ \\t]*${todo_pat}(?:\\[#.\\] )?[ \\t]*(?:COMMENT )?[ \\t]*(?=[^ \\t])`, "y" );

        head_pat.lastIndex = this._pos_conv.position( post_affiliated );

        const match = head_pat.exec( this._org_text );
        if ( match === null ) {
            throw new Error( "JORG is invalid" );
        }

        const text_begin = this._pos_conv.position( post_affiliated ) + match[0].length;

        return this._pos_conv.jorg_position( text_begin );
    }

    /**
     * verse-block 要素から生成した Paragraph に対する後処理
     */
    private _post_process_verse_block( node: TxtParentNode ): void
    {
        const new_children: TxtParentNode["children"] = [];

        for ( const child of node.children ) {
            if ( child.type === "Str" && child.value === "\n" ) {
                // 改行 TxtStrNode
                const jorg_range = this._jorg_range( child.range[0], child.range[1] );
                new_children.push( {
                    type: "Break",
                    ...this._get_text_info( jorg_range )
                } );
            }
            else if ( "children" in child ) {
                this._post_process_verse_block( child );
                new_children.push( child );
            }
            else {
                // 改行 TxtStrNode でも TxtParentNode でもない TxtNode
                new_children.push( child );
            }
        }

        // 子どもたちを変換したものに差し替える
        node.children = new_children;
    }

    private _concat_adjacent_str_node( node: TxtParentNode ): void
    {
        const new_children: TxtParentNode["children"] = [];

        let prev_str: TxtStrNode | null = null;

        for ( const child of node.children ) {

            if ( child.type === "Str" ) {
                if ( prev_str !== null ) {
                    prev_str = this._concat_str_node( prev_str, child );
                }
                else {
                    prev_str = child;
                }
            }
            else {
                if ( prev_str !== null ) {
                    // Str ノードを追加
                    new_children.push( prev_str );
                    prev_str = null;
                }

                if ( "children" in child ) {
                    // 再帰処理
                    this._concat_adjacent_str_node( child );
                }

                // 非 Str ノードを追加
                new_children.push( child );
            }
        }

        if ( prev_str !== null ) {
            // Str ノードを追加
            new_children.push( prev_str );
        }

        node.children = new_children;
    }

    private _concat_str_node( s1: TxtStrNode,
                              s2: TxtStrNode ): TxtStrNode
    {
        const jorg_range = this._jorg_range( s1.range[0], s2.range[1] );

        return {
            type: "Str",
            value: s1.value + s2.value,
            ...this._get_text_info( jorg_range )
        };
    }

}


const skipped_node_types = [
    "babel-call",
    "clock",
    "keyword",
    "node-property",
    "planning",
    "property-drawer",
    "statistics-cookie",
    "target",
];

const skipped_node_dict = new Set<string>( skipped_node_types.map( s => `org-element-node/${s}` ) );


/**
 * スキップするノードか？
 *
 * @param jorg_node - 対象とするノード
 *
 * @return スキップするノードのとき `ture`, それ以外のとき `false`
 */
function is_skipped_node( jorg_node: JorgNode ): boolean
{
    return skipped_node_dict.has( jorg_node.typetag ) ||
        (jorg_node.typetag === "org-element-node/footnote-reference" &&
            get_property_type( jorg_node ) !== "inline") ||
        (jorg_node.typetag === "org-element-node/table-row" &&
            get_property_type( jorg_node ) === "rule");
}


/**
 * `jorg_node` の正規化された `contents` プロパティを取得する。
 *
 * `contents` プロパティがない場合は空の配列を返す。文字列は
 * `plain-text` 要素に変換する。それ以外は変換しない。
 *
 * @param jorg_node - 対象とするノード
 *
 * @return 正規化された `contents` プロパティ
 *
 * @throws Error - 無効な JORG データのとき
 */
function get_normalized_contents( jorg_node: JorgNode ): JorgNode[]
{
    const normalized: JorgNode[] = [];

    for ( const item of jorg_node.contents ?? [] ) {
        if ( typeof item === "string" ) {
            // 文字列を仮想的な plain-text 要素に変換
            const prev_node = normalized.at( -1 );

            const jorg_b = (prev_node !== undefined) ?
                get_property_end( prev_node ) :
                get_property_contents_begin( jorg_node );

            normalized.push( ...create_plain_text_nodes( jorg_b, item ) );
        }
        else {
            // 文字列以外の通常ノード
            normalized.push( item );
        }
    }

    return normalized;
}


function tuple<Args extends unknown[]>( ...args: Args ): [...Args]
{
    return [...args];
}
