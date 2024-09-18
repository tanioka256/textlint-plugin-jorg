import { is_block_element,
         get_property_post_blank,
         get_property_end,
         get_property_as,
         TextTool } from "../src/jorg_tool";
import { PositionConverter } from "../src/pos_conv";
import type { Node } from "../src/jorg_types";


describe( "jorg_tool module", () => {

    test( "is_block_element", () => {

        const block_node: Node = {
            typetag: "org-element-node/paragraph",
            properties: {
                ":post-affiliated": 0
            }
        };

        const inline_node: Node = {
            typetag: "org-element-node/bold",
            properties: {
                ":post-affiliated": null
            }
        };

        const zzz_node: Node = {
            typetag: "org-element-node/zzz",
            properties: {
                ":end": 10
            }
        };

        expect( is_block_element( block_node ) ).toBeTruthy();
        expect( is_block_element( inline_node ) ).toBeFalsy();
        expect( is_block_element( zzz_node ) ).toBeFalsy();
    } );

    test( "get_property_post_blank", () => {

        const node_10: Node = {
            typetag: "org-element-node/paragraph",
            properties: {
                ":post-blank": 10
            }
        };

        const node_null: Node = {
            typetag: "org-element-node/paragraph",
            properties: {
                ":post-blank": null
            }
        };

        const node_undefined: Node = {
            typetag: "org-element-node/paragraph",
            properties: {
                ":end": 10
            }
        };

        expect( get_property_post_blank( node_10 ) ).toBe( 10 );
        expect( get_property_post_blank( node_null ) ).toBe( 0 );
        expect( get_property_post_blank( node_undefined ) ).toBe( 0 );

    } );

    test( "get_property_end", () => {

        const node_10: Node = {
            typetag: "org-element-node/paragraph",
            properties: {
                ":end": 10
            }
        };

        const node_null: Node = {
            typetag: "org-element-node/paragraph",
            properties: {
                ":end": null
            }
        };

        const node_undefined: Node = {
            typetag: "org-element-node/paragraph",
            properties: {
                ":begin": 1
            }
        };

        expect( get_property_end( node_10 ) ).toBe( 10 );
        expect( get_property_end( node_null ) ).toBe( -1 );
        expect( get_property_end( node_undefined ) ).toBe( -1 );

    } );

    test( "get_property_as", () => {

        const node_abc: Node = {
            typetag: "org-element-node/paragraph",
            properties: {
                ":value": "abc"
            }
        };

        const node_123: Node = {
            typetag: "org-element-node/paragraph",
            properties: {
                ":value": 123
            }
        };

        const node_empty: Node = {
            typetag: "org-element-node/paragraph",
            properties: {
                ":begin": 1
            }
        };

        expect( get_property_as( "string", node_abc, ":value" ) ).toBe( "abc" );
        expect( get_property_as( "number", node_123, ":value" ) ).toBe( 123 );
        expect( () => { get_property_as( "number", node_abc, ":value" ) } ).toThrow( Error );
        expect( () => { get_property_as( "string", node_123, ":value" ) } ).toThrow( Error );
        expect( () => { get_property_as( "number", node_empty, ":value" ) } ).toThrow( Error );
    } );

    test( "get_end_excluding_blank inline-1", () => {
        const text = "";
        const tool = new TextTool( text, new PositionConverter( text ) );

        const node_1: Node = {
            typetag: "org-element-node/zzz",
            properties: {
                ":post-affiliated": null,
                ":post-blank": 0,
                ":end": 1
            }
        };

        const node_2: Node = {
            typetag: "org-element-node/zzz",
            properties: {
                ":post-affiliated": null,
                ":post-blank": 1,
                ":end": 1
            }
        };

        expect( tool.get_end_excluding_blank( node_1 ) ).toBe( 1 );
        expect( () => { tool.get_end_excluding_blank( node_2 ) } ).toThrow( Error );
    } );

    test( "get_end_excluding_blank inline-2", () => {
        const text = "*xxx*   yyy";
        const tool = new TextTool( text, new PositionConverter( text ) );

        const node_1: Node = {
            "typetag": "org-element-node/bold",
            "properties": {
                ":post-affiliated": null,
                ":end": 9,
                ":post-blank": 3,
            }
        };

        const node_2: Node = {
            "typetag": "org-element-node/bold",
            "properties": {
                ":post-affiliated": null,
                ":post-blank": 3,
            }
        };

        expect( tool.get_end_excluding_blank( node_1 ) ).toBe( 6 );
        expect( () => { tool.get_end_excluding_blank( node_2 ) } ).toThrow( Error );
    } );

    test( "get_end_excluding_blank block-1", () => {
        const text = "xxx\n\nyyy";
        const tool = new TextTool( text, new PositionConverter( text ) );

        const node_1: Node = {
            "typetag": "org-element-node/paragraph",
            "properties": {
                ":post-affiliated": 1,
                ":end": 6,
                ":post-blank": 1,
            }
        };

        expect( tool.get_end_excluding_blank( node_1 ) ).toBe( 5 );
    } );

    test( "get_end_excluding_blank block-2", () => {
        const text = "xxx\n#";
        const tool = new TextTool( text, new PositionConverter( text ) );

        const node_1: Node = {
            "typetag": "org-element-node/paragraph",
            "properties": {
                ":post-affiliated": 1,
                ":end": 5,
                ":post-blank": 0,
            }
        };

        expect( tool.get_end_excluding_blank( node_1 ) ).toBe( 5 );
    } );

    test( "get_end_excluding_blank block-3", () => {
        const text = "xxx\n ";
        const tool = new TextTool( text, new PositionConverter( text ) );

        const node_1: Node = {
            "typetag": "org-element-node/paragraph",
            "properties": {
                ":post-affiliated": 1,
                ":end": 6,
                ":post-blank": 1,
            }
        };

        expect( tool.get_end_excluding_blank( node_1 ) ).toBe( 5 );
    } );

} );
