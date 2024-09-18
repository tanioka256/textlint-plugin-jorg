import { create_plain_text_nodes } from "../src/splitter";

const typetag = "org-element-node/plain-text";

const common_props = {
    ":post-affiliated": null,
    ":contents-begin":  null,
    ":contents-end":    null,
    ":post-blank":      0,
};

describe( "splitter module", () => {

    describe( "create_plain_text_nodes function", () => {

        test( "empty text", () => {
            expect( create_plain_text_nodes( 100, "" ) ).toStrictEqual( [] );
        } );

        test( "newline only text", () => {
            expect( create_plain_text_nodes( 100, "\n\n" ) ).toStrictEqual( [
                {
                    typetag,
                    properties: {
                        ":begin": 100,
                        ":end":   101,
                        ":value": "\n",
                        ...common_props
                    }
                },
                {
                    typetag,
                    properties: {
                        ":begin": 101,
                        ":end":   102,
                        ":value": "\n",
                        ...common_props
                    }
                }
            ] );
        } );

        test( "space only text", () => {
            expect( create_plain_text_nodes( 100, "\t \t" ) ).toStrictEqual( [
                {
                    typetag,
                    properties: {
                        ":begin": 100,
                        ":end":   103,
                        ":value": "\t \t",
                        ...common_props
                    }
                }
            ] );
        } );

        test( "no space text", () => {
            expect( create_plain_text_nodes( 100, "abc" ) ).toStrictEqual( [
                {
                    typetag,
                    properties: {
                        ":begin": 100,
                        ":end":   103,
                        ":value": "abc",
                        ...common_props
                    }
                }
            ] );
        } );

        test( "newline space text", () => {
            expect( create_plain_text_nodes( 100, "\n " ) ).toStrictEqual( [
                {
                    typetag,
                    properties: {
                        ":begin": 100,
                        ":end":   101,
                        ":value": "\n",
                        ...common_props
                    }
                },
                {
                    typetag,
                    properties: {
                        ":begin": 101,
                        ":end":   102,
                        ":value": " ",
                        ...common_props
                    }
                },
            ] );
        } );

        test( "space newline text", () => {
            expect( create_plain_text_nodes( 100, " \n" ) ).toStrictEqual( [
                {
                    typetag,
                    properties: {
                        ":begin": 100,
                        ":end":   101,
                        ":value": " ",
                        ...common_props
                    }
                },
                {
                    typetag,
                    properties: {
                        ":begin": 101,
                        ":end":   102,
                        ":value": "\n",
                        ...common_props
                    }
                },
            ] );
        } );

        test( "xxx + space text", () => {
            expect( create_plain_text_nodes( 100, "xxx   " ) ).toStrictEqual( [
                {
                    typetag,
                    properties: {
                        ":begin": 100,
                        ":end":   103,
                        ":value": "xxx",
                        ...common_props
                    }
                },
                {
                    typetag,
                    properties: {
                        ":begin": 103,
                        ":end":   106,
                        ":value": "   ",
                        ...common_props
                    }
                },
            ] );
        } );

        test( "space + xxx text", () => {
            expect( create_plain_text_nodes( 100, "   xxx" ) ).toStrictEqual( [
                {
                    typetag,
                    properties: {
                        ":begin": 100,
                        ":end":   103,
                        ":value": "   ",
                        ...common_props
                    }
                },
                {
                    typetag,
                    properties: {
                        ":begin": 103,
                        ":end":   106,
                        ":value": "xxx",
                        ...common_props
                    }
                },
            ] );
        } );

        test( "xxx + space + yyy text", () => {
            expect( create_plain_text_nodes( 100, "xxx   yyy" ) ).toStrictEqual( [
                {
                    typetag,
                    properties: {
                        ":begin": 100,
                        ":end":   103,
                        ":value": "xxx",
                        ...common_props
                    }
                },
                {
                    typetag,
                    properties: {
                        ":begin": 103,
                        ":end":   106,
                        ":value": "   ",
                        ...common_props
                    }
                },
                {
                    typetag,
                    properties: {
                        ":begin": 106,
                        ":end":   109,
                        ":value": "yyy",
                        ...common_props
                    }
                },
            ] );
        } );

        test( "space + xxx + space text", () => {
            expect( create_plain_text_nodes( 100, "   xxx   " ) ).toStrictEqual( [
                {
                    typetag,
                    properties: {
                        ":begin": 100,
                        ":end":   103,
                        ":value": "   ",
                        ...common_props
                    }
                },
                {
                    typetag,
                    properties: {
                        ":begin": 103,
                        ":end":   106,
                        ":value": "xxx",
                        ...common_props
                    }
                },
                {
                    typetag,
                    properties: {
                        ":begin": 106,
                        ":end":   109,
                        ":value": "   ",
                        ...common_props
                    }
                },
            ] );
        } );

    } );

} );
